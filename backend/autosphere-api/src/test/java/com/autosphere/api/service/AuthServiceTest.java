package com.autosphere.api.service;

import com.autosphere.api.dto.LoginRequest;
import com.autosphere.api.dto.RegisterRequest;
import com.autosphere.api.entity.User;
import com.autosphere.api.exception.ApiException;
import com.autosphere.api.repository.UserRepository;
import com.autosphere.api.security.TokenService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private TokenService tokenService;

    @Mock
    private OAuthService oauthService;

    @InjectMocks
    private AuthService authService;

    @Test
    void register_duplicateEmail_throws409() {
        RegisterRequest request = new RegisterRequest();
        request.setName("Dennis");
        request.setEmail("dennis@example.com");
        request.setPassword("Password123");

        when(userRepository.existsByEmail("dennis@example.com")).thenReturn(true);

        ApiException ex = assertThrows(ApiException.class, () -> authService.register(request));
        assertEquals(org.springframework.http.HttpStatus.CONFLICT, ex.getStatus());
        verify(userRepository, never()).save(any());
    }

    @Test
    void register_newUser_hashesPasswordAndSaves() {
        RegisterRequest request = new RegisterRequest();
        request.setName("Dennis");
        request.setEmail("dennis@example.com");
        request.setPassword("Password123");

        when(userRepository.existsByEmail("dennis@example.com")).thenReturn(false);
        when(userRepository.save(any(User.class))).thenAnswer(inv -> inv.getArgument(0));

        var response = authService.register(request);

        assertEquals("dennis@example.com", response.getUser().getEmail());
        verify(userRepository).save(argThat(u ->
                u.getPasswordHash() != null && !u.getPasswordHash().equals("Password123")));
    }

    @Test
    void login_wrongPassword_throws401() {
        User user = new User();
        user.setId("u1");
        user.setEmail("dennis@example.com");
        user.setPasswordHash(new BCryptPasswordEncoder(10).encode("correct-password"));

        when(userRepository.findByEmail("dennis@example.com")).thenReturn(Optional.of(user));

        LoginRequest request = new LoginRequest();
        request.setEmail("dennis@example.com");
        request.setPassword("wrong-password");

        ApiException ex = assertThrows(ApiException.class, () -> authService.login(request));
        assertEquals(org.springframework.http.HttpStatus.UNAUTHORIZED, ex.getStatus());
    }

    @Test
    void login_oauthOnlyAccountHasNoPassword_rejectsPasswordLogin() {
        User user = new User();
        user.setId("u2");
        user.setEmail("oauth-only@example.com");
        user.setPasswordHash(null); // OAuth-only account

        when(userRepository.findByEmail("oauth-only@example.com")).thenReturn(Optional.of(user));

        LoginRequest request = new LoginRequest();
        request.setEmail("oauth-only@example.com");
        request.setPassword("anything");

        ApiException ex = assertThrows(ApiException.class, () -> authService.login(request));
        assertEquals(org.springframework.http.HttpStatus.UNAUTHORIZED, ex.getStatus());
    }

    @Test
    void login_correctPassword_issuesToken() {
        User user = new User();
        user.setId("u1");
        user.setEmail("dennis@example.com");
        user.setPasswordHash(new BCryptPasswordEncoder(10).encode("correct-password"));

        when(userRepository.findByEmail("dennis@example.com")).thenReturn(Optional.of(user));
        when(tokenService.issueToken(user)).thenReturn("fake-token");

        LoginRequest request = new LoginRequest();
        request.setEmail("dennis@example.com");
        request.setPassword("correct-password");

        var response = authService.login(request);

        assertEquals("fake-token", response.getToken());
        assertEquals("u1", response.getUser().getId());
    }
}
