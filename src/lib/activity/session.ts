import { migrateBrandedStorageKey } from "@/lib/branded-storage";
import type { ActivityMetadataValue, ActivitySessionContext } from "./types";

const ANON_ID_KEY = "bazarAzad-anon-id";
const SESSION_ID_KEY = "bazarAzad-session-id";
const SESSION_TS_KEY = "bazarAzad-session-ts";
const SESSION_CONTEXT_KEY = "bazarAzad-session-ctx";
const SESSION_TIMEOUT_MS = 30 * 60 * 1000;

const SENSITIVE_KEY_RE =
  /password|passwd|secret|token|auth|authorization|cookie|card|cvv|pan|iban|sheba|national|ssn|email|phone|mobile|address|postal|zip/i;

const BOT_UA_RE =
  /bot|crawl|spider|slurp|mediapartners|lighthouse|pagespeed|headlesschrome|phantomjs|prerender/i;

const MAX_META_KEYS = 20;
const MAX_META_STRING_LEN = 140;

let memoryAnonId: string | null = null;
let memorySessionId: string | null = null;
let memorySessionTs = 0;

export function generateUuid(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}-${Math.random().toString(36).slice(2, 10)}`;
}

/** Filters automated crawlers / headless testers so they don't skew conversion metrics. */
export function isAutomatedBot(): boolean {
  if (typeof navigator === "undefined") return false;
  if ((navigator as { webdriver?: boolean }).webdriver) return true;
  const ua = navigator.userAgent || "";
  return BOT_UA_RE.test(ua);
}

/** Detects Data-Saver or 2G links so low-priority impressions never compete with critical assets. */
export function isConstrainedNetwork(): boolean {
  if (typeof navigator === "undefined") return false;
  const conn = (
    navigator as {
      connection?: { saveData?: boolean; effectiveType?: string };
    }
  ).connection;
  if (!conn) return false;
  if (conn.saveData) return true;
  return conn.effectiveType === "slow-2g" || conn.effectiveType === "2g";
}

export function getAnonymousId(): string {
  if (typeof window === "undefined") return memoryAnonId ?? (memoryAnonId = `anon-${generateUuid()}`);
  try {
    migrateBrandedStorageKey(ANON_ID_KEY, window.localStorage);
    const existing = window.localStorage.getItem(ANON_ID_KEY);
    if (existing) return existing;
    const created = `anon-${generateUuid()}`;
    window.localStorage.setItem(ANON_ID_KEY, created);
    return created;
  } catch {
    if (!memoryAnonId) memoryAnonId = `anon-${generateUuid()}`;
    return memoryAnonId;
  }
}

export function getOrRotateSession(now = Date.now()): {
  sessionId: string;
  isNewSession: boolean;
} {
  if (typeof window === "undefined") {
    const expired = !memorySessionId || now - memorySessionTs > SESSION_TIMEOUT_MS;
    if (expired) memorySessionId = `sess-${generateUuid()}`;
    memorySessionTs = now;
    return { sessionId: memorySessionId!, isNewSession: expired };
  }

  try {
    const existingId = window.sessionStorage.getItem(SESSION_ID_KEY);
    const lastTs = Number(window.sessionStorage.getItem(SESSION_TS_KEY) || 0);
    const expired = !existingId || !lastTs || now - lastTs > SESSION_TIMEOUT_MS;

    if (expired) {
      const nextId = `sess-${generateUuid()}`;
      window.sessionStorage.setItem(SESSION_ID_KEY, nextId);
      window.sessionStorage.setItem(SESSION_TS_KEY, String(now));
      window.sessionStorage.removeItem(SESSION_CONTEXT_KEY);
      return { sessionId: nextId, isNewSession: true };
    }

    window.sessionStorage.setItem(SESSION_TS_KEY, String(now));
    return { sessionId: existingId, isNewSession: false };
  } catch {
    const expired = !memorySessionId || now - memorySessionTs > SESSION_TIMEOUT_MS;
    if (expired) memorySessionId = `sess-${generateUuid()}`;
    memorySessionTs = now;
    return { sessionId: memorySessionId!, isNewSession: expired };
  }
}

export function classifyDeviceType(width?: number): "mobile" | "tablet" | "desktop" {
  const w = width ?? (typeof window !== "undefined" ? window.innerWidth : 1280);
  if (w < 768) return "mobile";
  if (w < 1024) return "tablet";
  return "desktop";
}

function safeExternalReferrer(): string | undefined {
  if (typeof document === "undefined" || !document.referrer) return undefined;
  try {
    const ref = new URL(document.referrer);
    if (typeof window !== "undefined" && ref.origin === window.location.origin) {
      return undefined;
    }
    // Strip query string from referrer to avoid leaking third-party PII tokens.
    return `${ref.origin}${ref.pathname}`.slice(0, 140);
  } catch {
    return undefined;
  }
}

/** Captures first-touch UTM attribution, referrer, and viewport once per session. */
export function getSessionContext(): ActivitySessionContext {
  if (typeof window === "undefined") {
    return { deviceType: "desktop" };
  }

  try {
    const cached = window.sessionStorage.getItem(SESSION_CONTEXT_KEY);
    if (cached) {
      const parsed = JSON.parse(cached) as ActivitySessionContext;
      return {
        ...parsed,
        deviceType: classifyDeviceType(window.innerWidth),
        viewport: `${window.innerWidth}x${window.innerHeight}`,
      };
    }
  } catch {
    // ignore storage errors
  }

  const sp = new URLSearchParams(window.location.search);
  const pickUtm = (k: string) => {
    const v = sp.get(k)?.trim();
    return v ? v.slice(0, 80) : undefined;
  };

  const ctx: ActivitySessionContext = {
    deviceType: classifyDeviceType(window.innerWidth),
    viewport: `${window.innerWidth}x${window.innerHeight}`,
    language: typeof navigator !== "undefined" ? navigator.language?.slice(0, 20) : undefined,
    referrer: safeExternalReferrer(),
    landingPath: window.location.pathname.slice(0, 140),
    utmSource: pickUtm("utm_source"),
    utmMedium: pickUtm("utm_medium"),
    utmCampaign: pickUtm("utm_campaign"),
    utmContent: pickUtm("utm_content"),
    utmTerm: pickUtm("utm_term"),
  };

  try {
    window.sessionStorage.setItem(SESSION_CONTEXT_KEY, JSON.stringify(ctx));
  } catch {
    // ignore storage errors
  }

  return ctx;
}

/**
 * Strips PII keys, enforces flat primitives, truncates long strings, and caps
 * key count so events stay tiny, safe, and impossible to weaponize for DoS.
 */
export function sanitizeMetadata(
  raw?: Record<string, unknown>,
): Record<string, ActivityMetadataValue> | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const out: Record<string, ActivityMetadataValue> = {};
  let count = 0;

  for (const [key, val] of Object.entries(raw)) {
    if (count >= MAX_META_KEYS) break;
    if (!key || SENSITIVE_KEY_RE.test(key)) continue;
    if (val === undefined) continue;

    if (val === null) {
      out[key] = null;
      count++;
    } else if (typeof val === "boolean") {
      out[key] = val;
      count++;
    } else if (typeof val === "number") {
      if (Number.isFinite(val)) {
        out[key] = Math.round(val * 100) / 100;
        count++;
      }
    } else if (typeof val === "string") {
      const trimmed = val.trim();
      if (trimmed) {
        out[key] = trimmed.slice(0, MAX_META_STRING_LEN);
        count++;
      }
    } else if (Array.isArray(val)) {
      const joined = val
        .filter((x) => typeof x === "string" || typeof x === "number")
        .slice(0, 10)
        .join(",");
      if (joined) {
        out[key] = joined.slice(0, MAX_META_STRING_LEN);
        count++;
      }
    }
  }

  return count > 0 ? out : undefined;
}
