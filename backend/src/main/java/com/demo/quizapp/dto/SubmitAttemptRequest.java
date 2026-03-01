package com.demo.quizapp.dto;

import jakarta.validation.constraints.NotNull;

import java.util.List;

public class SubmitAttemptRequest {

    @NotNull(message = "answers is required")
    private List<AnswerItem> answers;
    private Integer timeTakenSeconds;

    public List<AnswerItem> getAnswers() { return answers; }
    public void setAnswers(List<AnswerItem> answers) { this.answers = answers; }

    public Integer getTimeTakenSeconds() { return timeTakenSeconds; }
    public void setTimeTakenSeconds(Integer timeTakenSeconds) { this.timeTakenSeconds = timeTakenSeconds; }

    public static class AnswerItem {
        @NotNull(message = "questionId is required")
        private Long questionId;
        private String selectedOption; // A/B/C/D or null

        public Long getQuestionId() { return questionId; }
        public void setQuestionId(Long questionId) { this.questionId = questionId; }

        public String getSelectedOption() { return selectedOption; }
        public void setSelectedOption(String selectedOption) { this.selectedOption = selectedOption; }
    }
}
