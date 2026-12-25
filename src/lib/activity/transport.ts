import { API_BASE_URL } from "@/lib/api";
import type { ActivityBatchPayload, ActivityTransportResult } from "./types";

/**
 * Keep every single batch strictly below browsers' 64KB `keepalive` / `sendBeacon`
 * limit so page-unload flushes never silently drop.
 */
export const MAX_BATCH_BYTES = 48_000;

function resolveActivityEndpoint(): string {
  const custom =
    typeof import.meta !== "undefined"
      ? (import.meta as unknown as { env?: Record<string, string | undefined> }).env
          ?.VITE_ACTIVITY_ENDPOINT
      : undefined;
  if (custom) return custom.trim();
  if (!API_BASE_URL) return "";
  return `${API_BASE_URL.replace(/\/+$/, "")}/Activity/batch`;
}

function readAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const authToken = window.localStorage.getItem("auth_token");
    if (authToken) {
      const expiresAt = Number(window.localStorage.getItem("auth_token_expires_at") || 0);
      if (!expiresAt || Date.now() < expiresAt) return authToken;
    }
    return window.localStorage.getItem("token");
  } catch {
    return null;
  }
}

function byteLength(str: string): number {
  if (typeof TextEncoder !== "undefined") {
    return new TextEncoder().encode(str).byteLength;
  }
  return str.length * 2;
}

/** Splits a batch payload into chunks each <= `maxBytes`. */
export function chunkPayloadByBytes(
  payload: ActivityBatchPayload,
  maxBytes = MAX_BATCH_BYTES,
): ActivityBatchPayload[] {
  if (payload.events.length === 0) return [];
  const full = JSON.stringify(payload);
  if (byteLength(full) <= maxBytes) return [payload];

  const chunks: ActivityBatchPayload[] = [];
  let current: ActivityBatchPayload["events"] = [];

  for (const ev of payload.events) {
    const candidate = { ...payload, events: [...current, ev] };
    if (current.length > 0 && byteLength(JSON.stringify(candidate)) > maxBytes) {
      chunks.push({ ...payload, events: current });
      current = [ev];
    } else {
      current.push(ev);
    }
  }
  if (current.length > 0) {
    chunks.push({ ...payload, events: current });
  }
  return chunks;
}

async function postSingleChunk(
  endpoint: string,
  chunk: ActivityBatchPayload,
  unload: boolean,
): Promise<ActivityTransportResult> {
  const body = JSON.stringify(chunk);
  const token = readAuthToken();

  // During page unload for anonymous visitors, sendBeacon is the lightest non-blocking option.
  if (
    unload &&
    !token &&
    typeof navigator !== "undefined" &&
    typeof navigator.sendBeacon === "function"
  ) {
    try {
      const queued = navigator.sendBeacon(
        endpoint,
        new Blob([body], { type: "application/json" }),
      );
      if (queued) return { ok: true, status: 202, retryable: false };
    } catch {
      // fall through to keepalive fetch
    }
  }

  if (typeof fetch !== "function") {
    return { ok: false, retryable: false };
  }

  try {
    const fetchInit: RequestInit & { priority?: "high" | "low" | "auto" } = {
      method: "POST",
      body,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "X-Activity-Session": chunk.sessionId,
        "X-Anonymous-Id": chunk.anonymousId,
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(unload ? { keepalive: true } : { priority: "low" }),
    };

    const res = await fetch(endpoint, fetchInit);

    if (res.ok) {
      return { ok: true, status: res.status, retryable: false };
    }

    // 408/429/5xx are transient; 400/401/403/404/405/422 should NOT be retried in a loop.
    const retryable = res.status === 408 || res.status === 429 || res.status >= 500;
    return { ok: false, status: res.status, retryable };
  } catch {
    // Fallback to sendBeacon on unload if fetch threw synchronously
    if (
      unload &&
      typeof navigator !== "undefined" &&
      typeof navigator.sendBeacon === "function"
    ) {
      try {
        const queued = navigator.sendBeacon(
          endpoint,
          new Blob([body], { type: "application/json" }),
        );
        if (queued) return { ok: true, status: 202, retryable: false };
      } catch {
        // ignored
      }
    }
    return { ok: false, retryable: true };
  }
}

/**
 * Default non-blocking HTTP transport for activity batches.
 * Isolates endpoint URL + JSON schema in one place for trivial backend contract adaptation.
 */
export async function sendActivityBatch(
  payload: ActivityBatchPayload,
  options?: { unload?: boolean },
): Promise<ActivityTransportResult> {
  const endpoint = resolveActivityEndpoint();
  if (!endpoint || payload.events.length === 0) {
    return { ok: true, retryable: false };
  }

  const unload = Boolean(options?.unload);
  const chunks = chunkPayloadByBytes(payload);
  let lastResult: ActivityTransportResult = { ok: true, retryable: false };

  for (const chunk of chunks) {
    lastResult = await postSingleChunk(endpoint, chunk, unload);
    if (!lastResult.ok) break;
  }

  return lastResult;
}
