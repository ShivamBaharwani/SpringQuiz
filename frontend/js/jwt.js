import { getToken } from "./auth.js";

export function decodeJwt(token) {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const payload = parts[1].replaceAll("-", "+").replaceAll("_", "/");
    const json = atob(payload);
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export function getTokenPayload() {
  const token = getToken();
  if (!token) return null;
  return decodeJwt(token);
}

export function getTokenRole() {
  const payload = getTokenPayload();
  return payload?.role || null;
}

export function getTokenSubject() {
  const payload = getTokenPayload();
  return payload?.sub || null;
}
