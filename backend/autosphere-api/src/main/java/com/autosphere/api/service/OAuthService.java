package com.autosphere.api.service;

import com.autosphere.api.exception.ApiException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

import java.util.List;
import java.util.Map;

/**
 * Java port of the three "---- OAuth: ... ----" route handlers in the
 * original server.js. Each method performs the exact same two-step
 * (or one-step, for Google) exchange the Node server used to do, using the
 * standard, well-documented public endpoints of each provider.
 *
 * Google: rather than pulling in the google-api-client SDK, the ID token is
 * verified using Google's own https://oauth2.googleapis.com/tokeninfo
 * endpoint, which validates the token's signature/issuer/expiry itself and
 * simply returns 400 if it's invalid - we only need to additionally check
 * that "aud" matches our configured client id (equivalent to `audience:` in
 * the Node googleClient.verifyIdToken call).
 */
@Service
public class OAuthService {

    private final RestTemplate restTemplate;

    @Value("${app.oauth.google.client-id:}")
    private String googleClientId;

    @Value("${app.oauth.github.client-id:}")
    private String githubClientId;

    @Value("${app.oauth.github.client-secret:}")
    private String githubClientSecret;

    @Value("${app.oauth.facebook.client-id:}")
    private String facebookClientId;

    @Value("${app.oauth.facebook.client-secret:}")
    private String facebookClientSecret;

    public OAuthService(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }

    public OAuthProfile verifyGoogleIdToken(String idToken) {
        if (idToken == null || idToken.isBlank()) {
            throw ApiException.badRequest("Missing Google idToken.");
        }
        if (googleClientId == null || googleClientId.isBlank()) {
            throw ApiException.serverError("Server is missing app.oauth.google.client-id.");
        }

        String url = UriComponentsBuilder.fromHttpUrl("https://oauth2.googleapis.com/tokeninfo")
                .queryParam("id_token", idToken)
                .toUriString();

        Map<String, Object> payload;
        try {
            payload = restTemplate.getForObject(url, Map.class);
        } catch (RestClientException ex) {
            throw ApiException.unauthorized("Google sign-in failed. Please try again.");
        }
        if (payload == null) {
            throw ApiException.unauthorized("Google sign-in failed. Please try again.");
        }

        String aud = String.valueOf(payload.get("aud"));
        if (!googleClientId.equals(aud)) {
            throw ApiException.unauthorized("Google sign-in failed. Please try again.");
        }

        String sub = str(payload.get("sub"));
        String email = str(payload.get("email"));
        boolean emailVerified = "true".equalsIgnoreCase(str(payload.get("email_verified")));
        String name = str(payload.get("name"));
        String picture = str(payload.get("picture"));

        return new OAuthProfile("google", sub, email, emailVerified, name != null ? name : email, picture);
    }

    public OAuthProfile exchangeGithubCode(String code, String redirectUri) {
        if (code == null || code.isBlank()) {
            throw ApiException.badRequest("Missing GitHub authorization code.");
        }
        if (githubClientId.isBlank() || githubClientSecret.isBlank()) {
            throw ApiException.serverError("Server is missing GitHub OAuth credentials.");
        }

        HttpHeaders tokenHeaders = new HttpHeaders();
        tokenHeaders.setContentType(MediaType.APPLICATION_JSON);
        tokenHeaders.setAccept(List.of(MediaType.APPLICATION_JSON));
        Map<String, String> tokenBody = Map.of(
                "client_id", githubClientId,
                "client_secret", githubClientSecret,
                "code", code,
                "redirect_uri", redirectUri == null ? "" : redirectUri
        );

        Map<String, Object> tokenData;
        try {
            var response = restTemplate.postForEntity(
                    "https://github.com/login/oauth/access_token",
                    new HttpEntity<>(tokenBody, tokenHeaders),
                    Map.class
            );
            tokenData = response.getBody();
        } catch (RestClientException ex) {
            throw ApiException.unauthorized("GitHub authorization failed or was cancelled.");
        }

        String accessToken = tokenData == null ? null : str(tokenData.get("access_token"));
        if (accessToken == null || accessToken.isBlank()) {
            String description = tokenData == null ? null : str(tokenData.get("error_description"));
            throw ApiException.unauthorized(description != null ? description : "GitHub authorization failed or was cancelled.");
        }

        HttpHeaders authHeaders = new HttpHeaders();
        authHeaders.setBearerAuth(accessToken);
        Map<String, Object> profile;
        try {
            profile = restTemplate.exchange(
                    "https://api.github.com/user", HttpMethod.GET, new HttpEntity<>(authHeaders), Map.class
            ).getBody();
        } catch (RestClientException ex) {
            throw ApiException.unauthorized("GitHub sign-in failed. Please try again.");
        }
        if (profile == null) {
            throw ApiException.unauthorized("GitHub sign-in failed. Please try again.");
        }

        String email = str(profile.get("email"));
        boolean emailVerified = email != null && !email.isBlank();

        if (email == null || email.isBlank()) {
            List<Map<String, Object>> emails;
            try {
                emails = restTemplate.exchange(
                        "https://api.github.com/user/emails", HttpMethod.GET, new HttpEntity<>(authHeaders), List.class
                ).getBody();
            } catch (RestClientException ex) {
                throw ApiException.unauthorized("GitHub sign-in failed. Please try again.");
            }

            Map<String, Object> verifiedPrimary = null;
            if (emails != null) {
                for (Map<String, Object> e : emails) {
                    if (Boolean.TRUE.equals(e.get("primary")) && Boolean.TRUE.equals(e.get("verified"))) {
                        verifiedPrimary = e;
                        break;
                    }
                }
            }
            if (verifiedPrimary != null) {
                email = str(verifiedPrimary.get("email"));
                emailVerified = true;
            } else {
                email = profile.get("login") + "@users.noreply.github.com";
                emailVerified = false;
            }
        }

        String login = str(profile.get("login"));
        String name = str(profile.get("name"));
        String avatarUrl = str(profile.get("avatar_url"));
        Object idObj = profile.get("id");

        return new OAuthProfile("github", String.valueOf(idObj), email, emailVerified,
                name != null ? name : login, avatarUrl);
    }

    public OAuthProfile exchangeFacebookCode(String code, String redirectUri) {
        if (code == null || code.isBlank()) {
            throw ApiException.badRequest("Missing Facebook authorization code.");
        }
        if (facebookClientId.isBlank() || facebookClientSecret.isBlank()) {
            throw ApiException.serverError("Server is missing Facebook OAuth credentials.");
        }

        String tokenUrl = UriComponentsBuilder.fromHttpUrl("https://graph.facebook.com/v19.0/oauth/access_token")
                .queryParam("client_id", facebookClientId)
                .queryParam("client_secret", facebookClientSecret)
                .queryParam("code", code)
                .queryParam("redirect_uri", redirectUri == null ? "" : redirectUri)
                .toUriString();

        Map<String, Object> tokenData;
        try {
            tokenData = restTemplate.getForObject(tokenUrl, Map.class);
        } catch (RestClientException ex) {
            throw ApiException.unauthorized("Facebook authorization failed or was cancelled.");
        }

        String accessToken = tokenData == null ? null : str(tokenData.get("access_token"));
        if (accessToken == null || accessToken.isBlank()) {
            throw ApiException.unauthorized("Facebook authorization failed or was cancelled.");
        }

        String profileUrl = UriComponentsBuilder.fromHttpUrl("https://graph.facebook.com/me")
                .queryParam("fields", "id,name,email,picture.type(large)")
                .queryParam("access_token", accessToken)
                .toUriString();

        Map<String, Object> profile;
        try {
            profile = restTemplate.getForObject(profileUrl, Map.class);
        } catch (RestClientException ex) {
            throw ApiException.unauthorized("Facebook sign-in failed. Please try again.");
        }
        if (profile == null || profile.get("id") == null) {
            throw ApiException.unauthorized("Facebook did not return a profile for this token.");
        }

        String avatar = null;
        Object pictureObj = profile.get("picture");
        if (pictureObj instanceof Map<?, ?> picture) {
            Object dataObj = picture.get("data");
            if (dataObj instanceof Map<?, ?> data) {
                avatar = str(data.get("url"));
            }
        }

        return new OAuthProfile("facebook", str(profile.get("id")), str(profile.get("email")), true,
                str(profile.get("name")), avatar);
    }

    private String str(Object o) {
        return o == null ? null : String.valueOf(o);
    }
}
