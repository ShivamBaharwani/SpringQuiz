import { apiFetch } from "./api.js";

export async function getAttemptsForQuiz(quizId) {
  return apiFetch(`/quizzes/${quizId}/attempts`, { method: "GET" });
}
