package com.ecoquest.backend.dto;

import jakarta.validation.constraints.*;

public record RedeemRewardRequest(

        @NotNull
        @Positive
        Long rewardId,

        @NotBlank
        @Pattern(regexp =
                "^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$")
        String requestId

) {}