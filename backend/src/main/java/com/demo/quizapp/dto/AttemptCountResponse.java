package com.demo.quizapp.dto;

public class AttemptCountResponse {

    private Long quizId;
    private Long count;

    public AttemptCountResponse() {}

    public AttemptCountResponse(Long quizId, Long count) {
        this.quizId = quizId;
        this.count = count;
    }

    public Long getQuizId() { return quizId; }
    public void setQuizId(Long quizId) { this.quizId = quizId; }

    public Long getCount() { return count; }
    public void setCount(Long count) { this.count = count; }
}