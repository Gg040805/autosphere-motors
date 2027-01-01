package com.autosphere.api.service;

import com.autosphere.api.dto.ProfileUpdateRequest;
import com.autosphere.api.dto.UserResponseDto;
import com.autosphere.api.entity.User;
import com.autosphere.api.exception.ApiException;
import com.autosphere.api.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

@Service
public class UserService {

    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public UserResponseDto getProfile(String id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Resource not found."));
        return UserResponseDto.fromEntity(user);
    }

    /**
     * Equivalent of requireOwnership("users", "id") + stripReadonlyProfileFields
     * in server.js: only the authenticated user may edit their own profile,
     * and only phone/location are ever written - name and email (sourced
     * from the account/OAuth provider) can never be changed through this
     * endpoint, regardless of what the request body contains.
     */
    public UserResponseDto updateProfile(String id, ProfileUpdateRequest request, User authenticatedUser) {
        if (!authenticatedUser.getId().equals(id)) {
            throw ApiException.forbidden("You do not have permission to modify this resource.");
        }
        User user = userRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Resource not found."));

        if (request.getPhone() != null) {
            user.setPhone(request.getPhone());
        }
        if (request.getLocation() != null) {
            user.setLocation(request.getLocation());
        }
        User saved = userRepository.save(user);
        return UserResponseDto.fromEntity(saved);
    }

    /** PUT /users/{id} is rejected outright, same as server.js - see class comment there. */
    public void rejectFullReplace(String id, User authenticatedUser) {
        if (!authenticatedUser.getId().equals(id)) {
            throw ApiException.forbidden("You do not have permission to modify this resource.");
        }
        if (!userRepository.existsById(id)) {
            throw ApiException.notFound("Resource not found.");
        }
        throw new ApiException(HttpStatus.METHOD_NOT_ALLOWED, "PUT is not supported for profile updates. Use PATCH instead.");
    }
}
