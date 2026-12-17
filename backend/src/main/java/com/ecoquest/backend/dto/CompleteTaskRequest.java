package com.ecoquest.backend.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record CompleteTaskRequest(
        @NotNull @Positive Long userId
) {}