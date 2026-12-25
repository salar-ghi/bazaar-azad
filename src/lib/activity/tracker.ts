import {
  generateUuid,
  getAnonymousId,
  getOrRotateSession,
  getSessionContext,
  isAutomatedBot,
  isConstrainedNetwork,
  sanitizeMetadata,
} from "./session";
import { sendActivityBatch } from "./transport";
import type {
  ActivityBatchPayload,
  ActivityEvent,
  ActivityEventInput,
  ActivityEventType,
  ActivityPriority,
  ActivityTransportFn,
} from "./types";

interface QueuedItem {
  event: ActivityEvent;
  priority: ActivityPriority;
}

export interface ActivityTrackerConfig {
  /** Number of buffered events before triggering an automatic batch flush. */
  batchSize?: number;
  /** Max time (ms) events wait in buffer before flushing. Zero timers run when idle. */
  flushIntervalMs?: number;
  /** Hard upper bound on in-memory ring buffer so memory never grows unbounded. */
  maxQueueSize?: number;
  /** Max low-priority impression events recorded per route visit (protects backend write volume). */
  maxLowPriorityPerRoute?: number;
  /** Consecutive failures before tripping the circuit breaker. */
  circuitFailureThreshold?: number;
  /** Cooldown (ms) when circuit trips on transient errors. */
  circuitCooldownMs?: number;
  /** Cooldown (ms) when backend returns 404/405/501 (endpoint not deployed yet). */
  missingEndpointCooldownMs?: number;
  transport?: ActivityTransportFn;
  getUserId?: () => string | null;
  getCurrentPath?: () => string;
  now?: () => number;
  isDisabled?: () => boolean;
  isLowPrioritySuppressed?: () => boolean;
}

const CRITICAL_EVENTS = new Set<ActivityEventType>([
  "purchase",
  "add_to_cart",
  "checkout_step",
  "checkout_friction",
  "user_identify",
  "session_start",
]);

const LOW_PRIORITY_EVENTS = new Set<ActivityEventType>([
  "product_impression",
  "banner_impression",
  "product_engagement",
  "web_vitals",
]);

function defaultPriority(eventType: ActivityEventType): ActivityPriority {
  if (CRITICAL_EVENTS.has(eventType)) return "critical";
  if (LOW_PRIORITY_EVENTS.has(eventType)) return "low";
  return "normal";
}

function scheduleIdle(fn: () => void): void {
  if (typeof window !== "undefined" && typeof (window as any).requestIdleCallback === "function") {
    (window as any).requestIdleCallback(fn, { timeout: 4000 });
  } else {
    setTimeout(fn, 0);
  }
}

export function createActivityTracker(config: ActivityTrackerConfig = {}) {
  const batchSize = config.batchSize ?? 25;
  const flushIntervalMs = config.flushIntervalMs ?? 15_000;
  const maxQueueSize = config.maxQueueSize ?? 100;
  const maxLowPriorityPerRoute = config.maxLowPriorityPerRoute ?? 36;
  const circuitFailureThreshold = config.circuitFailureThreshold ?? 3;
  const circuitCooldownMs = config.circuitCooldownMs ?? 120_000;
  const missingEndpointCooldownMs = config.missingEndpointCooldownMs ?? 300_000;
  const transport = config.transport ?? sendActivityBatch;
  const getUserId = config.getUserId ?? (() => null);
  const getCurrentPath =
    config.getCurrentPath ??
    (() => (typeof window !== "undefined" ? window.location.pathname : activePath || "/"));
  const now = config.now ?? (() => Date.now());
  const isDisabled = config.isDisabled ?? isAutomatedBot;
  const isLowPrioritySuppressed = config.isLowPrioritySuppressed ?? isConstrainedNetwork;

  let queue: QueuedItem[] = [];
  let flushTimer: ReturnType<typeof setTimeout> | null = null;
  let flushDueAt = 0;
  let flushing = false;
  let consecutiveFailures = 0;
  let circuitOpenUntil = 0;
  let started = false;
  let routeLowPriorityCount = 0;

  const routeDedupe = new Set<string>();
  const sessionDedupe = new Set<string>();
  const debounceTimers = new Map<
    string,
    { timer: ReturnType<typeof setTimeout>; input: ActivityEventInput }
  >();

  let activePath = "";
  let activePathEnteredAt = 0;

  function clearTimer() {
    if (flushTimer !== null) {
      clearTimeout(flushTimer);
      flushTimer = null;
      flushDueAt = 0;
    }
  }

  function scheduleFlush(delayMs = flushIntervalMs) {
    const dueAt = now() + delayMs;
    if (flushTimer !== null) {
      // Only preempt an existing timer when the new flush is due sooner (e.g. purchase / user_identify).
      if (dueAt >= flushDueAt) return;
      clearTimer();
    }
    flushDueAt = dueAt;
    flushTimer = setTimeout(() => {
      flushTimer = null;
      flushDueAt = 0;
      scheduleIdle(() => {
        void flush({ unload: false });
      });
    }, delayMs);
  }

  function evictIfFull(incomingPriority: ActivityPriority): boolean {
    if (queue.length < maxQueueSize) return true;
    // Drop oldest low-priority item first (e.g. product_impression)
    const lowIdx = queue.findIndex((q) => q.priority === "low");
    if (lowIdx !== -1) {
      queue.splice(lowIdx, 1);
      return true;
    }
    if (incomingPriority === "low") return false;
    // Next drop oldest normal item
    const normalIdx = queue.findIndex((q) => q.priority === "normal");
    if (normalIdx !== -1) {
      queue.splice(normalIdx, 1);
      return true;
    }
    if (incomingPriority === "critical") {
      queue.shift();
      return true;
    }
    return false;
  }

  function ensureSessionStarted(currentPath: string) {
    const { isNewSession } = getOrRotateSession(now());
    if (isNewSession) {
      sessionDedupe.clear();
      sessionDedupe.add("session_start");
      const ctx = getSessionContext();
      enqueueInternal({
        eventType: "session_start",
        path: currentPath,
        priority: "critical",
        metadata: {
          deviceType: ctx.deviceType,
          referrer: ctx.referrer ?? null,
          utmSource: ctx.utmSource ?? null,
          utmMedium: ctx.utmMedium ?? null,
          utmCampaign: ctx.utmCampaign ?? null,
        },
      });
    }
  }

  function enqueueInternal(input: ActivityEventInput) {
    const priority = input.priority ?? defaultPriority(input.eventType);
    if (!evictIfFull(priority)) return;

    const event: ActivityEvent = {
      eventId: generateUuid(),
      eventType: input.eventType,
      occurredAt: new Date(now()).toISOString(),
      path: (input.path ?? getCurrentPath()).slice(0, 160),
      ...(input.entityType ? { entityType: input.entityType } : {}),
      ...(input.entityId !== undefined && input.entityId !== ""
        ? { entityId: String(input.entityId).slice(0, 80) }
        : {}),
      ...(typeof input.value === "number" && Number.isFinite(input.value)
        ? { value: Math.round(input.value * 100) / 100 }
        : {}),
      ...(typeof input.quantity === "number" && Number.isFinite(input.quantity)
        ? { quantity: Math.max(0, Math.round(input.quantity)) }
        : {}),
      ...(input.metadata ? { metadata: sanitizeMetadata(input.metadata) } : {}),
    };

    queue.push({ event, priority });

    if (queue.length >= batchSize) {
      clearTimer();
      scheduleIdle(() => {
        void flush({ unload: false });
      });
    } else if (priority === "critical" && input.eventType === "purchase") {
      scheduleFlush(350);
    } else if (input.eventType === "user_identify") {
      scheduleFlush(250);
    } else {
      scheduleFlush(flushIntervalMs);
    }
  }

  function track(input: ActivityEventInput): void {
    try {
      if (isDisabled()) return;

      const resolvedPriority = input.priority ?? defaultPriority(input.eventType);
      if (resolvedPriority === "low") {
        // Respect Data-Saver / 2G connections and cap per-route impression flood
        if (isLowPrioritySuppressed()) return;
        if (
          (input.eventType === "product_impression" || input.eventType === "banner_impression") &&
          routeLowPriorityCount >= maxLowPriorityPerRoute
        ) {
          return;
        }
      }

      if (input.dedupeKey) {
        const set = input.dedupeScope === "session" ? sessionDedupe : routeDedupe;
        if (set.has(input.dedupeKey)) return;
        if (set.size > 500) set.clear();
        set.add(input.dedupeKey);
      }

      if (input.eventType === "product_impression" || input.eventType === "banner_impression") {
        routeLowPriorityCount++;
      }

      const path = input.path ?? getCurrentPath();
      ensureSessionStarted(path);
      enqueueInternal({ ...input, priority: resolvedPriority, path });
    } catch {
      // Never allow telemetry errors to affect user interactions
    }
  }

  /**
   * Coalesces noisy inputs (typing in search, toggling multiple filters) so only
   * the final settled state is recorded.
   */
  function trackDebounced(
    channelKey: string,
    delayMs: number,
    input: ActivityEventInput,
  ): void {
    try {
      if (isDisabled()) return;
      const existing = debounceTimers.get(channelKey);
      if (existing) clearTimeout(existing.timer);
      const timer = setTimeout(() => {
        debounceTimers.delete(channelKey);
        track(input);
      }, delayMs);
      debounceTimers.set(channelKey, { timer, input });
    } catch {
      // ignored
    }
  }

  function flushPendingDebounced() {
    for (const [key, entry] of debounceTimers.entries()) {
      clearTimeout(entry.timer);
      debounceTimers.delete(key);
      track(entry.input);
    }
  }

  function trackPageView(path: string, metadata?: Record<string, unknown>): void {
    try {
      if (isDisabled()) return;
      const ts = now();

      // Report dwell time on the previous route (capped at 30m to avoid sleep artifacts)
      if (activePath && activePath !== path && activePathEnteredAt > 0) {
        const dwellMs = Math.min(Math.max(ts - activePathEnteredAt, 0), 30 * 60 * 1000);
        if (dwellMs >= 800) {
          enqueueInternal({
            eventType: "page_leave",
            path: activePath,
            value: dwellMs,
            priority: "normal",
          });
        }
      }

      // Reset route-scoped dedup keys and impression budget so revisiting a route tracks cleanly
      routeDedupe.clear();
      routeLowPriorityCount = 0;
      activePath = path;
      activePathEnteredAt = ts;

      track({
        eventType: "page_view",
        path,
        metadata,
      });
    } catch {
      // ignored
    }
  }

  function identify(userId: string | number): void {
    const uid = String(userId).trim();
    if (!uid) return;
    track({
      eventType: "user_identify",
      entityType: "user",
      entityId: uid,
      dedupeKey: `identify:${uid}`,
      dedupeScope: "session",
      priority: "critical",
    });
  }

  async function flush(options?: { unload?: boolean }): Promise<void> {
    const unload = Boolean(options?.unload);

    if (unload) {
      flushPendingDebounced();
      if (activePath && activePathEnteredAt > 0) {
        const dwellMs = Math.min(Math.max(now() - activePathEnteredAt, 0), 30 * 60 * 1000);
        if (dwellMs >= 800) {
          enqueueInternal({
            eventType: "page_leave",
            path: activePath,
            value: dwellMs,
            priority: "normal",
          });
          activePathEnteredAt = now();
        }
      }
    }

    if (queue.length === 0) return;
    if (flushing && !unload) return;
    if (now() < circuitOpenUntil) {
      // Drop low-priority events while circuit is open so buffer stays lean
      queue = queue.filter((q) => q.priority !== "low");
      return;
    }

    const batchItems = queue.splice(0, unload ? queue.length : batchSize);
    const { sessionId } = getOrRotateSession(now());
    const payload: ActivityBatchPayload = {
      sessionId,
      anonymousId: getAnonymousId(),
      userId: getUserId(),
      sentAt: new Date(now()).toISOString(),
      context: getSessionContext(),
      events: batchItems.map((i) => i.event),
    };

    flushing = true;
    try {
      const result = await transport(payload, { unload });
      if (result.ok) {
        consecutiveFailures = 0;
        circuitOpenUntil = 0;
        if (queue.length > 0 && !unload) {
          scheduleFlush(queue.length >= batchSize ? 500 : flushIntervalMs);
        }
      } else if (result.status === 404 || result.status === 405 || result.status === 501) {
        // Endpoint not deployed yet — stay silent & pause for 5 minutes without spamming network.
        circuitOpenUntil = now() + missingEndpointCooldownMs;
        queue = [];
      } else if (result.retryable && !unload) {
        consecutiveFailures++;
        // Re-queue only non-low-priority items within ring-buffer limit
        const recoverable = batchItems.filter((i) => i.priority !== "low");
        queue = [...recoverable, ...queue].slice(0, maxQueueSize);

        if (consecutiveFailures >= circuitFailureThreshold) {
          circuitOpenUntil = now() + circuitCooldownMs;
          consecutiveFailures = 0;
        } else {
          const backoffMs = Math.min(15_000 * 2 ** (consecutiveFailures - 1), 120_000);
          scheduleFlush(backoffMs);
        }
      }
    } finally {
      flushing = false;
    }
  }

  const handleVisibilityChange = () => {
    if (typeof document !== "undefined" && document.visibilityState === "hidden") {
      void flush({ unload: true });
    }
  };

  const handlePageHide = () => {
    void flush({ unload: true });
  };

  function start() {
    if (started || typeof window === "undefined") return;
    started = true;
    document.addEventListener("visibilitychange", handleVisibilityChange, { passive: true });
    window.addEventListener("pagehide", handlePageHide, { passive: true });
  }

  function stop() {
    if (!started || typeof window === "undefined") return;
    started = false;
    clearTimer();
    document.removeEventListener("visibilitychange", handleVisibilityChange);
    window.removeEventListener("pagehide", handlePageHide);
  }

  function getQueueSize() {
    return queue.length;
  }

  return {
    track,
    trackDebounced,
    trackPageView,
    identify,
    flush,
    start,
    stop,
    getQueueSize,
  };
}

// Lazy getter avoids circular import between userStore and tracker
let userIdResolver: () => string | null = () => null;

export function registerActivityUserResolver(fn: () => string | null) {
  userIdResolver = fn;
}

export const activityTracker = createActivityTracker({
  getUserId: () => userIdResolver(),
});

export const trackActivity = activityTracker.track;
export const trackActivityDebounced = activityTracker.trackDebounced;
export const trackPageView = activityTracker.trackPageView;
export const identifyUser = activityTracker.identify;
export const flushActivities = activityTracker.flush;
export const startActivityTracker = activityTracker.start;
export const stopActivityTracker = activityTracker.stop;
