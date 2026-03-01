package com.demo.quizapp.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

public class QuizUpdateRequest {
    @NotBlank(message = "title is required")
    private String title;

    private String description;

    @Min(value = 1, message = "duration must be >= 1")
    private Integer duration; // minutes

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public Integer getDuration() { return duration; }
    public void setDuration(Integer duration) { this.duration = duration; }
}
