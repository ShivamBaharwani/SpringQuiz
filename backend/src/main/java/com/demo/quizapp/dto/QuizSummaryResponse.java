package com.demo.quizapp.dto;


public class QuizSummaryResponse {

    private Long id;
    private String title;
    private String description;
    private Integer duration;
    private String status;
    private UserSummaryResponse createdBy;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public Integer getDuration() { return duration; }
    public void setDuration(Integer duration) { this.duration = duration; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public UserSummaryResponse getCreatedBy() { return createdBy; }
    public void setCreatedBy(UserSummaryResponse createdBy) { this.createdBy = createdBy; }
}
