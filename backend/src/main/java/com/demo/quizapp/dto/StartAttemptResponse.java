package com.demo.quizapp.dto;

public class StartAttemptResponse {

    private Long attemptId;
    private Long quizId;
    private Integer totalQuestions;

    public StartAttemptResponse() {}

    public StartAttemptResponse(Long attemptId, Long quizId, Integer totalQuestions) {
        this.attemptId = attemptId;
        this.quizId = quizId;
        this.totalQuestions = totalQuestions;
    }

    public Long getAttemptId() { return attemptId; }
    public void setAttemptId(Long attemptId) { this.attemptId = attemptId; }

    public Long getQuizId() { return quizId; }
    public void setQuizId(Long quizId) { this.quizId = quizId; }

    public Integer getTotalQuestions() { return totalQuestions; }
    public void setTotalQuestions(Integer totalQuestions) { this.totalQuestions = totalQuestions; }
}