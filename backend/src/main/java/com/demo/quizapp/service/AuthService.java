package com.demo.quizapp.service;

import com.demo.quizapp.dto.RegisterRequest;
import com.demo.quizapp.entity.Role;
import com.demo.quizapp.entity.User;
import com.demo.quizapp.repository.RoleRepository;
import com.demo.quizapp.repository.UserRepository;
import com.demo.quizapp.security.JwtService;
import lombok.AllArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import com.demo.quizapp.dto.LoginRequest;
import com.demo.quizapp.dto.LoginResponse;


@AllArgsConstructor
@Service
public class AuthService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
//    public AuthService(UserRepository userRepository,
//                       RoleRepository roleRepository,
//                       PasswordEncoder passwordEncoder,
//                       JwtService jwtService) {
//        this.userRepository = userRepository;
//        this.roleRepository = roleRepository;
//        this.passwordEncoder = passwordEncoder;
//        this.jwtService = jwtService;
//    }

    public void register(RegisterRequest request) {

        // 1 check email exists
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already registered");
        }

        // 2 check role exists
        String roleName = request.getRole().trim().toUpperCase();
        Role role = roleRepository.findByRoleName(roleName)
                .orElseThrow(() -> new RuntimeException("Invalid role: " + roleName));

        // 3 create user
        User user = new User();
        user.setUsername(request.getUsername());
        user.setEmail(request.getEmail());

        // BCrypt hashing
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(role);

        // 4 save
        userRepository.save(user);
    }
    public LoginResponse login(LoginRequest request) {

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Invalid email or password"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid email or password");
        }

        String token = jwtService.generateToken(user.getEmail(), user.getRole().getRoleName());

        return new LoginResponse(token, user.getRole().getRoleName());
    }
}
