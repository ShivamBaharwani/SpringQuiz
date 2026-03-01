package com.demo.quizapp.controller;

import com.demo.quizapp.dto.AttemptResponse;
import com.demo.quizapp.service.AttemptService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/attempts")
public class MyAttemptController {

    private final AttemptService attemptService;

    public MyAttemptController(AttemptService attemptService) {
        this.attemptService = attemptService;
    }

    @PreAuthorize("hasAnyRole('USER','QUIZ_CREATOR','ADMIN')")
    @GetMapping("/me")
    public ResponseEntity<List<AttemptResponse>> myAttempts(Authentication authentication) {
        String email = authentication.getName();
        return ResponseEntity.ok(attemptService.myAttempts(email));
    }
}
