import { CONFIG } from "./config.js";

const TOKEN_KEY = "quiz_jwt";

export function getToken() {
  return sessionStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  sessionStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  sessionStorage.removeItem(TOKEN_KEY);
}

export function isLoggedIn() {
  return Boolean(getToken());
}

export async function login(email, password) {
  const res = await fetch(`${CONFIG.BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password })
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const msg = data?.message || data?.error || "Login failed";
    throw new Error(msg);
  }

  if (!data?.token) throw new Error("Token not received from backend");
  return data;
}

export async function register(username, email, password, role) {
  const res = await fetch(`${CONFIG.BASE_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, email, password, role })
  });

  const text = await res.text();
  let data;
  try { data = JSON.parse(text); } catch { data = { message: text }; }

  if (!res.ok) {
    const msg = data?.message || data?.error || `Registration failed (${res.status})`;
    throw new Error(msg);
  }

  return data;
}
