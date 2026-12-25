import { describe, expect, test } from "bun:test";
import { createActivityTracker } from "./tracker";
import { getAnonymousId, getSessionContext, sanitizeMetadata } from "./session";
import { chunkPayloadByBytes, sendActivityBatch } from "./transport";
import { apiLogin, apiSignup } from "@/lib/auth";

describe("activity tracking SDK", () => {
  test("sanitizeMetadata strips PII keys, truncates strings, and caps key count", () => {
    const raw = {
      category: "electronics",
      password: "secret",
      userEmail: "user@example.com",
      phoneNumber: "09120000000",
      authToken: "Bearer xyz",
      cardNumber: "6037-9999",
      shippingAddress: "Tehran",
      longText: "a".repeat(250),
      brands: ["Samsung", "Apple", "Xiaomi"],
      price: 12345.678,
      inStock: true,
    };

    const clean = sanitizeMetadata(raw);
    expect(clean).toBeDefined();
    expect(clean?.password).toBeUndefined();
    expect(clean?.userEmail).toBeUndefined();
    expect(clean?.phoneNumber).toBeUndefined();
    expect(clean?.authToken).toBeUndefined();
    expect(clean?.cardNumber).toBeUndefined();
    expect(clean?.shippingAddress).toBeUndefined();
    expect(clean?.category).toBe("electronics");
    expect(clean?.longText?.length).toBe(140);
    expect(clean?.brands).toBe("Samsung,Apple,Xiaomi");
    expect(clean?.price).toBe(12345.68);
    expect(clean?.inStock).toBe(true);

    const manyKeys = Object.fromEntries(
      Array.from({ length: 35 }, (_, i) => [`k${i}`, i]),
    );
    expect(Object.keys(sanitizeMetadata(manyKeys) ?? {}).length).toBe(20);
  });

  test("bounded ring buffer evicts low-priority impressions before normal and critical events", async () => {
    const sent = [];
    const tracker = createActivityTracker({
      batchSize: 50,
      maxQueueSize: 4,
      flushIntervalMs: 60_000,
      isDisabled: () => false,
      getCurrentPath: () => "/category/electronics",
      transport: async (payload) => {
        sent.push(payload);
        return { ok: true, status: 202, retryable: false };
      },
    });

    // Seed session first and clear it out so buffer tests only our 5 explicit events
    tracker.track({ eventType: "page_view", path: "/category/electronics" });
    await tracker.flush();
    sent.length = 0;

    tracker.track({
      eventType: "product_impression",
      entityType: "product",
      entityId: 1,
      priority: "low",
    });
    tracker.track({
      eventType: "product_impression",
      entityType: "product",
      entityId: 2,
      priority: "low",
    });
    tracker.track({
      eventType: "product_click",
      entityType: "product",
      entityId: 3,
      priority: "normal",
    });
    tracker.track({
      eventType: "add_to_cart",
      entityType: "product",
      entityId: 4,
      priority: "critical",
    });
    // Buffer is now full (4/4). Incoming critical purchase must evict oldest low-priority impression (id=1).
    tracker.track({
      eventType: "purchase",
      entityType: "order",
      entityId: 99,
      value: 500000,
      priority: "critical",
    });

    expect(tracker.getQueueSize()).toBe(4);
    await tracker.flush();

    expect(sent.length).toBe(1);
    const ids = sent[0].events.map((e) => `${e.eventType}:${e.entityId}`);
    expect(ids).toEqual([
      "product_impression:2",
      "product_click:3",
      "add_to_cart:4",
      "purchase:99",
    ]);
  });

  test("route dedupe resets on navigation and emits page_leave dwell time", async () => {
    let clock = 1_700_000_000_000;
    const sent = [];
    const tracker = createActivityTracker({
      batchSize: 50,
      flushIntervalMs: 60_000,
      now: () => clock,
      isDisabled: () => false,
      transport: async (payload) => {
        sent.push(payload);
        return { ok: true, status: 202, retryable: false };
      },
    });

    tracker.trackPageView("/category/mobile");
    tracker.track({
      eventType: "product_impression",
      entityType: "product",
      entityId: 10,
      dedupeKey: "imp:product:10",
      dedupeScope: "route",
    });
    // Duplicate on same route should be ignored
    tracker.track({
      eventType: "product_impression",
      entityType: "product",
      entityId: 10,
      dedupeKey: "imp:product:10",
      dedupeScope: "route",
    });

    // Advance 5 seconds and navigate to PDP
    clock += 5_000;
    tracker.trackPageView("/product/10");
    // Same dedupe key on new route is allowed again
    tracker.track({
      eventType: "product_impression",
      entityType: "product",
      entityId: 10,
      dedupeKey: "imp:product:10",
      dedupeScope: "route",
    });

    await tracker.flush();
    const types = sent[0].events.map((e) => `${e.eventType}@${e.path}`);
    expect(types.filter((t) => t === "product_impression@/category/mobile").length).toBe(1);
    expect(types).toContain("page_leave@/category/mobile");
    const leave = sent[0].events.find((e) => e.eventType === "page_leave");
    expect(leave?.value).toBe(5_000);
    expect(types).toContain("product_impression@/product/10");
  });

  test("circuit breaker silences 404 endpoints and retries recoverable 500s without impressions", async () => {
    let clock = 1_700_000_000_000;
    let calls = 0;

    // 1) Missing endpoint (404) pauses immediately and clears buffer
    const tracker404 = createActivityTracker({
      batchSize: 50,
      flushIntervalMs: 60_000,
      missingEndpointCooldownMs: 300_000,
      now: () => clock,
      isDisabled: () => false,
      transport: async () => {
        calls++;
        return { ok: false, status: 404, retryable: false };
      },
    });

    tracker404.track({ eventType: "page_view", path: "/" });
    await tracker404.flush();
    expect(calls).toBe(1);
    expect(tracker404.getQueueSize()).toBe(0);

    // Subsequent events during cooldown do not call transport
    tracker404.track({ eventType: "product_click", entityType: "product", entityId: 7 });
    await tracker404.flush();
    expect(calls).toBe(1);

    // 2) Transient 500 drops low-priority impressions on retry while keeping critical events
    let serverCalls = 0;
    const tracker500 = createActivityTracker({
      batchSize: 50,
      flushIntervalMs: 60_000,
      circuitFailureThreshold: 3,
      now: () => clock,
      isDisabled: () => false,
      transport: async () => {
        serverCalls++;
        return { ok: false, status: 503, retryable: true };
      },
    });

    tracker500.track({
      eventType: "product_impression",
      entityType: "product",
      entityId: 1,
      priority: "low",
    });
    tracker500.track({
      eventType: "purchase",
      entityType: "order",
      entityId: 55,
      value: 1000,
      priority: "critical",
    });
    await tracker500.flush();
    expect(serverCalls).toBe(1);
    // Low-priority impression was dropped; critical purchase remains queued
    expect(tracker500.getQueueSize()).toBeGreaterThanOrEqual(1);
    expect(tracker500.getQueueSize()).toBeLessThan(3);
  });

  test("chunkPayloadByBytes splits oversized batches below maxBytes limit", () => {
    const bigEvents = Array.from({ length: 40 }, (_, i) => ({
      eventId: `ev-${i}`,
      eventType: "product_impression",
      occurredAt: "2026-01-01T00:00:00.000Z",
      path: "/category/electronics",
      entityType: "product",
      entityId: String(i),
      metadata: { note: "x".repeat(120), category: "electronics" },
    }));

    const payload = {
      sessionId: "sess-1",
      anonymousId: "anon-1",
      userId: null,
      sentAt: "2026-01-01T00:00:00.000Z",
      context: { deviceType: "desktop" },
      events: bigEvents,
    };

    const maxBytes = 2_000;
    const chunks = chunkPayloadByBytes(payload, maxBytes);
    expect(chunks.length).toBeGreaterThan(1);

    const totalEvents = chunks.reduce((sum, c) => sum + c.events.length, 0);
    expect(totalEvents).toBe(bigEvents.length);

    for (const chunk of chunks) {
      const size = new TextEncoder().encode(JSON.stringify(chunk)).byteLength;
      expect(size).toBeLessThanOrEqual(maxBytes);
    }
  });

  test("caps low-priority impressions per route and suppresses them on constrained networks without affecting purchases", async () => {
    const sent = [];
    const tracker = createActivityTracker({
      batchSize: 50,
      flushIntervalMs: 60_000,
      maxLowPriorityPerRoute: 3,
      isDisabled: () => false,
      isLowPrioritySuppressed: () => false,
      transport: async (payload) => {
        sent.push(payload);
        return { ok: true, status: 202, retryable: false };
      },
    });

    tracker.trackPageView("/category/electronics");
    for (let i = 1; i <= 10; i++) {
      tracker.track({
        eventType: "product_impression",
        entityType: "product",
        entityId: i,
        dedupeKey: `imp:product:${i}`,
      });
    }
    // Critical purchase must never be capped
    tracker.track({
      eventType: "purchase",
      entityType: "order",
      entityId: 777,
      value: 250000,
    });
    await tracker.flush();

    const impressions = sent[0].events.filter((e) => e.eventType === "product_impression");
    expect(impressions.length).toBe(3);
    expect(sent[0].events.some((e) => e.eventType === "purchase" && e.entityId === "777")).toBe(true);

    // Navigating to a new route resets the per-route impression cap
    sent.length = 0;
    tracker.trackPageView("/category/perfume");
    tracker.track({ eventType: "product_impression", entityType: "product", entityId: 99 });
    await tracker.flush();
    expect(sent[0].events.filter((e) => e.eventType === "product_impression").length).toBe(1);

    // Constrained network suppresses low-priority impressions while preserving normal/critical events
    const slowSent = [];
    const slowTracker = createActivityTracker({
      batchSize: 50,
      flushIntervalMs: 60_000,
      isDisabled: () => false,
      isLowPrioritySuppressed: () => true,
      transport: async (payload) => {
        slowSent.push(payload);
        return { ok: true, status: 202, retryable: false };
      },
    });
    slowTracker.track({ eventType: "product_impression", entityType: "product", entityId: 1 });
    slowTracker.track({ eventType: "add_to_cart", entityType: "product", entityId: 1, value: 100 });
    await slowTracker.flush();

    expect(slowSent[0].events.some((e) => e.eventType === "product_impression")).toBe(false);
    expect(slowSent[0].events.some((e) => e.eventType === "add_to_cart")).toBe(true);
  });

  test("getAnonymousId mirrors localStorage and first-party ba_aid cookie with fallback", () => {
    const prevWindow = globalThis.window;
    const prevDocument = globalThis.document;

    const makeMockDom = ({ protocol = "https:", initialStorage = {}, initialCookie = "", throwStorage = false } = {}) => {
      const store = new Map(Object.entries(initialStorage));
      const cookieWrites = [];
      let cookieHeader = initialCookie;

      const localStorage = {
        getItem(k) {
          if (throwStorage) throw new Error("SecurityError");
          return store.has(k) ? store.get(k) : null;
        },
        setItem(k, v) {
          if (throwStorage) throw new Error("SecurityError");
          store.set(k, String(v));
        },
        removeItem(k) {
          if (throwStorage) throw new Error("SecurityError");
          store.delete(k);
        },
      };

      const sessionStore = new Map();
      const sessionStorage = {
        getItem: (k) => (sessionStore.has(k) ? sessionStore.get(k) : null),
        setItem: (k, v) => sessionStore.set(k, String(v)),
        removeItem: (k) => sessionStore.delete(k),
      };

      const document = {
        referrer: "",
        get cookie() {
          return cookieHeader;
        },
        set cookie(val) {
          cookieWrites.push(val);
          const pair = val.split(";")[0];
          const eq = pair.indexOf("=");
          const name = pair.slice(0, eq).trim();
          const rest = cookieHeader
            .split(";")
            .map((p) => p.trim())
            .filter((p) => p && !p.startsWith(`${name}=`));
          rest.push(pair.trim());
          cookieHeader = rest.join("; ");
        },
      };

      const window = {
        location: { protocol, origin: `${protocol}//bazarazad.shop`, pathname: "/product/5", search: "?utm_source=ig" },
        innerWidth: 390,
        innerHeight: 844,
        screen: { width: 390, height: 844 },
        localStorage,
        sessionStorage,
      };

      return { window, document, store, cookieWrites };
    };

    try {
      // 1) Both empty on HTTPS: creates anon-<uuid> and writes localStorage + Secure ba_aid cookie
      const fresh = makeMockDom({ protocol: "https:" });
      globalThis.window = fresh.window;
      globalThis.document = fresh.document;
      const created = getAnonymousId();
      expect(created.startsWith("anon-")).toBe(true);
      expect(fresh.store.get("bazarAzad-anon-id")).toBe(created);
      expect(fresh.cookieWrites.length).toBe(1);
      expect(fresh.cookieWrites[0]).toContain(`ba_aid=${encodeURIComponent(created)}`);
      expect(fresh.cookieWrites[0]).toContain("path=/");
      expect(fresh.cookieWrites[0]).toContain("max-age=15552000");
      expect(fresh.cookieWrites[0]).toContain("SameSite=Lax");
      expect(fresh.cookieWrites[0]).toContain("; Secure");

      // 2) localStorage empty, cookie present: falls back to cookie and restores localStorage
      const fromCookieEnv = makeMockDom({ initialCookie: "foo=bar; ba_aid=anon-cookie-123" });
      globalThis.window = fromCookieEnv.window;
      globalThis.document = fromCookieEnv.document;
      expect(getAnonymousId()).toBe("anon-cookie-123");
      expect(fromCookieEnv.store.get("bazarAzad-anon-id")).toBe("anon-cookie-123");

      // 3) localStorage present, cookie empty: mirrors localStorage to ba_aid cookie (without Secure on HTTP)
      const fromStorageEnv = makeMockDom({
        protocol: "http:",
        initialStorage: { "bazarAzad-anon-id": "anon-storage-456" },
      });
      globalThis.window = fromStorageEnv.window;
      globalThis.document = fromStorageEnv.document;
      expect(getAnonymousId()).toBe("anon-storage-456");
      expect(fromStorageEnv.cookieWrites[0]).toContain("ba_aid=anon-storage-456");
      expect(fromStorageEnv.cookieWrites[0]).not.toContain("; Secure");

      // 4) localStorage throws: still recovers from ba_aid cookie
      const blockedEnv = makeMockDom({
        throwStorage: true,
        initialCookie: "ba_aid=anon-blocked-789",
      });
      globalThis.window = blockedEnv.window;
      globalThis.document = blockedEnv.document;
      expect(getAnonymousId()).toBe("anon-blocked-789");

      // 5) getSessionContext enriches timezone & screen alongside UTM/viewport fields
      const ctx = getSessionContext();
      expect(ctx.deviceType).toBe("mobile");
      expect(ctx.viewport).toBe("390x844");
      expect(ctx.screen).toBe("390x844");
      expect(typeof ctx.timezone).toBe("string");
      expect(ctx.timezone.length).toBeGreaterThan(0);
      expect(ctx.landingPath).toBe("/product/5");
      expect(ctx.utmSource).toBe("ig");
    } finally {
      globalThis.window = prevWindow;
      globalThis.document = prevDocument;
    }
  });

  test("identify() preempts normal flush timer and flushes quickly (~250ms)", async () => {
    const sent = [];
    const tracker = createActivityTracker({
      batchSize: 50,
      flushIntervalMs: 60_000,
      isDisabled: () => false,
      transport: async (payload) => {
        sent.push(payload);
        return { ok: true, status: 202, retryable: false };
      },
    });

    // Normal event starts the 60s timer
    tracker.track({ eventType: "page_view", path: "/" });
    // identify() must preempt the 60s timer to ~250ms
    tracker.identify("user-42");

    await new Promise((resolve) => setTimeout(resolve, 420));
    expect(sent.length).toBe(1);
    expect(sent[0].events.some((e) => e.eventType === "user_identify" && e.entityId === "user-42")).toBe(true);
    tracker.stop();
  });

  test("transport attaches X-Activity-Session and X-Anonymous-Id headers and prioritizes non-unload fetches low", async () => {
    const prevFetch = globalThis.fetch;
    const calls = [];

    globalThis.fetch = async (url, init) => {
      calls.push({ url, init });
      return new Response("{}", { status: 202, headers: { "Content-Type": "application/json" } });
    };

    try {
      const payload = {
        sessionId: "sess-hdr-1",
        anonymousId: "anon-hdr-1",
        userId: null,
        sentAt: "2026-12-25T00:00:00.000Z",
        context: { deviceType: "desktop" },
        events: [
          {
            eventId: "ev-1",
            eventType: "page_view",
            occurredAt: "2026-12-25T00:00:00.000Z",
            path: "/",
          },
        ],
      };

      const bgResult = await sendActivityBatch(payload, { unload: false });
      expect(bgResult.ok).toBe(true);
      expect(calls.length).toBe(1);
      expect(calls[0].init.headers["X-Activity-Session"]).toBe("sess-hdr-1");
      expect(calls[0].init.headers["X-Anonymous-Id"]).toBe("anon-hdr-1");
      expect(calls[0].init.keepalive).toBeUndefined();
      expect(calls[0].init.priority).toBe("low");

      const unloadResult = await sendActivityBatch(payload, { unload: true });
      expect(unloadResult.ok).toBe(true);
      expect(calls.length).toBe(2);
      expect(calls[1].init.headers["X-Activity-Session"]).toBe("sess-hdr-1");
      expect(calls[1].init.headers["X-Anonymous-Id"]).toBe("anon-hdr-1");
      expect(calls[1].init.keepalive).toBe(true);
      expect(calls[1].init.priority).toBeUndefined();
    } finally {
      globalThis.fetch = prevFetch;
    }
  });

  test("apiLogin and apiSignup attach X-Anonymous-Id header", async () => {
    const prevFetch = globalThis.fetch;
    const calls = [];
    const expectedAnonId = getAnonymousId();

    globalThis.fetch = async (url, init) => {
      calls.push({ url, init });
      return new Response(
        JSON.stringify({ success: true, message: "ok", data: { token: "t", refreshToken: "r" } }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    };

    try {
      await apiLogin({ phoneNumber: "09120000000", password: "secret" });
      await apiSignup({ username: "tester", phoneNumber: "09120000000", password: "secret" });

      expect(calls.length).toBe(2);
      expect(calls[0].init.headers["X-Anonymous-Id"]).toBe(expectedAnonId);
      expect(calls[1].init.headers["X-Anonymous-Id"]).toBe(expectedAnonId);
    } finally {
      globalThis.fetch = prevFetch;
    }
  });
});
