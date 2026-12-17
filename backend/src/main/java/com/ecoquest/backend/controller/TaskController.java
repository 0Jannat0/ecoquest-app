package com.ecoquest.backend.controller;

import com.ecoquest.backend.entity.Task;
import com.ecoquest.backend.service.TaskService;
import com.ecoquest.backend.service.TaskSubmissionService;
import com.ecoquest.backend.dto.SubmitTaskRequest;
import com.ecoquest.backend.dto.SubmissionResponse;

import jakarta.validation.Valid;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;

import java.util.List;

@RestController
@RequestMapping("/api/tasks")
public class TaskController {

    private final TaskService taskService;
    private final TaskSubmissionService submissionService;

    public TaskController(
            TaskService taskService,
            TaskSubmissionService submissionService) {

        this.taskService = taskService;
        this.submissionService = submissionService;
    }

    @GetMapping
    public List<Task> getAllTasks() {
        return taskService.getAllActiveTasks();
    }

    @PostMapping("/{taskId}/complete")
    @ResponseStatus(HttpStatus.CREATED)
    public SubmissionResponse completeTask(
            @PathVariable Long taskId,
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody SubmitTaskRequest request) {

        return submissionService.submit(
                Long.valueOf(jwt.getSubject()),
                taskId,
                request.evidenceUrl());
    }
}