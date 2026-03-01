package com.demo.quizapp.mapper;

import com.demo.quizapp.dto.*;
import com.demo.quizapp.entity.Question;
import com.demo.quizapp.entity.Quiz;
import com.demo.quizapp.entity.User;


public final class DtoMapper {
    private DtoMapper() {}

    public static UserSummaryResponse toUserSummary(User u) {
        if (u == null) return null;
        String role = u.getRole() != null ? u.getRole().getRoleName() : null;
        return new UserSummaryResponse(u.getId(), u.getUsername(), u.getEmail(), role);
    }

    public static QuizSummaryResponse toQuizSummary(Quiz q) {
        if (q == null) return null;
        QuizSummaryResponse dto = new QuizSummaryResponse();
        dto.setId(q.getId());
        dto.setTitle(q.getTitle());
        dto.setDescription(q.getDescription());
        dto.setDuration(q.getDuration());
        dto.setStatus(q.getStatus());
        dto.setCreatedBy(toUserSummary(q.getCreatedBy()));
        return dto;
    }

    public static PublicQuestionResponse toPublicQuestion(Question q) {
        if (q == null) return null;
        PublicQuestionResponse dto = new PublicQuestionResponse();
        dto.setId(q.getId());
        dto.setQuestionText(q.getQuestionText());
        dto.setOptionA(q.getOptionA());
        dto.setOptionB(q.getOptionB());
        dto.setOptionC(q.getOptionC());
        dto.setOptionD(q.getOptionD());
        return dto;
    }

    public static QuestionManageResponse toQuestionManage(Question q) {
        if (q == null) return null;
        QuestionManageResponse dto = new QuestionManageResponse();
        dto.setId(q.getId());
        dto.setQuestionText(q.getQuestionText());
        dto.setOptionA(q.getOptionA());
        dto.setOptionB(q.getOptionB());
        dto.setOptionC(q.getOptionC());
        dto.setOptionD(q.getOptionD());
        dto.setCorrectOption(q.getCorrectOption());
        return dto;
    }
}
