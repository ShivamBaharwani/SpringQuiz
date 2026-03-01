import { apiFetch } from "./api.js";

export async function startAttempt(quizId) {
  return apiFetch(`/quizzes/${quizId}/attempts/start`, { method: "POST" });
}

export async function submitAttempt(quizId, attemptId, payload) {
  return apiFetch(`/quizzes/${quizId}/attempts/${attemptId}/submit`, {
    method: "POST",
    body: payload
  });
}

export async function getMyAttempts() {
  return apiFetch("/attempts/me");
}

export async function getQuizAttemptCount(quizId) {
  return apiFetch(`/quizzes/${quizId}/attempts/count`);
}
