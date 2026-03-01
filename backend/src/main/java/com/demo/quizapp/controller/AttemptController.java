package com.demo.quizapp.controller;

import com.demo.quizapp.dto.AttemptResponse;
import com.demo.quizapp.dto.AttemptUserResponse;
import com.demo.quizapp.dto.AttemptCountResponse;
import com.demo.quizapp.dto.StartAttemptResponse;
import com.demo.quizapp.dto.SubmitAttemptRequest;
import com.demo.quizapp.service.AttemptService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/quizzes/{quizId}/attempts")
public class AttemptController {

    private final AttemptService attemptService;

    public AttemptController(AttemptService attemptService) {
        this.attemptService = attemptService;
    }

    // USER can start quiz
    @PreAuthorize("hasAnyRole('USER','QUIZ_CREATOR','ADMIN')")
    @PostMapping("/start")
    public ResponseEntity<StartAttemptResponse> start(@PathVariable Long quizId,
                                                      Authentication authentication) {
        String email = authentication.getName();
        return ResponseEntity.ok(attemptService.startAttempt(quizId, email));
    }

    // USER submits attempt
    @PreAuthorize("hasAnyRole('USER','QUIZ_CREATOR','ADMIN')")
    @PostMapping("/{attemptId}/submit")
    public ResponseEntity<AttemptResponse> submit(@PathVariable Long quizId,
                                                  @PathVariable Long attemptId,
                                                  @Valid @RequestBody SubmitAttemptRequest request,
                                                  Authentication authentication) {
        String email = authentication.getName();
        return ResponseEntity.ok(attemptService.submitAttempt(quizId, attemptId, email, request));
    }

    // Admin/creator can view attempts for quiz
    @PreAuthorize("hasAnyRole('QUIZ_CREATOR','ADMIN')")
    @GetMapping
    public ResponseEntity<List<AttemptUserResponse>> attemptsForQuiz(@PathVariable Long quizId) {
        return ResponseEntity.ok(attemptService.attemptsForQuizWithUser(quizId));
    }

    @PreAuthorize("hasAnyRole('QUIZ_CREATOR','ADMIN')")
    @GetMapping("/count")
    public ResponseEntity<AttemptCountResponse> count(@PathVariable Long quizId) {
        long c = attemptService.countAttemptsForQuiz(quizId);
        return ResponseEntity.ok(new AttemptCountResponse(quizId, c));
    }
}
