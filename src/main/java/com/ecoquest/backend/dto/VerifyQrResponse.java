package com.ecoquest.backend.dto;

import java.time.LocalDateTime;

public record VerifyQrResponse(
        String message,
        Long redemptionId,
        String rewardTitle,
        String partner,
        String status,
        LocalDateTime usedAt
) {}