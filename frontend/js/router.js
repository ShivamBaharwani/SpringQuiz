import { isLoggedIn, clearToken } from "./auth.js";
import { getTokenRole } from "./jwt.js";
import { toast } from "./ui.js";

export function requireAuth() {
  if (!isLoggedIn()) {
    location.href = "./login.html";
    return false;
  }
  return true;
}

export function redirectToDashboard() {
  const role = getTokenRole();
  if (role === "ADMIN") location.href = "./admin.html";
  else if (role === "QUIZ_CREATOR") location.href = "./creator.html";
  else if (role === "USER") location.href = "./user.html";
  else {
    clearToken();
    location.href = "./login.html";
  }
}

export function redirectFromIndex() {
  if (!isLoggedIn()) location.href = "./login.html";
  else redirectToDashboard();
}

export function guardRole(allowedRoles = []) {
  if (!requireAuth()) return false;

  const role = getTokenRole();
  if (!allowedRoles.includes(role)) {
    toast("Access denied. Redirecting…", "error");
    setTimeout(() => redirectToDashboard(), 700);
    return false;
  }
  return true;
}

export function attachLogout(buttonId = "logoutBtn") {
  const btn = document.getElementById(buttonId);
  if (!btn) return;
  btn.addEventListener("click", () => {
    clearToken();
    location.href = "./login.html";
  });
}
