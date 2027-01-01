package com.autosphere.api.service;

/** Normalized shape returned by every provider-specific OAuth exchange. */
public class OAuthProfile {
    private final String provider;
    private final String providerId;
    private final String email;
    private final boolean emailVerified;
    private final String name;
    private final String avatar;

    public OAuthProfile(String provider, String providerId, String email, boolean emailVerified, String name, String avatar) {
        this.provider = provider;
        this.providerId = providerId;
        this.email = email;
        this.emailVerified = emailVerified;
        this.name = name;
        this.avatar = avatar;
    }

    public String getProvider() { return provider; }
    public String getProviderId() { return providerId; }
    public String getEmail() { return email; }
    public boolean isEmailVerified() { return emailVerified; }
    public String getName() { return name; }
    public String getAvatar() { return avatar; }
}
