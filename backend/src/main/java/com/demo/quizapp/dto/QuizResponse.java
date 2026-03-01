package com.demo.quizapp.dto;

import lombok.Data;

@Data
public class QuizResponse {
    private Long id;
    private String title;
    private String description;
    private Integer duration;
    private String status;
    private String createdByEmail;

    public QuizResponse(Long id, String title, String description,
                        Integer duration, String status, String createdByEmail) {
        this.id = id;
        this.title = title;
        this.description = description;
        this.duration = duration;
        this.status = status;
        this.createdByEmail = createdByEmail;
    }

//    public Long getId() { return id; }
//    public String getTitle() { return title; }
//    public String getDescription() { return description; }
//    public Integer getDuration() { return duration; }
//    public String getStatus() { return status; }
//    public String getCreatedByEmail() { return createdByEmail; }
}
