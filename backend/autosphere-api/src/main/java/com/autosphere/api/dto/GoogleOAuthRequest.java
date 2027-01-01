package com.autosphere.api.dto;

/** Matches { idToken } sent by authService.loginWithGoogle(). */
public class GoogleOAuthRequest {
    private String idToken;

    public String getIdToken() { return idToken; }
    public void setIdToken(String idToken) { this.idToken = idToken; }
}
