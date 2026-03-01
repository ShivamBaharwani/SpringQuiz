package com.demo.quizapp.dto;

import java.time.LocalDateTime;

/**
 * Admin/Creator view of attempts for a quiz.
 * Includes username for "who scored what".
 */
public class AttemptUserResponse {

    private Long id; // attemptId
    private Long quizId;
    private String quizTitle;

    private Long userId;
    private String username;

    private Integer score;
    private Integer totalQuestions;
    private LocalDateTime startedAt;
    private LocalDateTime submittedAt;

    public AttemptUserResponse() {}

    public AttemptUserResponse(Long id, Long quizId, String quizTitle,
                               Long userId, String username,
                               Integer score, Integer totalQuestions,
                               LocalDateTime startedAt, LocalDateTime submittedAt) {
        this.id = id;
        this.quizId = quizId;
        this.quizTitle = quizTitle;
        this.userId = userId;
        this.username = username;
        this.score = score;
        this.totalQuestions = totalQuestions;
        this.startedAt = startedAt;
        this.submittedAt = submittedAt;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getQuizId() { return quizId; }
    public void setQuizId(Long quizId) { this.quizId = quizId; }

    public String getQuizTitle() { return quizTitle; }
    public void setQuizTitle(String quizTitle) { this.quizTitle = quizTitle; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public Integer getScore() { return score; }
    public void setScore(Integer score) { this.score = score; }

    public Integer getTotalQuestions() { return totalQuestions; }
    public void setTotalQuestions(Integer totalQuestions) { this.totalQuestions = totalQuestions; }

    public LocalDateTime getStartedAt() { return startedAt; }
    public void setStartedAt(LocalDateTime startedAt) { this.startedAt = startedAt; }

    public LocalDateTime getSubmittedAt() { return submittedAt; }
    public void setSubmittedAt(LocalDateTime submittedAt) { this.submittedAt = submittedAt; }
}
