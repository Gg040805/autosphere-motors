package com.autosphere.api.controller;

import com.autosphere.api.dto.*;
import com.autosphere.api.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * Preserves the exact same paths the React frontend already calls
 * (see src/services/authService.js): /auth/register, /auth/login,
 * /auth/oauth/google, /auth/oauth/github, /auth/oauth/facebook.
 * No frontend code changes are required for these routes - only the
 * REACT_APP_API_URL base URL changes (json-server port 4000 -> Spring Boot
 * port 8080).
 */
@RestController
@RequestMapping("/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponseDto> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.register(request));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponseDto> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @PostMapping("/oauth/google")
    public ResponseEntity<AuthResponseDto> loginWithGoogle(@RequestBody GoogleOAuthRequest request) {
        return ResponseEntity.ok(authService.loginWithGoogle(request));
    }

    @PostMapping("/oauth/github")
    public ResponseEntity<AuthResponseDto> loginWithGithub(@RequestBody CodeExchangeOAuthRequest request) {
        return ResponseEntity.ok(authService.loginWithGithub(request));
    }

    @PostMapping("/oauth/facebook")
    public ResponseEntity<AuthResponseDto> loginWithFacebook(@RequestBody CodeExchangeOAuthRequest request) {
        return ResponseEntity.ok(authService.loginWithFacebook(request));
    }
}
