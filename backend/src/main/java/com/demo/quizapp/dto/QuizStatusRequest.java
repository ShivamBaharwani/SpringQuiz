package com.demo.quizapp.dto;

import jakarta.validation.constraints.NotBlank;

public class QuizStatusRequest {
    @NotBlank(message = "status is required")
    private String status; // ACTIVE / INACTIVE

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
