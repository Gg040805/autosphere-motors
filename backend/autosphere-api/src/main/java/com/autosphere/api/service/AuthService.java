package com.autosphere.api.service;

import com.autosphere.api.dto.*;
import com.autosphere.api.entity.User;
import com.autosphere.api.exception.ApiException;
import com.autosphere.api.repository.UserRepository;
import com.autosphere.api.security.TokenService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.Optional;
import java.util.UUID;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final TokenService tokenService;
    private final OAuthService oauthService;
    // Same algorithm/format (BCrypt, 10 rounds) as bcryptjs used in the old
    // server.js - existing password hashes migrated from db.json remain valid.
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder(10);

    public AuthService(UserRepository userRepository, TokenService tokenService, OAuthService oauthService) {
        this.userRepository = userRepository;
        this.tokenService = tokenService;
        this.oauthService = oauthService;
    }

    public AuthResponseDto register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw ApiException.conflict("An account with this email already exists.");
        }

        User user = new User();
        user.setId(newUserId());
        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setPhone(request.getPhone() != null ? request.getPhone() : "");
        user.setLocation(request.getLocation() != null ? request.getLocation() : "");
        user.setJoinedAt(today());

        User saved = userRepository.save(user);
        return new AuthResponseDto("Registration successful.", null, UserResponseDto.fromEntity(saved));
    }

    public AuthResponseDto login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail()).orElse(null);
        boolean matches = user != null && user.getPasswordHash() != null
                && passwordEncoder.matches(request.getPassword(), user.getPasswordHash());

        if (!matches) {
            throw ApiException.unauthorized("Invalid email or password.");
        }

        String token = tokenService.issueToken(user);
        return new AuthResponseDto("Login successful.", token, UserResponseDto.fromEntity(user));
    }

    public AuthResponseDto loginWithGoogle(GoogleOAuthRequest request) {
        OAuthProfile profile = oauthService.verifyGoogleIdToken(request.getIdToken());
        User user = findOrCreateOAuthUser(profile);
        String token = tokenService.issueToken(user);
        return new AuthResponseDto("Google login successful.", token, UserResponseDto.fromEntity(user));
    }

    public AuthResponseDto loginWithGithub(CodeExchangeOAuthRequest request) {
        OAuthProfile profile = oauthService.exchangeGithubCode(request.getCode(), request.getRedirectUri());
        User user = findOrCreateOAuthUser(profile);
        String token = tokenService.issueToken(user);
        return new AuthResponseDto("GitHub login successful.", token, UserResponseDto.fromEntity(user));
    }

    public AuthResponseDto loginWithFacebook(CodeExchangeOAuthRequest request) {
        OAuthProfile profile = oauthService.exchangeFacebookCode(request.getCode(), request.getRedirectUri());
        User user = findOrCreateOAuthUser(profile);
        String token = tokenService.issueToken(user);
        return new AuthResponseDto("Facebook login successful.", token, UserResponseDto.fromEntity(user));
    }

    /**
     * Direct port of findOrCreateOAuthUser() in server.js: look up by
     * (provider, providerId) first, then fall back to matching an existing
     * account by email - but ONLY when the provider has confirmed that
     * email belongs to this person (emailVerified), to prevent an
     * OAuth-account-takeover via an unverified email address. Otherwise
     * create a brand-new OAuth-only account (no passwordHash).
     */
    private User findOrCreateOAuthUser(OAuthProfile profile) {
        Optional<User> existing = userRepository.findByProviderAndProviderId(profile.getProvider(), profile.getProviderId());

        if (existing.isEmpty() && profile.getEmail() != null && !profile.getEmail().isBlank() && profile.isEmailVerified()) {
            existing = userRepository.findByEmail(profile.getEmail());
        }

        if (existing.isPresent()) {
            User user = existing.get();
            // Replace the placeholder once GitHub gives us a verified email.
            if (profile.isEmailVerified()
                    && user.getEmail().endsWith("@users.noreply.github.com")
                    && !userRepository.existsByEmail(profile.getEmail())) {
                user.setEmail(profile.getEmail());
            }
            user.setProvider(profile.getProvider());
            user.setProviderId(profile.getProviderId());
            if (profile.getAvatar() != null && !profile.getAvatar().isBlank()) {
                user.setAvatar(profile.getAvatar());
            }
            return userRepository.save(user);
        }

        if (profile.getEmail() == null || profile.getEmail().isBlank()) {
            throw ApiException.badRequest("Your account did not share an email address, so we cannot sign you up.");
        }
        if (userRepository.existsByEmail(profile.getEmail())) {
            throw ApiException.conflict("An account with this email already exists. Log in with your original method.");
        }

        User newUser = new User();
        newUser.setId(newUserId());
        newUser.setName(profile.getName() != null ? profile.getName() : profile.getEmail());
        newUser.setEmail(profile.getEmail());
        newUser.setProvider(profile.getProvider());
        newUser.setProviderId(profile.getProviderId());
        newUser.setAvatar(profile.getAvatar() != null ? profile.getAvatar() : "");
        newUser.setPhone("");
        newUser.setLocation("");
        newUser.setJoinedAt(today());
        // no passwordHash - this account can only sign in via OAuth
        return userRepository.save(newUser);
    }

    private String newUserId() {
        return "u" + System.currentTimeMillis() + "-" + UUID.randomUUID().toString().substring(0, 8);
    }

    private String today() {
        return LocalDate.now().format(DateTimeFormatter.ISO_LOCAL_DATE);
    }
}
