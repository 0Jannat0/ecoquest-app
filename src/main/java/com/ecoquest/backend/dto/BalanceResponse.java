package com.ecoquest.backend.dto;

public record BalanceResponse(
        Long userId,
        int points
) {}