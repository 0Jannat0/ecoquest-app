package com.ecoquest.backend.dto;

public record RegisterResponse(
        Long userId,
        String username,
        String email,
        String district,
        String role,
        int points,
        String message
) {}