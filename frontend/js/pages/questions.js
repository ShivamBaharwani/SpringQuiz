import { attachLogout, requireAuth, redirectToDashboard } from "../router.js";
import { getTokenRole, getTokenSubject } from "../jwt.js";
import { toast, setButtonLoading, escapeHtml } from "../ui.js";
import { getAllQuizzes, getQuizQuestions, addQuestion } from "../quizzes.js";

requireAuth();
attachLogout();

const role = getTokenRole();
if (role !== "ADMIN" && role !== "QUIZ_CREATOR") {
  toast("Access denied.", "error");
  setTimeout(() => redirectToDashboard(), 700);
}

document.getElementById("whoami").textContent = getTokenSubject() || "-";
document.getElementById("role").textContent = role || "-";

const params = new URLSearchParams(location.search);
const quizId = params.get("quizId");
document.getElementById("quizIdLabel").textContent = quizId || "-";

document.getElementById("backBtn").addEventListener("click", () => {
  if (role === "ADMIN") location.href = "./admin.html";
  else location.href = "./creator.html";
});

if (!quizId || !/^[0-9]+$/.test(quizId)) {
  toast("Invalid quizId in URL", "error");
  setTimeout(() => redirectToDashboard(), 900);
}

const form = document.getElementById("questionForm");
const refreshBtn = document.getElementById("refreshQuestionsBtn");
const stateEl = document.getElementById("questionsState");
const listEl = document.getElementById("questionsList");

async function verifyOwnershipIfCreator() {
  if (role !== "QUIZ_CREATOR") return true;

  try {
    const quizzes = await getAllQuizzes();
    const quiz = quizzes.find((q) => String(q.id) === String(quizId));

    if (!quiz) {
      toast("Quiz not found.", "error");
      return false;
    }

    const me = (getTokenSubject() || "").toLowerCase();
    const owner = String(quiz.createdBy?.email || "").toLowerCase();

    if (me !== owner) {
      toast("You can manage questions only for your own quiz.", "error");
      return false;
    }

    return true;
  } catch (e) {
    toast(e.message || "Failed to verify quiz ownership", "error");
    return false;
  }
}

function renderQuestions(items) {
  listEl.innerHTML = "";

  if (!items.length) {
    stateEl.classList.remove("hidden");
    stateEl.textContent = "No questions added yet.";
    return;
  }

  stateEl.classList.add("hidden");

  items.forEach((q, idx) => {
    const card = document.createElement("div");
    card.className = "rounded-2xl border border-slate-800 bg-slate-900/30 p-4";

    card.innerHTML = `
      <div class="flex items-start justify-between gap-3">
        <div class="text-sm text-slate-400">Q${idx + 1} • ID: ${q.id ?? "-"}</div>
        <div class="text-xs text-slate-400 border border-slate-800 rounded-xl px-2 py-1">
          Correct: ${escapeHtml(q.correctOption ?? "-")}
        </div>
      </div>

      <div class="mt-2 font-medium">${escapeHtml(q.questionText ?? "")}</div>

      <div class="mt-3 grid gap-2 text-sm text-slate-300">
        <div><span class="text-slate-500">A:</span> ${escapeHtml(q.optionA ?? "")}</div>
        <div><span class="text-slate-500">B:</span> ${escapeHtml(q.optionB ?? "")}</div>
        <div><span class="text-slate-500">C:</span> ${escapeHtml(q.optionC ?? "")}</div>
        <div><span class="text-slate-500">D:</span> ${escapeHtml(q.optionD ?? "")}</div>
      </div>
    `;

    listEl.appendChild(card);
  });
}

async function loadQuestions() {
  try {
    stateEl.classList.remove("hidden");
    stateEl.textContent = "Loading…";
    listEl.innerHTML = "";

    const data = await getQuizQuestions(quizId);
    const items = Array.isArray(data) ? data : [];
    renderQuestions(items);
  } catch (e) {
    stateEl.classList.remove("hidden");
    stateEl.textContent = "Failed to load questions.";
    toast(e.message || "Failed", "error");
  }
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const btn = form.querySelector('button[type="submit"]');

  const payload = {
    questionText: document.getElementById("questionText").value.trim(),
    optionA: document.getElementById("optionA").value.trim(),
    optionB: document.getElementById("optionB").value.trim(),
    optionC: document.getElementById("optionC").value.trim(),
    optionD: document.getElementById("optionD").value.trim(),
    correctOption: document.getElementById("correctOption").value,
  };

  if (!payload.questionText || !payload.optionA || !payload.optionB || !payload.optionC || !payload.optionD) {
    toast("Please fill all question fields.", "error");
    return;
  }

  const allowed = await verifyOwnershipIfCreator();
  if (!allowed) return;

  try {
    setButtonLoading(btn, true, "Adding...");
    await addQuestion(quizId, payload);
    toast("Question added", "success");
    form.reset();
    await loadQuestions();
  } catch (err) {
    toast(err.message || "Add failed", "error");
  } finally {
    setButtonLoading(btn, false);
  }
});

refreshBtn.addEventListener("click", loadQuestions);

(async () => {
  const allowed = await verifyOwnershipIfCreator();
  if (!allowed) {
    form.querySelectorAll("input, textarea, select, button").forEach((el) => (el.disabled = true));
    refreshBtn.disabled = true;
    stateEl.classList.remove("hidden");
    stateEl.textContent = "Not allowed.";
    return;
  }
  await loadQuestions();
})();
