package com.ecoquest.backend.dto;

import jakarta.validation.constraints.*;

public record SubmitTaskRequest(
        @NotBlank
        @Size(max = 1000)
        String evidenceUrl
) {}