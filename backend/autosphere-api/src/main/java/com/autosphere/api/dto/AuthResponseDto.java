package com.autosphere.api.dto;

public class AuthResponseDto {
    private String message;
    private String token;
    private UserResponseDto user;

    public AuthResponseDto(String message, String token, UserResponseDto user) {
        this.message = message;
        this.token = token;
        this.user = user;
    }

    public String getMessage() { return message; }
    public String getToken() { return token; }
    public UserResponseDto getUser() { return user; }
}
