package com.ecoquest.backend.dto;

public record CompleteTaskResponse(
        String message,
        Long taskId,
        int pointsEarned,
        int totalPoints
) {}