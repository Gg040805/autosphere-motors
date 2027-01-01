package com.autosphere.api.entity;

import jakarta.persistence.*;

/**
 * Maps to the "users" array in the original db.json.
 *
 * The id stays a String (e.g. "u1", "u1789198600326") rather than an
 * auto-increment Long so that the existing ids from db.json can be migrated
 * as-is without having to renumber every car's sellerId reference.
 *
 * passwordHash is null for accounts that were only ever created via OAuth
 * (provider/providerId set instead) - exactly like the original db.json.
 */
@Entity
@Table(name = "users")
public class User {

    @Id
    @Column(length = 64)
    private String id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private String email;

    // Nullable: OAuth-only accounts have no password.
    @Column(name = "password_hash")
    private String passwordHash;

    private String phone;

    private String location;

    // Stored as a plain ISO date string ("2025-11-02") to match db.json exactly.
    @Column(name = "joined_at")
    private String joinedAt;

    // OAuth linkage fields - null for password-based accounts.
    private String provider;

    @Column(name = "provider_id")
    private String providerId;

    @Column(length = 1024)
    private String avatar;

    public User() {
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPasswordHash() { return passwordHash; }
    public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }

    public String getJoinedAt() { return joinedAt; }
    public void setJoinedAt(String joinedAt) { this.joinedAt = joinedAt; }

    public String getProvider() { return provider; }
    public void setProvider(String provider) { this.provider = provider; }

    public String getProviderId() { return providerId; }
    public void setProviderId(String providerId) { this.providerId = providerId; }

    public String getAvatar() { return avatar; }
    public void setAvatar(String avatar) { this.avatar = avatar; }
}
