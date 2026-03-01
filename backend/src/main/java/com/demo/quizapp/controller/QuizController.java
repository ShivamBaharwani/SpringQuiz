package com.demo.quizapp.controller;

import com.demo.quizapp.dto.*;
import com.demo.quizapp.entity.Question;
import com.demo.quizapp.mapper.DtoMapper;
import com.demo.quizapp.security.CustomUserDetails;
import com.demo.quizapp.service.QuizService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import com.demo.quizapp.dto.QuizUpdateRequest;
import com.demo.quizapp.dto.QuizStatusRequest;
import org.springframework.security.core.Authentication;



import java.util.List;

@RestController
@RequestMapping("/quizzes")
public class QuizController {

    private final QuizService quizService;

    public QuizController(QuizService quizService) {
        this.quizService = quizService;
    }

    // only creator or admin can create quiz (PDF)
    @PreAuthorize("hasAnyRole('QUIZ_CREATOR','ADMIN')")
    @PostMapping
    public ResponseEntity<QuizSummaryResponse> createQuiz(@Valid @RequestBody CreateQuizRequest request,
                                           Authentication authentication) {

        String email = authentication.getName(); // we set email as username in UserDetails
        return ResponseEntity.ok(quizService.createQuizDto(request, email));
    }

    // all logged-in users can view quizzes
    @GetMapping
    public ResponseEntity<List<QuizSummaryResponse>> getAllQuizzes() {
        return ResponseEntity.ok(quizService.getAllQuizzesDto());
    }

    // only creator/admin can add questions
    @PreAuthorize("hasAnyRole('QUIZ_CREATOR','ADMIN')")
    @PostMapping("/{quizId}/questions")
    public ResponseEntity<QuestionManageResponse> addQuestion(@PathVariable Long quizId,
                                                              @Valid @RequestBody AddQuestionRequest request) {
        return ResponseEntity.ok(quizService.addQuestionDto(quizId, request));
    }

    // any logged in user can view quiz questions
    @GetMapping("/{quizId}/questions")
    public ResponseEntity<List<QuestionManageResponse>> getQuestions(@PathVariable Long quizId) {
        return ResponseEntity.ok(quizService.getQuestionsManageDto(quizId));
    }

    // public questions endpoint for quiz attempt flow
    @GetMapping("/{quizId}/questions/public")
    public ResponseEntity<List<PublicQuestionResponse>> getPublicQuestions(@PathVariable Long quizId) {
        return ResponseEntity.ok(quizService.getQuestionsPublicDto(quizId));
    }

    @PutMapping("/{quizId}")
    @PreAuthorize("hasAnyRole('ADMIN','QUIZ_CREATOR')")
    public ResponseEntity<QuizSummaryResponse> updateQuiz(@PathVariable Long quizId,
                                                          @Valid @RequestBody QuizUpdateRequest request,
                                                          Authentication auth) {
        return ResponseEntity.ok(DtoMapper.toQuizSummary(quizService.updateQuiz(quizId, request, auth)));
    }

    @PatchMapping("/{quizId}/status")
    @PreAuthorize("hasAnyRole('ADMIN','QUIZ_CREATOR')")
    public ResponseEntity<QuizSummaryResponse> updateQuizStatus(@PathVariable Long quizId,
                                                                @Valid @RequestBody QuizStatusRequest request,
                                                                Authentication auth) {
        String status = request.getStatus();
        if (!"ACTIVE".equalsIgnoreCase(status) && !"INACTIVE".equalsIgnoreCase(status)) {
            throw new IllegalArgumentException("Invalid status. Use ACTIVE or INACTIVE");
        }
        return ResponseEntity.ok(DtoMapper.toQuizSummary(
                quizService.updateQuizStatus(quizId, status.toUpperCase(), auth)
        ));
    }

    @DeleteMapping("/{quizId}")
    @PreAuthorize("hasAnyRole('ADMIN','QUIZ_CREATOR')")
    public ResponseEntity<?> deleteQuiz(@PathVariable Long quizId, Authentication auth) {
        quizService.deleteQuiz(quizId, auth);
        return ResponseEntity.ok().build();
    }
}
