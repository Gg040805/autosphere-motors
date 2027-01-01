package com.autosphere.api.security;

import com.autosphere.api.entity.User;
import com.autosphere.api.exception.ApiException;
import com.autosphere.api.repository.UserRepository;
import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.Base64;
import java.util.Optional;

/**
 * Direct Java port of the HMAC-signed session token scheme in the original
 * server.js (issueMockToken / verifyToken / signPayload). Token shape:
 *
 *   base64("<userId>:<issuedAtEpochMillis>:<hexHmacSignature>")
 *
 * Kept identical on purpose: the React frontend treats the token as an
 * opaque string (see services/api.js and authService.js) and never parses
 * it, so this scheme is a drop-in replacement requiring zero frontend
 * changes, while still being tamper-proof (HMAC-SHA256 over userId+issuedAt,
 * verified with a constant-time comparison).
 */
@Component
public class TokenService {

    private static final Logger log = LoggerFactory.getLogger(TokenService.class);
    private static final long TOKEN_TTL_MS = 7L * 24 * 60 * 60 * 1000; // 7 days

    @Value("${app.token-secret:dev-only-insecure-default-do-not-use-in-production}")
    private String tokenSecret;

    private final UserRepository userRepository;

    public TokenService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @PostConstruct
    void warnIfUsingDefaultSecret() {
        if (tokenSecret == null || tokenSecret.isBlank()
                || "dev-only-insecure-default-do-not-use-in-production".equals(tokenSecret)
                || "replace-with-a-long-random-string".equals(tokenSecret)) {
            // A secret that is public in the source code would let anyone forge a login.
            byte[] random = new byte[32];
            new SecureRandom().nextBytes(random);
            tokenSecret = Base64.getEncoder().encodeToString(random);
            log.warn("APP_TOKEN_SECRET is not set - using a random secret. "
                    + "Users will be logged out whenever the server restarts.");
        }
    }

    public String issueToken(User user) {
        String payload = user.getId() + ":" + System.currentTimeMillis();
        String signature = sign(payload);
        String raw = payload + ":" + signature;
        return Base64.getEncoder().encodeToString(raw.getBytes(StandardCharsets.UTF_8));
    }

    /**
     * Decodes and validates an "Authorization: Bearer <token>" header,
     * returning the matching User, or empty if missing/malformed/expired/
     * tampered/unknown-user - exactly the cases the old verifyToken()
     * returned null for.
     */
    public Optional<User> verifyToken(String authorizationHeader) {
        if (authorizationHeader == null || !authorizationHeader.startsWith("Bearer ")) {
            return Optional.empty();
        }
        String token = authorizationHeader.substring("Bearer ".length());

        String decoded;
        try {
            decoded = new String(Base64.getDecoder().decode(token), StandardCharsets.UTF_8);
        } catch (IllegalArgumentException ex) {
            return Optional.empty();
        }

        String[] parts = decoded.split(":");
        if (parts.length != 3) {
            return Optional.empty();
        }
        String userId = parts[0];
        String issuedAtRaw = parts[1];
        String signature = parts[2];
        if (userId.isEmpty() || issuedAtRaw.isEmpty() || signature.isEmpty()) {
            return Optional.empty();
        }

        long issuedAt;
        try {
            issuedAt = Long.parseLong(issuedAtRaw);
        } catch (NumberFormatException ex) {
            return Optional.empty();
        }

        String expected = sign(userId + ":" + issuedAtRaw);
        if (!constantTimeEquals(expected, signature)) {
            return Optional.empty();
        }

        if (System.currentTimeMillis() - issuedAt > TOKEN_TTL_MS) {
            return Optional.empty();
        }

        return userRepository.findById(userId);
    }

    /** Throws 401 (matching requireAuth in server.js) if the header doesn't resolve to a user. */
    public User requireAuth(String authorizationHeader) {
        return verifyToken(authorizationHeader)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Missing or invalid authentication token."));
    }

    private String sign(String payload) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(tokenSecret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            byte[] raw = mac.doFinal(payload.getBytes(StandardCharsets.UTF_8));
            StringBuilder hex = new StringBuilder(raw.length * 2);
            for (byte b : raw) {
                hex.append(String.format("%02x", b));
            }
            return hex.toString();
        } catch (Exception e) {
            throw new IllegalStateException("Unable to sign token payload", e);
        }
    }

    private boolean constantTimeEquals(String a, String b) {
        return MessageDigest.isEqual(
                a.getBytes(StandardCharsets.UTF_8),
                b.getBytes(StandardCharsets.UTF_8)
        );
    }
}
