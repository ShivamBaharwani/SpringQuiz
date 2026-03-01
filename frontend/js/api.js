import { CONFIG } from "./config.js";
import { getToken, clearToken } from "./auth.js";

export async function apiFetch(path, { method = "GET", body, headers = {} } = {}) {
  const token = getToken();
  const isJson = body !== undefined && body !== null;

  const res = await fetch(`${CONFIG.BASE_URL}${path}`, {
    method,
    headers: {
      ...(isJson ? { "Content-Type": "application/json" } : {}),
      ...(token ? { "Authorization": `Bearer ${token}` } : {}),
      ...headers
    },
    body: isJson ? JSON.stringify(body) : undefined
  });

  const contentType = res.headers.get("content-type") || "";
  const payload = contentType.includes("application/json")
    ? await res.json().catch(() => null)
    : await res.text().catch(() => "");

  if (res.status === 401) {
    clearToken();
    throw new Error("Session expired. Please login again.");
  }

  if (!res.ok) {
    const msg =
      (payload && typeof payload === "object" && (payload.message || payload.error)) ||
      (typeof payload === "string" && payload) ||
      `Request failed (${res.status})`;
    throw new Error(msg);
  }

  return payload;
}
