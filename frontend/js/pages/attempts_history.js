import { attachLogout, guardRole } from "../router.js";
import { toast } from "../ui.js";
import { getAttemptsForQuiz } from "../attempts_admin.js";

guardRole(["ADMIN", "QUIZ_CREATOR"]);
attachLogout();

const params = new URLSearchParams(location.search);
const quizId = params.get("quizId");

const titleEl = document.getElementById("pageTitle");
const stateEl = document.getElementById("state");
const tableBody = document.getElementById("tableBody");

const avgScoreEl = document.getElementById("avgScore");
const bestScoreEl = document.getElementById("bestScore");
const bestUserEl = document.getElementById("bestUser");


function fmtDate(s) {
  if (!s) return "-";
  try {
    return new Date(s).toLocaleString();
  } catch {
    return s;
  }
}

function computeStats(items) {
  // consider only submitted attempts
  const submitted = items.filter(a => a.submittedAt);

  if (!submitted.length) {
    avgScoreEl.textContent = "-";
    bestScoreEl.textContent = "-";
    bestUserEl.textContent = "";
    return;
  }

  const totalQuestions = Number(submitted[0]?.totalQuestions || 0);

  // average score
  const sum = submitted.reduce((acc, a) => acc + Number(a.score || 0), 0);
  const avg = sum / submitted.length;

  avgScoreEl.textContent = totalQuestions
    ? `${avg.toFixed(2)} / ${totalQuestions}`
    : `${avg.toFixed(2)}`;

  // highest score
  let best = submitted[0];
  for (const a of submitted) {
    if (Number(a.score || 0) > Number(best.score || 0)) best = a;
  }

  bestScoreEl.textContent = totalQuestions
    ? `${best.score ?? 0} / ${best.totalQuestions ?? totalQuestions}`
    : `${best.score ?? 0}`;

  bestUserEl.textContent = best.username ? `Player: ${best.username}` : "";
}



function render(items) {
  tableBody.innerHTML = "";

  if (!items.length) {
    stateEl.classList.remove("hidden");
    stateEl.textContent = "No attempts found.";
    return;
  }

  stateEl.classList.add("hidden");

  for (const a of items) {
    const tr = document.createElement("tr");
    tr.className = "border-b border-slate-800";

    const scoreText = `${a.score ?? 0} / ${a.totalQuestions ?? "-"}`;
    const submitted = a.submittedAt ? fmtDate(a.submittedAt) : "In progress";

    tr.innerHTML = `
      <td class="py-3 px-3 text-slate-200 font-medium">${a.username ?? "-"}</td>
      <td class="py-3 px-3 text-slate-200">${scoreText}</td>
      <td class="py-3 px-3 text-slate-400">${fmtDate(a.startedAt)}</td>
      <td class="py-3 px-3 text-slate-400">${submitted}</td>
    `;

    tableBody.appendChild(tr);
  }
}

async function load() {
  if (!quizId || isNaN(Number(quizId))) {
    stateEl.classList.remove("hidden");
    stateEl.textContent = "Invalid quizId in URL.";
    return;
  }

  try {
    titleEl.textContent = `Attempts History • Quiz #${quizId}`;
    stateEl.classList.remove("hidden");
    stateEl.textContent = "Loading attempts...";

    const data = await getAttemptsForQuiz(quizId);
const items = Array.isArray(data) ? data : [];
computeStats(items);
render(items);

} catch (e) {
    stateEl.classList.remove("hidden");
    stateEl.textContent = "Failed to load attempts.";
    toast(e.message || "Failed", "error");
  }
}

load();
