let toastRoot;

function ensureToastRoot() {
  if (toastRoot) return toastRoot;
  toastRoot = document.createElement("div");
  toastRoot.id = "toastRoot";
  toastRoot.className = "fixed top-4 right-4 z-[9999] flex flex-col gap-3";
  document.body.appendChild(toastRoot);
  return toastRoot;
}

export function toast(message, type = "info") {
  ensureToastRoot();

  const el = document.createElement("div");
  const color =
    type === "success" ? "border-emerald-700 bg-emerald-900/40" :
    type === "error"   ? "border-rose-700 bg-rose-900/40" :
                         "border-slate-700 bg-slate-900/50";

  el.className = `min-w-[280px] max-w-[360px] rounded-2xl border ${color} p-4 shadow-xl backdrop-blur`;
  el.innerHTML = `<div class="text-sm text-slate-200">${escapeHtml(message)}</div>`;

  toastRoot.appendChild(el);

  el.animate([{ transform: "translateY(-6px)", opacity: 0 }, { transform: "translateY(0)", opacity: 1 }], { duration: 160, easing: "ease-out" });

  setTimeout(() => {
    el.animate([{ transform: "translateY(0)", opacity: 1 }, { transform: "translateY(-6px)", opacity: 0 }], { duration: 180, easing: "ease-in" })
      .onfinish = () => el.remove();
  }, 2800);
}

export function setButtonLoading(btn, isLoading, labelWhenLoading = "Please wait...") {
  if (!btn) return;
  if (!btn.dataset.label) btn.dataset.label = btn.textContent;
  btn.disabled = isLoading;
  btn.classList.toggle("opacity-70", isLoading);
  btn.classList.toggle("cursor-not-allowed", isLoading);
  btn.textContent = isLoading ? labelWhenLoading : btn.dataset.label;
}

export function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
