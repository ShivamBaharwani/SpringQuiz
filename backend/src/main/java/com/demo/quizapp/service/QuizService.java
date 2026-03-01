package com.demo.quizapp.service;

import com.demo.quizapp.dto.AddQuestionRequest;
import com.demo.quizapp.dto.CreateQuizRequest;
import com.demo.quizapp.dto.PublicQuestionResponse;
import com.demo.quizapp.dto.QuestionManageResponse;
import com.demo.quizapp.dto.QuizSummaryResponse;
import com.demo.quizapp.dto.QuizUpdateRequest;
import com.demo.quizapp.entity.Question;
import com.demo.quizapp.entity.Quiz;
import com.demo.quizapp.entity.User;
import com.demo.quizapp.mapper.DtoMapper;
import com.demo.quizapp.repository.QuestionRepository;
import com.demo.quizapp.repository.QuizRepository;
import com.demo.quizapp.repository.UserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import com.demo.quizapp.exception.ForbiddenException;

import java.util.List;

@Service
public class QuizService {

    private final QuizRepository quizRepository;
    private final QuestionRepository questionRepository;
    private final UserRepository userRepository;

    public QuizService(QuizRepository quizRepository,
                       QuestionRepository questionRepository,
                       UserRepository userRepository) {
        this.quizRepository = quizRepository;
        this.questionRepository = questionRepository;
        this.userRepository = userRepository;
    }

    public Quiz createQuiz(CreateQuizRequest request, String creatorEmail) {
        User creator = userRepository.findByEmail(creatorEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Quiz quiz = new Quiz();
        quiz.setTitle(request.getTitle());
        quiz.setDescription(request.getDescription());
        quiz.setDuration(request.getDuration());
        quiz.setStatus("ACTIVE");

        quiz.setCreatedBy(creator);

        return quizRepository.save(quiz);
    }

    // DTO variants for safe API responses
    public QuizSummaryResponse createQuizDto(CreateQuizRequest request, String creatorEmail) {
        return DtoMapper.toQuizSummary(createQuiz(request, creatorEmail));
    }

    public List<Quiz> getAllQuizzes() {
        return quizRepository.findAll();
    }

    public List<QuizSummaryResponse> getAllQuizzesDto() {
        return getAllQuizzes().stream().map(DtoMapper::toQuizSummary).toList();
    }

    public Question addQuestion(Long quizId, AddQuestionRequest request) {
        Quiz quiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new RuntimeException("Quiz not found"));

        String c = request.getCorrectOption().trim().toUpperCase();
        if (!(c.equals("A") || c.equals("B") || c.equals("C") || c.equals("D"))) {
            throw new RuntimeException("correctOption must be A/B/C/D");
        }

        Question question = new Question();
        question.setQuiz(quiz);
        question.setQuestionText(request.getQuestionText());
        question.setOptionA(request.getOptionA());
        question.setOptionB(request.getOptionB());
        question.setOptionC(request.getOptionC());
        question.setOptionD(request.getOptionD());
        question.setCorrectOption(c);

        return questionRepository.save(question);
    }

    public QuestionManageResponse addQuestionDto(Long quizId, AddQuestionRequest request) {
        return DtoMapper.toQuestionManage(addQuestion(quizId, request));
    }

    public List<Question> getQuestions(Long quizId) {
        return questionRepository.findByQuizId(quizId);
    }

    public List<QuestionManageResponse> getQuestionsManageDto(Long quizId) {
        return getQuestions(quizId).stream().map(DtoMapper::toQuestionManage).toList();
    }

    public List<PublicQuestionResponse> getQuestionsPublicDto(Long quizId) {
        return getQuestions(quizId).stream().map(DtoMapper::toPublicQuestion).toList();
    }


    public Quiz updateQuiz(Long quizId, QuizUpdateRequest request, Authentication auth) {
        Quiz quiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new RuntimeException("Quiz not found"));

        enforceQuizOwnershipOrAdmin(quiz, auth);

        quiz.setTitle(request.getTitle());
        quiz.setDescription(request.getDescription());
        quiz.setDuration(request.getDuration());

        return quizRepository.save(quiz);
    }

    public Quiz updateQuizStatus(Long quizId, String status, Authentication auth) {
        Quiz quiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new RuntimeException("Quiz not found"));

        enforceQuizOwnershipOrAdmin(quiz, auth);

        quiz.setStatus(status);
        return quizRepository.save(quiz);
    }

    public void deleteQuiz(Long quizId, Authentication auth) {
        Quiz quiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new RuntimeException("Quiz not found"));

        enforceQuizOwnershipOrAdmin(quiz, auth);

        // delete questions first to avoid FK violation
        questionRepository.deleteAll(questionRepository.findByQuizId(quizId));
        quizRepository.delete(quiz);
    }

    private void enforceQuizOwnershipOrAdmin(Quiz quiz, Authentication auth) {
        if (auth == null) return;

        boolean isAdmin = auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));

        if (isAdmin) return;

        String me = auth.getName() == null ? "" : auth.getName().toLowerCase();
        String owner = (quiz.getCreatedBy() != null && quiz.getCreatedBy().getEmail() != null)
                ? quiz.getCreatedBy().getEmail().toLowerCase()
                : "";

        if (!me.equals(owner)) {
            throw new ForbiddenException("Not allowed for this quiz");
        }
    }
}
