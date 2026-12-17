package com.ecoquest.backend.dto;

import jakarta.validation.constraints.NotNull;

public record ReviewTaskRequest(
        @NotNull Boolean approved
) {}