package com.ecoquest.backend.dto;

public record SubmissionResponse(
        Long id,
        Long userId,
        Long taskId,
        String evidenceUrl,
        String status
) {}