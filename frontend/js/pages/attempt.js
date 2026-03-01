import { requireAuth, redirectToDashboard } from "../router.js";
import { getTokenSubject } from "../jwt.js";
import { toast } from "../ui.js";
import { getAllQuizzes, getQuizQuestionsPublic } from "../quizzes.js";
import { startAttempt, submitAttempt } from "../attempts.js";

requireAuth();

const params = new URLSearchParams(location.search);
const quizId = params.get("quizId");

document.getElementById("whoami").textContent = getTokenSubject() || "-";
document.getElementById("quizIdLabel").textContent = quizId || "-";

const exitBtn = document.getElementById("exitBtn");
exitBtn.addEventListener("click", () => {
  if (confirm("Exit quiz attempt? Your progress will be lost.")) {
    redirectToDashboard();
  }
});

if (!quizId || !/^[0-9]+$/.test(quizId)) {
  toast("Invalid Quiz ID.", "error");
  setTimeout(() => redirectToDashboard(), 800);
}

const quizTitle = document.getElementById("quizTitle");
const timerPill = document.getElementById("timerPill");

const qIndexEl = document.getElementById("qIndex");
const qTotalEl = document.getElementById("qTotal");
const qTimerEl = document.getElementById("qTimer");
const progressBar = document.getElementById("progressBar");

const questionText = document.getElementById("questionText");
const optA = document.getElementById("optA");
const optB = document.getElementById("optB");
const optC = document.getElementById("optC");
const optD = document.getElementById("optD");
const optBtns = Array.from(document.querySelectorAll(".optBtn"));

const nextBtn = document.getElementById("nextBtn");
const submitBtn = document.getElementById("submitBtn");

const resultBox = document.getElementById("resultBox");
const scoreVal = document.getElementById("scoreVal");
const totalVal = document.getElementById("totalVal");
const backToDashBtn = document.getElementById("backToDashBtn");

let quiz = null;
let questions = [];
let idx = 0;

let quizSeconds = 0;
let quizTimer = null;

let qSecondsDefault = 30;
let qTimer = null;

const answers = {}; // questionId -> option
let submitted = false;

let attemptId = null;
let startedAtMs = null;

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function startQuizTimer() {
  if (quizTimer) clearInterval(quizTimer);
  timerPill.textContent = `Quiz: ${formatTime(quizSeconds)}`;

  quizTimer = setInterval(() => {
    if (submitted) return;
    quizSeconds -= 1;

    if (quizSeconds <= 0) {
      quizSeconds = 0;
      timerPill.textContent = `Quiz: ${formatTime(quizSeconds)}`;
      toast("Quiz time over. Auto submitting…", "info");
      submitQuiz(true);
      return;
    }

    timerPill.textContent = `Quiz: ${formatTime(quizSeconds)}`;
  }, 1000);
}

function startQuestionTimer(seconds) {
  let remaining = seconds;
  qTimerEl.textContent = formatTime(remaining);

  if (qTimer) clearInterval(qTimer);
  qTimer = setInterval(() => {
    if (submitted) return;
    remaining -= 1;
    qTimerEl.textContent = formatTime(Math.max(remaining, 0));

    if (remaining <= 0) {
      clearInterval(qTimer);
      toast("Time up for this question.", "info");
      goNextAuto();
    }
  }, 1000);
}

function setSelectedOption(selected) {
  optBtns.forEach((btn) => {
    const opt = btn.dataset.opt;
    btn.classList.toggle("border-indigo-600", opt === selected);
    btn.classList.toggle("bg-indigo-950/30", opt === selected);
  });
}

function renderQuestion() {
  const q = questions[idx];
  if (!q) return;

  qIndexEl.textContent = String(idx + 1);
  qTotalEl.textContent = String(questions.length);

  progressBar.style.width = `${((idx + 1) / questions.length) * 100}%`;

  questionText.textContent = q.questionText || "-";
  optA.textContent = q.optionA || "-";
  optB.textContent = q.optionB || "-";
  optC.textContent = q.optionC || "-";
  optD.textContent = q.optionD || "-";

  setSelectedOption(answers[q.id] || null);

  nextBtn.textContent = idx === questions.length - 1 ? "Finish" : "Next";

  startQuestionTimer(qSecondsDefault);
}

function goNextAuto() {
  if (idx >= questions.length - 1) submitQuiz(true);
  else { idx += 1; renderQuestion(); }
}

function goNextManual() {
  if (idx >= questions.length - 1) submitQuiz(false);
  else { idx += 1; renderQuestion(); }
}

optBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    if (submitted) return;
    const q = questions[idx];
    answers[q.id] = btn.dataset.opt;
    setSelectedOption(answers[q.id]);
  });
});

nextBtn.addEventListener("click", () => {
  if (!submitted) goNextManual();
});

submitBtn.addEventListener("click", () => {
  if (submitted) return;
  if (confirm("Submit quiz now?")) submitQuiz(false);
});

function cleanupTimers() {
  if (quizTimer) clearInterval(quizTimer);
  if (qTimer) clearInterval(qTimer);
  quizTimer = null;
  qTimer = null;
}

function showResult(score, total) {
  submitted = true;
  cleanupTimers();

  optBtns.forEach((b) => (b.disabled = true));
  nextBtn.disabled = true;
  submitBtn.disabled = true;
  exitBtn.disabled = true;

  resultBox.classList.remove("hidden");
  scoreVal.textContent = String(score);
  totalVal.textContent = String(total);

  toast("Quiz submitted.", "success");
}

function buildSubmitPayload() {
  const timeTakenSeconds = startedAtMs ? Math.max(0, Math.floor((Date.now() - startedAtMs) / 1000)) : 0;

  const answersArr = questions.map(q => {
    const selected = answers[q.id] || null;
    return selected ? { questionId: q.id, selectedOption: selected } : null;
  }).filter(Boolean);

  return { timeTakenSeconds, answers: answersArr };
}

async function submitQuiz() {
  if (submitted) return;
  submitted = true;

  nextBtn.disabled = true;
  submitBtn.disabled = true;

  try {
    if (!attemptId) throw new Error("Attempt not started properly.");

    const payload = buildSubmitPayload();
    const res = await submitAttempt(quizId, attemptId, payload);

    showResult(res?.score ?? 0, res?.totalQuestions ?? questions.length);
  } catch (e) {
    toast(e.message || "Submit failed", "error");
    submitted = false;
    nextBtn.disabled = false;
    submitBtn.disabled = false;
  }
}

backToDashBtn.addEventListener("click", () => redirectToDashboard());

(async () => {
  try {
    const list = await getAllQuizzes();
    quiz = Array.isArray(list) ? list.find((q) => String(q.id) === String(quizId)) : null;

    if (!quiz) {
      toast("Quiz not found.", "error");
      return setTimeout(() => redirectToDashboard(), 1000);
    }

    quizTitle.textContent = quiz.title || `Quiz #${quiz.id}`;

    const durationMin = Number(quiz.duration || 0);
    quizSeconds = durationMin > 0 ? durationMin * 60 : 10 * 60;

    const qDur = Number(quiz.questionDuration || 0);
    qSecondsDefault = qDur > 0 ? qDur : 30;

    const qs = await getQuizQuestionsPublic(quizId);
    questions = Array.isArray(qs) ? qs : [];

    if (!questions.length) {
      toast("No questions in this quiz.", "error");
      return setTimeout(() => redirectToDashboard(), 1200);
    }

    const start = await startAttempt(quizId);
    attemptId = start?.attemptId;
    startedAtMs = Date.now();

    if (!attemptId) {
      toast("Failed to start attempt.", "error");
      return setTimeout(() => redirectToDashboard(), 1200);
    }

    startQuizTimer();
    renderQuestion();
  } catch (e) {
    toast(e.message || "Failed to start quiz", "error");
    setTimeout(() => redirectToDashboard(), 1000);
  }
})();
