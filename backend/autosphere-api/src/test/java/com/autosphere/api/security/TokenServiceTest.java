package com.autosphere.api.security;

import com.autosphere.api.entity.User;
import com.autosphere.api.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Base64;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class TokenServiceTest {

    @Mock
    private UserRepository userRepository;

    private TokenService tokenService;
    private User user;

    @BeforeEach
    void setUp() {
        tokenService = new TokenService(userRepository);
        ReflectionTestUtils.setField(tokenService, "tokenSecret", "test-secret-for-unit-tests-only");

        user = new User();
        user.setId("u1");
        user.setName("Dennis Lim");
    }

    @Test
    void issueAndVerify_roundTrips() {
        when(userRepository.findById("u1")).thenReturn(Optional.of(user));

        String token = tokenService.issueToken(user);
        Optional<User> resolved = tokenService.verifyToken("Bearer " + token);

        assertTrue(resolved.isPresent());
        assertEquals("u1", resolved.get().getId());
    }

    @Test
    void verify_missingHeader_returnsEmpty() {
        assertTrue(tokenService.verifyToken(null).isEmpty());
        assertTrue(tokenService.verifyToken("not-a-bearer-token").isEmpty());
    }

    @Test
    void verify_tamperedSignature_returnsEmpty() {
        String token = tokenService.issueToken(user);
        String decoded = new String(Base64.getDecoder().decode(token));
        String[] parts = decoded.split(":");
        String tampered = Base64.getEncoder().encodeToString(
                (parts[0] + ":" + parts[1] + ":deadbeef").getBytes());

        assertTrue(tokenService.verifyToken("Bearer " + tampered).isEmpty());
    }

    @Test
    void verify_unknownUser_returnsEmpty() {
        when(userRepository.findById("u1")).thenReturn(Optional.empty());

        String token = tokenService.issueToken(user);
        assertTrue(tokenService.verifyToken("Bearer " + token).isEmpty());
    }
}
