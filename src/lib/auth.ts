import { API_BASE_URL } from "./api";
import { getAnonymousId } from "@/lib/activity/session";
import {
  TOKEN_TTL_MS,
  clearAuthTokens,
  decodeJwtPayload,
  getAuthToken,
  getTokenExpiry,
  isJwtExpired,
  isTokenValid,
  setAuthTokens,
} from "./auth-token";

export {
  TOKEN_TTL_MS,
  clearAuthTokens,
  decodeJwtPayload,
  getAuthToken,
  getTokenExpiry,
  isJwtExpired,
  isTokenValid,
  setAuthTokens,
};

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
