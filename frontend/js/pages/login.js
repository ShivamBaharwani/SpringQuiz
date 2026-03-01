import { login, setToken, isLoggedIn } from "../auth.js";
import { redirectToDashboard } from "../router.js";
import { toast, setButtonLoading } from "../ui.js";

if (isLoggedIn()) {
  redirectToDashboard();
}

const form = document.getElementById("loginForm");
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const btn = form.querySelector('button[type="submit"]');

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  try {
    setButtonLoading(btn, true, "Logging in...");
    const data = await login(email, password);
    setToken(data.token);
    toast("Login successful", "success");
    setTimeout(() => redirectToDashboard(), 250);
  } catch (err) {
    toast(err.message || "Login failed", "error");
  } finally {
    setButtonLoading(btn, false);
  }
});
