package com.demo.quizapp.repository;

import com.demo.quizapp.entity.QuizAttempt;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface QuizAttemptRepository extends JpaRepository<QuizAttempt, Long> {
    // latest first, desc order
    // all attempt of a userId
    List<QuizAttempt> findByUserIdOrderByStartedAtDesc(Long userId);
    // all attempt of a quizId
    List<QuizAttempt> findByQuizIdOrderByStartedAtDesc(Long quizId);
    // count attempt
    long countByQuizId(Long quizId);
}
