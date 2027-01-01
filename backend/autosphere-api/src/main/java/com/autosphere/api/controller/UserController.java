package com.autosphere.api.controller;

import com.autosphere.api.dto.ProfileUpdateRequest;
import com.autosphere.api.dto.UserResponseDto;
import com.autosphere.api.entity.User;
import com.autosphere.api.security.TokenService;
import com.autosphere.api.service.UserService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/** Preserves GET/PATCH/PUT /users/{id}, same as src/services/userService.js expects. */
@RestController
@RequestMapping("/users")
public class UserController {

    private final UserService userService;
    private final TokenService tokenService;

    public UserController(UserService userService, TokenService tokenService) {
        this.userService = userService;
        this.tokenService = tokenService;
    }

    @GetMapping("/{id}")
    public ResponseEntity<UserResponseDto> getProfile(@PathVariable String id) {
        return ResponseEntity.ok(userService.getProfile(id));
    }

    @PatchMapping("/{id}")
    public ResponseEntity<UserResponseDto> updateProfile(
            @PathVariable String id,
            @RequestBody ProfileUpdateRequest request,
            HttpServletRequest httpRequest) {
        User authenticatedUser = tokenService.requireAuth(httpRequest.getHeader("Authorization"));
        return ResponseEntity.ok(userService.updateProfile(id, request, authenticatedUser));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Void> rejectFullReplace(@PathVariable String id, HttpServletRequest httpRequest) {
        User authenticatedUser = tokenService.requireAuth(httpRequest.getHeader("Authorization"));
        userService.rejectFullReplace(id, authenticatedUser);
        return ResponseEntity.noContent().build(); // unreachable - rejectFullReplace always throws
    }
}
