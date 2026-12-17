package com.ecoquest.backend.controller;

import com.ecoquest.backend.dto.ReviewTaskRequest;
import com.ecoquest.backend.dto.SubmissionResponse;
import com.ecoquest.backend.service.TaskSubmissionService;

import jakarta.validation.Valid;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/moderation")
public class ModerationController {

    private final TaskSubmissionService submissionService;

    public ModerationController(
            TaskSubmissionService submissionService) {

        this.submissionService = submissionService;
    }

    @GetMapping("/submissions")
    public List<SubmissionResponse> getPending() {
        return submissionService.getPending();
    }

    @PostMapping("/submissions/{id}/review")
    public SubmissionResponse review(
            @PathVariable Long id,
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody ReviewTaskRequest request) {

        return submissionService.review(
                id,
                Long.valueOf(jwt.getSubject()),
                request.approved());
    }
}