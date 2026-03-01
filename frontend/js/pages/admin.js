import { attachLogout, guardRole } from "../router.js";
import { getTokenRole, getTokenSubject } from "../jwt.js";
import { toast, setButtonLoading } from "../ui.js";
import { getAllQuizzes, createQuiz, updateQuiz, deleteQuiz, updateQuizStatus } from "../quizzes.js";
import { getQuizAttemptCount } from "../attempts.js";

guardRole(["ADMIN"]);
attachLogout();

document.getElementById("whoami").textContent = getTokenSubject() || "-";
document.getElementById("role").textContent = getTokenRole() || "-";

const listState = document.getElementById("listState");
const quizGrid = document.getElementById("quizGrid");
const quizCount = document.getElementById("quizCount");
const searchInput = document.getElementById("searchInput");
const refreshBtn = document.getElementById("refreshBtn");

const openCreateModal = document.getElementById("openCreateModal");
const createModal = document.getElementById("createModal");
const closeCreateModal = document.getElementById("closeCreateModal");
const createForm = document.getElementById("createQuizForm");

let quizzes = [];

function render(items) {
  quizGrid.innerHTML = "";
  quizCount.textContent = String(items.length);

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

        <div class="flex flex-wrap gap-2 justify-end">
          <div class="text-xs text-slate-400 border border-slate-800 rounded-xl px-2 py-1">
            ${q.duration ?? "-"} min
          </div>

          <div class="text-xs text-slate-400 border border-slate-800 rounded-xl px-2 py-1">
            Status: ${q.status ?? "-"}
          </div>

          <div class="text-xs text-slate-400 border border-slate-800 rounded-xl px-2 py-1" id="ac-${q.id}">
            Attempts: …
          </div>
        </div>
      </div>

      <div class="mt-4">
        <div class="text-xs text-slate-400">Title</div>
        <div class="mt-1 font-medium">${q.title ?? "-"}</div>
      </div>

      <div class="mt-4 text-xs text-slate-400">
        Created by: <span class="text-slate-300">${q.createdBy?.email ?? "-"}</span>
      </div>

      <div class="mt-5 flex flex-wrap gap-2">
        <a href="./attempt.html?quizId=${q.id}"
           class="flex-1 min-w-[140px] text-center rounded-xl border border-slate-700 px-4 py-2 hover:bg-slate-900 transition">
           Preview / Attempt
        </a>

        <a href="./attempts_history.html?quizId=${q.id}"
          class="rounded-xl border border-slate-700 px-4 py-2 hover:bg-slate-900 transition">
          Attempts
        </a>


        <button class="flex-1 min-w-[140px] rounded-xl bg-indigo-600 hover:bg-indigo-500 transition px-4 py-2 font-medium">
          Manage Questions
        </button>

        

        <button class="rounded-xl border border-slate-700 px-4 py-2 hover:bg-slate-900 transition" data-act="edit">
          Edit
        </button>

        <button class="rounded-xl border border-slate-700 px-4 py-2 hover:bg-slate-900 transition" data-act="toggle">
          Toggle
        </button>

        <button class="rounded-xl border border-rose-800 bg-rose-900/30 px-4 py-2 hover:bg-rose-900/40 transition" data-act="delete">
          Delete
        </button>
      </div>
    `;

    // manage questions
    el.querySelector("button").addEventListener("click", () => {
      location.href = `./questions.html?quizId=${encodeURIComponent(q.id)}`;
    });
    // actions
    el.querySelectorAll("[data-act]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const act = btn.dataset.act;
        try {
          if (act === "edit") {
            const title = prompt("New title:", q.title ?? "");
            if (title === null) return;

            const description = prompt("New description:", q.description ?? "");
            if (description === null) return;

            const durationStr = prompt("New duration (minutes):", String(q.duration ?? 10));
            if (durationStr === null) return;

            const duration = Number(durationStr);
            if (!duration || duration < 1) return toast("Duration must be >= 1", "error");

            await updateQuiz(q.id, { title: title.trim(), description: description.trim(), duration });
            toast("Quiz updated", "success");
            await loadQuizzes();
          }

          if (act === "toggle") {
            const next = (q.status || "ACTIVE") === "ACTIVE" ? "INACTIVE" : "ACTIVE";
            await updateQuizStatus(q.id, next);
            toast(`Quiz set to ${next}`, "success");
            await loadQuizzes();
          }

          if (act === "delete") {
            if (!confirm("Delete this quiz? This will remove its questions too.")) return;
            await deleteQuiz(q.id);
            toast("Quiz deleted", "success");
            await loadQuizzes();
          }
        } catch (e) {
          toast(e.message || "Action failed", "error");
        }
      });
    });

    quizGrid.appendChild(el);

    const countEl = el.querySelector(`#ac-${q.id}`);
    if (countEl) {
      getQuizAttemptCount(q.id)
        .then(r => { countEl.textContent = `Attempts: ${r?.count ?? 0}`; })
        .catch(() => { countEl.textContent = "Attempts: -"; });
    }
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
  if (!q) return render(quizzes);

  const filtered = quizzes.filter(item => {
    const id = String(item.id ?? "");
    const title = String(item.title ?? "").toLowerCase();
    return id.includes(q) || title.includes(q);
  });

  render(filtered);
}

// modal
function showModal() { createModal.classList.remove("hidden"); }
function hideModal() { createModal.classList.add("hidden"); }

openCreateModal?.addEventListener("click", showModal);
closeCreateModal?.addEventListener("click", hideModal);

// close on backdrop click
createModal?.addEventListener("click", (e) => {
  const backdrop = createModal.querySelector("div");
  if (e.target === backdrop) hideModal();
});

createForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const btn = createForm.querySelector('button[type="submit"]');

  const title = document.getElementById("quizTitle").value.trim();
  const duration = Number(document.getElementById("quizDuration").value);

  if (!title || !duration || duration < 1) {
    toast("Please enter valid title and duration.", "error");
    return;
  }

  try {
    setButtonLoading(btn, true, "Creating...");
    await createQuiz({ title, duration });
    toast("Quiz created", "success");
    hideModal();
    createForm.reset();
    await loadQuizzes();
  } catch (err) {
    toast(err.message || "Create failed", "error");
  } finally {
    setButtonLoading(btn, false);
  }
});

searchInput.addEventListener("input", applyFilter);
refreshBtn.addEventListener("click", loadQuizzes);

loadQuizzes();
