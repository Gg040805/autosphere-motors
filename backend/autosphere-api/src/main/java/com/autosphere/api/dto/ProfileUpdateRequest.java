package com.autosphere.api.dto;

/**
 * Deliberately has ONLY phone and location fields - the Java equivalent of
 * stripReadonlyProfileFields() in the old server.js. Even if a client sends
 * extra fields (name, email, id, passwordHash...) in a PATCH /users/{id}
 * body, Jackson will only bind what's declared here, and anything else is
 * simply never read - name/email stay account-sourced and read-only.
 */
public class ProfileUpdateRequest {
    private String phone;
    private String location;

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }
}
