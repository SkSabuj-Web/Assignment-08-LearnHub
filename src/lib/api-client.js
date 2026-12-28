import { authClient } from "./auth-client";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8800").replace(/\/+$/, "");

let cachedToken = null;
let cachedAt = 0;
const TOKEN_TTL_MS = 45_000;

export async function getAuthToken(forceRefresh = false) {
  if (!forceRefresh && cachedToken && Date.now() - cachedAt < TOKEN_TTL_MS) {
    return cachedToken;
  }
  try {
    const { data } = await authClient.token();
    cachedToken = data?.token || null;
    cachedAt = Date.now();
    return cachedToken;
  } catch {
    // Never sign out on transient token failures; caller can retry later.
    return cachedToken;
  }
}

export function clearTokenCache() {
  cachedToken = null;
  cachedAt = 0;
}

export class ApiError extends Error {
  constructor(message, status, code = null, data = null) {
    super(message);
    this.status = status;
    this.code = code;
    this.data = data;
  }
}

export async function apiFetch(path, options = {}) {
  const { method = "GET", body, headers = {}, auth = true, retry = true } = options;
  const url = path.startsWith("http") ? path : `${API_BASE}${path.startsWith("/") ? path : "/" + path}`;
  const token = auth ? await getAuthToken() : null;

  const requestHeaders = { ...headers };
  if (body !== undefined && !(body instanceof FormData)) {
    requestHeaders["Content-Type"] = "application/json";
  }
  if (token) requestHeaders.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(url, {
      method,
      headers: requestHeaders,
      body: body === undefined ? undefined : body instanceof FormData ? body : JSON.stringify(body),
      cache: "no-store",
    });
  } catch {
    throw new ApiError("Unable to reach the server. Please check your connection and try again.", 0, "NETWORK_ERROR");
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok && response.status === 401 && auth && retry) {
    clearTokenCache();
    const fresh = await getAuthToken(true);
    if (fresh) {
      return apiFetch(path, { ...options, retry: false });
    }
  }

  if (!response.ok) {
    throw new ApiError(
      payload?.message || `Request failed (${response.status})`,
      response.status,
      payload?.code || null,
      payload?.data || null
    );
  }

  return payload?.data !== undefined ? payload.data : payload;
}

export const api = {
  get: (path, options) => apiFetch(path, { ...options, method: "GET" }),
  post: (path, body, options) => apiFetch(path, { ...options, method: "POST", body }),
  patch: (path, body, options) => apiFetch(path, { ...options, method: "PATCH", body }),
  put: (path, body, options) => apiFetch(path, { ...options, method: "PUT", body }),
  delete: (path, options) => apiFetch(path, { ...options, method: "DELETE" }),
};

export function dashboardPath(user) {
  if (!user) return "/login";
  if (user.role === "admin") return "/dashboard/admin";
  if (user.role === "seller") {
    return user.sellerStatus === "approved" ? "/dashboard/seller" : "/dashboard/seller/pending";
  }
  return "/dashboard/user";
}

export function formatPrice(amount, currency = process.env.NEXT_PUBLIC_CURRENCY || "usd") {
  const value = Number(amount) || 0;
  const symbol = currency.toLowerCase() === "bdt" ? "৳" : currency.toLowerCase() === "usd" ? "$" : "";
  return `${symbol}${value.toLocaleString("en-US", { maximumFractionDigits: 2 })}${symbol ? "" : " " + currency.toUpperCase()}`;
}
