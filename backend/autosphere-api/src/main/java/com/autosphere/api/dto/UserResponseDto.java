package com.autosphere.api.dto;

import com.autosphere.api.entity.User;

/**
 * Equivalent of omitSensitiveFields()/router.render() in the old server.js:
 * every response that includes a user MUST go through this DTO so that
 * passwordHash, provider and providerId never reach the browser or
 * localStorage. avatar is kept (it isn't sensitive and the UI displays it).
 */
public class UserResponseDto {
    private String id;
    private String name;
    private String email;
    private String phone;
    private String location;
    private String joinedAt;
    private String avatar;

    public static UserResponseDto fromEntity(User user) {
        UserResponseDto dto = new UserResponseDto();
        dto.id = user.getId();
        dto.name = user.getName();
        dto.email = user.getEmail();
        dto.phone = user.getPhone();
        dto.location = user.getLocation();
        dto.joinedAt = user.getJoinedAt();
        dto.avatar = user.getAvatar();
        return dto;
    }

    public String getId() { return id; }
    public String getName() { return name; }
    public String getEmail() { return email; }
    public String getPhone() { return phone; }
    public String getLocation() { return location; }
    public String getJoinedAt() { return joinedAt; }
    public String getAvatar() { return avatar; }
}
