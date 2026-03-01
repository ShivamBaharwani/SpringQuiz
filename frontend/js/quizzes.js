import { apiFetch } from "./api.js";

export async function getAllQuizzes() {
  return apiFetch("/quizzes");
}

export async function createQuiz({ title, duration }) {
  return apiFetch("/quizzes", {
    method: "POST",
    body: { title, duration }
  });
}

export async function getQuizQuestions(quizId) {
  return apiFetch(`/quizzes/${quizId}/questions`);
}

export async function addQuestion(quizId, payload) {
  return apiFetch(`/quizzes/${quizId}/questions`, {
    method: "POST",
    body: payload
  });
}


export async function getQuizQuestionsPublic(quizId) {
  return apiFetch(`/quizzes/${quizId}/questions/public`);
}
export async function updateQuiz(quizId, payload) {
  return apiFetch(`/quizzes/${quizId}`, { method: "PUT", body: payload });
}

export async function deleteQuiz(quizId) {
  return apiFetch(`/quizzes/${quizId}`, { method: "DELETE" });
}

export async function updateQuizStatus(quizId, status) {
  return apiFetch(`/quizzes/${quizId}/status`, { method: "PATCH", body: { status } });
}
