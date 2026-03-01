package com.demo.quizapp.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.time.LocalDateTime;
@Data
@AllArgsConstructor
public class AttemptResponse {

    private Long id;
    private Long quizId;
    private String quizTitle;
    private Integer score;
    private Integer totalQuestions;
    private LocalDateTime startedAt;
    private LocalDateTime submittedAt;

//    public AttemptResponse(Long id, Long quizId, String quizTitle, Integer score, Integer totalQuestions,
//                           LocalDateTime startedAt, LocalDateTime submittedAt) {
//        this.id = id;
//        this.quizId = quizId;
//        this.quizTitle = quizTitle;
//        this.score = score;
//        this.totalQuestions = totalQuestions;
//        this.startedAt = startedAt;
//        this.submittedAt = submittedAt;
//    }

//    public Long getId() { return id; }
//    public void setId(Long id) { this.id = id; }
//
//    public Long getQuizId() { return quizId; }
//    public void setQuizId(Long quizId) { this.quizId = quizId; }
//
//    public String getQuizTitle() { return quizTitle; }
//    public void setQuizTitle(String quizTitle) { this.quizTitle = quizTitle; }
//
//    public Integer getScore() { return score; }
//    public void setScore(Integer score) { this.score = score; }
//
//    public Integer getTotalQuestions() { return totalQuestions; }
//    public void setTotalQuestions(Integer totalQuestions) { this.totalQuestions = totalQuestions; }
//
//    public LocalDateTime getStartedAt() { return startedAt; }
//    public void setStartedAt(LocalDateTime startedAt) { this.startedAt = startedAt; }
//
//    public LocalDateTime getSubmittedAt() { return submittedAt; }
//    public void setSubmittedAt(LocalDateTime submittedAt) { this.submittedAt = submittedAt; }
}
