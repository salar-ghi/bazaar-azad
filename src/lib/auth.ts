import { API_BASE_URL } from "./api";
import { getAnonymousId } from "@/lib/activity/session";

const TOKEN_KEY = "auth_token";
const REFRESH_KEY = "auth_refresh_token";
const EXPIRY_KEY = "auth_token_expires_at";
export const TOKEN_TTL_MS = 5 * 60 * 60 * 1000; // 5 hours

export interface LoginUserPayload {
  id?: string | number;
  username?: string;
  phoneNumber?: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  avatar?: string;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  data: {
    token: string;
    refreshToken: string;
    user?: LoginUserPayload;
    id?: string | number;
    username?: string;
    phoneNumber?: string;
    name?: string;
    firstName?: string;
    lastName?: string;
    email?: string;
  };
  traceId?: string;
}

export interface SignupPayload {
  username: string;
  phoneNumber: string;
  password: string;
}

export interface LoginPayload {
  phoneNumber: string;
  password: string;
}

export async function apiSignup(payload: SignupPayload) {
  const res = await fetch(`${API_BASE_URL}/Auth/signup`, {
    method: "POST",
    headers: {
      accept: "*/*",
      "Content-Type": "application/json",
      "X-Anonymous-Id": getAnonymousId(),
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text || `Signup failed: ${res.status}`);
  }
  return res.json().catch(() => ({}));
}

export async function apiLogin(payload: LoginPayload): Promise<LoginResponse> {
  const res = await fetch(`${API_BASE_URL}/Auth/login`, {
    method: "POST",
    headers: {
      accept: "*/*",
      "Content-Type": "application/json",
      "X-Anonymous-Id": getAnonymousId(),
    },
    body: JSON.stringify({
      PhoneNumber: payload.phoneNumber,
      password: payload.password,
    }),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text || `Login failed: ${res.status}`);
  }
  return (await res.json()) as LoginResponse;
}

export function setAuthTokens(token: string, refreshToken: string) {
  if (typeof localStorage === "undefined") return;
  const expiresAt = Date.now() + TOKEN_TTL_MS;
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(REFRESH_KEY, refreshToken);
  localStorage.setItem(EXPIRY_KEY, String(expiresAt));
}

export function clearAuthTokens() {
  if (typeof localStorage === "undefined") return;
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_KEY);
  localStorage.removeItem(EXPIRY_KEY);
}

export function getAuthToken(): string | null {
  if (typeof localStorage === "undefined") return null;
  const token = localStorage.getItem(TOKEN_KEY);
  const expiresAt = Number(localStorage.getItem(EXPIRY_KEY) || 0);
  if (!token || !expiresAt) return null;
  if (Date.now() >= expiresAt) {
    clearAuthTokens();
    return null;
  }
  return token;
}

export function getTokenExpiry(): number {
  return Number(localStorage.getItem(EXPIRY_KEY) || 0);
}

export function isTokenValid(): boolean {
  return getAuthToken() !== null;
}
