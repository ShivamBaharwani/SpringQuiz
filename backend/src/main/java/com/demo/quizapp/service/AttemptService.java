package com.demo.quizapp.service;

import com.demo.quizapp.dto.AttemptResponse;
import com.demo.quizapp.dto.AttemptUserResponse;
import com.demo.quizapp.dto.StartAttemptResponse;
import com.demo.quizapp.dto.SubmitAttemptRequest;
import com.demo.quizapp.entity.AttemptAnswer;
import com.demo.quizapp.entity.Question;
import com.demo.quizapp.entity.Quiz;
import com.demo.quizapp.entity.QuizAttempt;
import com.demo.quizapp.entity.User;
import com.demo.quizapp.repository.AttemptAnswerRepository;
import com.demo.quizapp.repository.QuestionRepository;
import com.demo.quizapp.repository.QuizAttemptRepository;
import com.demo.quizapp.repository.QuizRepository;
import com.demo.quizapp.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;

@Service
public class AttemptService {

    private final QuizAttemptRepository attemptRepository;
    private final AttemptAnswerRepository answerRepository;
    private final QuizRepository quizRepository;
    private final QuestionRepository questionRepository;
    private final UserRepository userRepository;

    public AttemptService(QuizAttemptRepository attemptRepository,
                          AttemptAnswerRepository answerRepository,
                          QuizRepository quizRepository,
                          QuestionRepository questionRepository,
                          UserRepository userRepository) {
        this.attemptRepository = attemptRepository;
        this.answerRepository = answerRepository;
        this.quizRepository = quizRepository;
        this.questionRepository = questionRepository;
        this.userRepository = userRepository;
    }

    public StartAttemptResponse startAttempt(Long quizId, String userEmail) {
        Quiz quiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new RuntimeException("Quiz not found"));

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // basic: allow start only if ACTIVE
        if (quiz.getStatus() != null && !"ACTIVE".equalsIgnoreCase(quiz.getStatus())) {
            throw new RuntimeException("Quiz is not active");
        }

        int total = questionRepository.findByQuizId(quizId).size();
        if (total == 0) throw new RuntimeException("Quiz has no questions");

        QuizAttempt attempt = new QuizAttempt();
        attempt.setQuiz(quiz);
        attempt.setUser(user);
        attempt.setStatus(QuizAttempt.Status.IN_PROGRESS);
        attempt.setScore(0);
        attempt.setTotalQuestions(total);
        attempt.setStartedAt(LocalDateTime.now());

        QuizAttempt saved = attemptRepository.save(attempt);
        return new StartAttemptResponse(saved.getId(), quizId, total);
    }

    public AttemptResponse submitAttempt(Long quizId, Long attemptId, String userEmail, SubmitAttemptRequest request) {
        QuizAttempt attempt = attemptRepository.findById(attemptId)
                .orElseThrow(() -> new RuntimeException("Attempt not found"));

        if (!attempt.getQuiz().getId().equals(quizId)) {
            throw new RuntimeException("Attempt quiz mismatch");
        }

        // ownership check: only same user can submit
        if (!attempt.getUser().getEmail().equalsIgnoreCase(userEmail)) {
            throw new RuntimeException("Not allowed");
        }

        if (attempt.getStatus() == QuizAttempt.Status.SUBMITTED) {
            throw new RuntimeException("Attempt already submitted");
        }

        // Load questions for quiz into map
        List<Question> questions = questionRepository.findByQuizId(quizId);
        Map<Long, Question> qmap = new HashMap<>();
        for (Question q : questions) qmap.put(q.getId(), q);

        int total = questions.size();

        List<AttemptAnswer> toSave = new ArrayList<>();
        for (SubmitAttemptRequest.AnswerItem item : request.getAnswers()) {
            Question q = qmap.get(item.getQuestionId());
            if (q == null) continue; // ignore invalid question ids

            String selected = item.getSelectedOption();
            if (selected != null) selected = selected.trim().toUpperCase();

            boolean correct = selected != null && q.getCorrectOption() != null
                    && selected.equalsIgnoreCase(q.getCorrectOption());

            AttemptAnswer ans = new AttemptAnswer();
            ans.setAttempt(attempt);
            ans.setQuestion(q);
            ans.setSelectedOption(selected);
            ans.setIsCorrect(correct);
            toSave.add(ans);
        }

        // Deduplicate answers by questionId (defensive)
        Map<Long, AttemptAnswer> uniqueByQuestion = new HashMap<>();
        for (AttemptAnswer a : toSave) {
            uniqueByQuestion.put(a.getQuestion().getId(), a);
        }
        answerRepository.saveAll(uniqueByQuestion.values());

        // Recompute score based on unique answers only
        int score = 0;
        for (AttemptAnswer a : uniqueByQuestion.values()) {
            if (Boolean.TRUE.equals(a.getIsCorrect())) score++;
        }

        attempt.setScore(score);
        attempt.setTotalQuestions(total);
        attempt.setStatus(QuizAttempt.Status.SUBMITTED);
        attempt.setSubmittedAt(LocalDateTime.now());
        attempt.setTimeTakenSeconds(request.getTimeTakenSeconds());
        QuizAttempt saved = attemptRepository.save(attempt);

        Quiz quiz = saved.getQuiz();
        return new AttemptResponse(
                saved.getId(),
                quiz.getId(),
                quiz.getTitle(),
                saved.getScore(),
                saved.getTotalQuestions(),
                saved.getStartedAt(),
                saved.getSubmittedAt()
        );
    }

    public List<AttemptResponse> myAttempts(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        List<QuizAttempt> attempts = attemptRepository.findByUserIdOrderByStartedAtDesc(user.getId());
        List<AttemptResponse> out = new ArrayList<>();
        for (QuizAttempt a : attempts) {
            Quiz q = a.getQuiz();
            out.add(new AttemptResponse(a.getId(), q.getId(), q.getTitle(), a.getScore(), a.getTotalQuestions(), a.getStartedAt(), a.getSubmittedAt()));
        }
        return out;
    }

    
    public List<AttemptUserResponse> attemptsForQuizWithUser(Long quizId) {
        List<QuizAttempt> attempts = attemptRepository.findByQuizIdOrderByStartedAtDesc(quizId);
        List<AttemptUserResponse> out = new ArrayList<>();
        for (QuizAttempt a : attempts) {
            Quiz q = a.getQuiz();
            User u = a.getUser();
            out.add(new AttemptUserResponse(
                    a.getId(),
                    q.getId(),
                    q.getTitle(),
                    u != null ? u.getId() : null,
                    u != null ? u.getUsername() : null,
                    a.getScore(),
                    a.getTotalQuestions(),
                    a.getStartedAt(),
                    a.getSubmittedAt()
            ));
        }
        return out;
    }


public List<AttemptResponse> attemptsForQuiz(Long quizId) {
        List<QuizAttempt> attempts = attemptRepository.findByQuizIdOrderByStartedAtDesc(quizId);
        List<AttemptResponse> out = new ArrayList<>();
        for (QuizAttempt a : attempts) {
            Quiz q = a.getQuiz();
            out.add(new AttemptResponse(a.getId(), q.getId(), q.getTitle(), a.getScore(), a.getTotalQuestions(), a.getStartedAt(), a.getSubmittedAt()));
        }
        return out;
    }

    public long countAttemptsForQuiz(Long quizId) {
        return attemptRepository.countByQuizId(quizId);
    }
}
