import { attachLogout, guardRole } from "../router.js";
import { getTokenRole, getTokenSubject } from "../jwt.js";
import { toast, escapeHtml } from "../ui.js";
import { getAllQuizzes } from "../quizzes.js";
import { getMyAttempts } from "../attempts.js";

guardRole(["USER"]);
attachLogout();

document.getElementById("whoami").textContent = getTokenSubject() || "-";
document.getElementById("role").textContent = getTokenRole() || "-";

const quizIdInput = document.getElementById("quizIdInput");
const startBtn = document.getElementById("startBtn");

const listState = document.getElementById("listState");
const quizGrid = document.getElementById("quizGrid");
const searchInput = document.getElementById("searchInput");
const refreshBtn = document.getElementById("refreshBtn");

const attemptsState = document.getElementById("attemptsState");
const attemptsList = document.getElementById("attemptsList");
const refreshAttemptsBtn = document.getElementById("refreshAttemptsBtn");

let quizzes = [];

startBtn.addEventListener("click", () => {
  const id = (quizIdInput.value || "").trim();
  if (!id || !/^[0-9]+$/.test(id)) {
    toast("Please enter a valid numeric Quiz ID.", "error");
    return;
  }
  location.href = `./attempt.html?quizId=${encodeURIComponent(id)}`;
});

function renderQuizzes(items) {
  quizGrid.innerHTML = "";

  if (!items.length) {
    listState.classList.remove("hidden");
    listState.textContent = "No quizzes found.";
    return;
  }

  listState.classList.add("hidden");

  for (const q of items) {
    const el = document.createElement("div");
    el.className = "rounded-2xl border border-slate-800 bg-slate-900/40 p-5 hover:bg-slate-900/60 transition";
    el.innerHTML = `
      <div class="flex items-start justify-between gap-3">
        <div>
          <div class="text-xs text-slate-400">Quiz ID</div>
          <div class="font-semibold text-lg mt-1">#${q.id}</div>
        </div>
        <div class="text-xs text-slate-400 border border-slate-800 rounded-xl px-2 py-1">
          ${q.duration ?? "-"} min
        </div>
      </div>

      <div class="mt-4">
        <div class="text-xs text-slate-400">Title</div>
        <div class="mt-1 font-medium">${escapeHtml(q.title ?? "-")}</div>
      </div>

      <div class="mt-5 flex gap-2">
        <button class="flex-1 rounded-xl bg-indigo-600 hover:bg-indigo-500 transition px-4 py-2 font-medium">
          Attempt
        </button>
      </div>
    `;
    el.querySelector("button").addEventListener("click", () => {
      location.href = `./attempt.html?quizId=${encodeURIComponent(q.id)}`;
    });

    quizGrid.appendChild(el);
  }
}

async function loadQuizzes() {
  try {
    listState.classList.remove("hidden");
    listState.textContent = "Loading quizzes…";
    quizGrid.innerHTML = "";

    const data = await getAllQuizzes();
    quizzes = Array.isArray(data) ? data : [];
    applyFilter();
  } catch (e) {
    listState.classList.remove("hidden");
    listState.textContent = "Failed to load quizzes.";
    toast(e.message || "Failed", "error");
  }
}

function applyFilter() {
  const q = (searchInput.value || "").trim().toLowerCase();
  if (!q) return renderQuizzes(quizzes);

  const filtered = quizzes.filter((item) => {
    const id = String(item.id ?? "");
    const title = String(item.title ?? "").toLowerCase();
    return id.includes(q) || title.includes(q);
  });

  renderQuizzes(filtered);
}

function formatDate(iso) {
  if (!iso) return "-";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleString();
}

function renderAttempts(items) {
  attemptsList.innerHTML = "";

  if (!items.length) {
    attemptsState.classList.remove("hidden");
    attemptsState.textContent = "No attempts yet. Attempt a quiz to see history.";
    return;
  }

  attemptsState.classList.add("hidden");

  for (const a of items) {
    const el = document.createElement("div");
    el.className = "rounded-2xl border border-slate-800 bg-slate-900/30 p-4";
    el.innerHTML = `
      <div class="flex items-start justify-between gap-3">
        <div>
          <div class="font-medium">${escapeHtml(a.quizTitle ?? `Quiz #${a.quizId}`)}</div>
          <div class="text-xs text-slate-500 mt-1">Attempt ID: ${a.id}</div>
        </div>
        <div class="text-right">
          <div class="text-xs text-slate-500">Score</div>
          <div class="text-lg font-semibold">${a.score ?? 0} / ${a.totalQuestions ?? "-"}</div>
        </div>
      </div>

      <div class="mt-3 text-xs text-slate-400 grid gap-1">
        <div>Started: <span class="text-slate-300">${formatDate(a.startedAt)}</span></div>
        <div>Submitted: <span class="text-slate-300">${a.submittedAt ? formatDate(a.submittedAt) : "Not submitted"}</span></div>
      </div>
    `;
    attemptsList.appendChild(el);
  }
}

async function loadAttempts() {
  try {
    attemptsState.classList.remove("hidden");
    attemptsState.textContent = "Loading attempts…";
    attemptsList.innerHTML = "";

    const data = await getMyAttempts();
    const items = Array.isArray(data) ? data : [];
    renderAttempts(items);
  } catch (e) {
    attemptsState.classList.remove("hidden");
    attemptsState.textContent = "Failed to load attempts.";
    toast(e.message || "Failed", "error");
  }
}

// events
searchInput.addEventListener("input", applyFilter);
refreshBtn.addEventListener("click", loadQuizzes);
if (refreshAttemptsBtn) refreshAttemptsBtn.addEventListener("click", loadAttempts);

// init
loadQuizzes();
loadAttempts();
