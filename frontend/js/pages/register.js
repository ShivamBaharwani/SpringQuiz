import { register } from "../auth.js";
import { toast, setButtonLoading } from "../ui.js";

const form = document.getElementById("registerForm");

function makeUsernameFromEmail(email) {
  // "creator3@gmail.com" -> "creator3"
  const base = String(email || "").split("@")[0] || "user";
  // remove unsafe characters
  return base.replace(/[^a-zA-Z0-9_]/g, "").slice(0, 20) || "user";
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const btn = form.querySelector('button[type="submit"]');

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;
  const role = document.getElementById("role")?.value || "USER";

  if (!email) return toast("Email is required", "error");
  if (!password) return toast("Password is required", "error");

  // auto username
  const username = makeUsernameFromEmail(email);

  try {
    setButtonLoading(btn, true, "Creating...");
    await register(username, email, password, role);

    toast("Account created. Please login.", "success");
    setTimeout(() => (location.href = "./login.html"), 650);
  } catch (err) {
    toast(err.message || "Registration failed", "error");
  } finally {
    setButtonLoading(btn, false);
  }
});
