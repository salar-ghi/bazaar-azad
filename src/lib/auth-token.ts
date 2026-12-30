const TOKEN_KEY = "auth_token";
const REFRESH_KEY = "auth_refresh_token";
const EXPIRY_KEY = "auth_token_expires_at";
const LEGACY_TOKEN_KEY = "token";
export const TOKEN_TTL_MS = 5 * 60 * 60 * 1000; // 5 hours

let memoryAuth: { token: string; refreshToken: string; expiresAt: number } | null = null;

function decodeBase64Utf8(base64: string): string {
  const atobFn =
    typeof globalThis !== "undefined" && typeof globalThis.atob === "function"
      ? globalThis.atob.bind(globalThis)
      : null;
  if (!atobFn) return "";
  const binary = atobFn(base64);
  if (typeof TextDecoder !== "undefined") {
    const bytes = Uint8Array.from(binary, (ch) => ch.charCodeAt(0));
    return new TextDecoder("utf-8").decode(bytes);
  }
  return binary;
}

/**
 * Decodes the payload claims of a JWT without trusting signature verification.
 * Returns `null` when the string is not a structurally valid 3-part JWT JSON payload.
 */
export function decodeJwtPayload(token: string): Record<string, unknown> | null {
  try {
    if (typeof token !== "string") return null;
    const parts = token.trim().split(".");
    if (parts.length !== 3 || !parts[1]) return null;
    const normalized = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
    const decoded = decodeBase64Utf8(padded);
    if (!decoded) return null;
    const parsed = JSON.parse(decoded) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
    return parsed as Record<string, unknown>;
  } catch {
    return null;
  }
}

function getJwtExpMs(claims: Record<string, unknown>): number | null {
  if (typeof claims.exp !== "number" || !Number.isFinite(claims.exp) || claims.exp <= 0) {
    return null;
  }
  return claims.exp > 1e12 ? claims.exp : claims.exp * 1000;
}

/**
 * Checks whether a JWT is malformed or expired using its `exp` claim
 * (or `fallbackExpiresAt` when the token omits `exp`).
 */
export function isJwtExpired(
  token: string,
  nowMs = Date.now(),
  fallbackExpiresAt = 0,
): boolean {
  const claims = decodeJwtPayload(token);
  if (!claims) return true;

  const expMs = getJwtExpMs(claims);
  if (expMs !== null) {
    return nowMs >= expMs;
  }

  if (fallbackExpiresAt > 0) {
    return nowMs >= fallbackExpiresAt;
  }

  return true;
}

export function setAuthTokens(token: string, refreshToken: string): void {
  const claims = decodeJwtPayload(token);
  const jwtExpMs = claims ? getJwtExpMs(claims) : null;
  const ttlExpiry = Date.now() + TOKEN_TTL_MS;
  const expiresAt = jwtExpMs !== null ? Math.min(ttlExpiry, jwtExpMs) : ttlExpiry;

  memoryAuth = { token, refreshToken, expiresAt };
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(REFRESH_KEY, refreshToken);
    localStorage.setItem(EXPIRY_KEY, String(expiresAt));
    localStorage.removeItem(LEGACY_TOKEN_KEY);
  } catch {
    // Ignore storage quota or private mode restrictions.
  }
}

export function clearAuthTokens(): void {
  memoryAuth = null;
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_KEY);
    localStorage.removeItem(EXPIRY_KEY);
    localStorage.removeItem(LEGACY_TOKEN_KEY);
  } catch {
    // Ignore storage errors.
  }
}

/**
 * Returns the active JWT only if it is structurally valid and not expired;
 * otherwise clears stale tokens silently and returns `null`.
 */
export function getAuthToken(): string | null {
  if (typeof localStorage === "undefined") {
    if (!memoryAuth) return null;
    if (isJwtExpired(memoryAuth.token, Date.now(), memoryAuth.expiresAt)) {
      clearAuthTokens();
      return null;
    }
    return memoryAuth.token;
  }

  try {
    const authToken = localStorage.getItem(TOKEN_KEY);
    const expiresAt = Number(localStorage.getItem(EXPIRY_KEY) || 0);
    if (authToken) {
      if (isJwtExpired(authToken, Date.now(), expiresAt)) {
        clearAuthTokens();
        return null;
      }
      return authToken;
    }

    const legacyToken = localStorage.getItem(LEGACY_TOKEN_KEY);
    if (legacyToken) {
      if (isJwtExpired(legacyToken, Date.now(), expiresAt)) {
        clearAuthTokens();
        return null;
      }
      return legacyToken;
    }
    return null;
  } catch {
    return null;
  }
}

export function getTokenExpiry(): number {
  const token = getAuthToken();
  if (!token) return 0;

  const claims = decodeJwtPayload(token);
  const jwtExpMs = claims ? getJwtExpMs(claims) : null;

  if (typeof localStorage === "undefined") {
    const memExp = memoryAuth?.expiresAt ?? 0;
    if (jwtExpMs !== null && memExp > 0) return Math.min(jwtExpMs, memExp);
    return jwtExpMs ?? memExp;
  }

  try {
    const storedExp = Number(localStorage.getItem(EXPIRY_KEY) || 0);
    if (jwtExpMs !== null && storedExp > 0) return Math.min(jwtExpMs, storedExp);
    return jwtExpMs ?? storedExp;
  } catch {
    return jwtExpMs ?? 0;
  }
}

export function isTokenValid(): boolean {
  return getAuthToken() !== null;
}
