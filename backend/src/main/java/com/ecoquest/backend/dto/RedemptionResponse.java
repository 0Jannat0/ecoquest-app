package com.ecoquest.backend.dto;

import java.time.LocalDateTime;

public record RedemptionResponse(
        Long redemptionId,
        String rewardTitle,
        int pointsSpent,
        int remainingPoints,
        String qrToken,
        boolean used,
        LocalDateTime expiresAt
) {}