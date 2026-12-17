package com.ecoquest.backend.service;

import com.ecoquest.backend.dto.SubmissionResponse;
import com.ecoquest.backend.repository.TaskRepository;
import com.ecoquest.backend.repository.TaskCompletionRepository;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.net.URI;
import java.util.List;

@Service
public class TaskSubmissionService {

    private final JdbcTemplate jdbc;
    private final TaskRepository taskRepository;
    private final TaskCompletionRepository completionRepository;
    private final TaskService taskService;

    public TaskSubmissionService(
            JdbcTemplate jdbc,
            TaskRepository taskRepository,
            TaskCompletionRepository completionRepository,
            TaskService taskService) {

        this.jdbc = jdbc;
        this.taskRepository = taskRepository;
        this.completionRepository = completionRepository;
        this.taskService = taskService;
    }

    @Transactional
    public SubmissionResponse submit(
            Long userId, Long taskId, String evidenceUrl) {

        validateUrl(evidenceUrl);

        var task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Task not found"));

        if (!task.isActive()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Task is inactive");
        }

        if (completionRepository.existsByUserIdAndTaskId(
                userId, taskId)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Task already completed");
        }

        List<Long> ids = jdbc.queryForList("""
                INSERT INTO task_submissions
                (user_id, task_id, evidence_url, status)
                VALUES (?, ?, ?, 'PENDING')
                ON CONFLICT (user_id, task_id) DO NOTHING
                RETURNING id
                """, Long.class, userId, taskId, evidenceUrl);

        if (ids.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Task already submitted");
        }

        return new SubmissionResponse(
                ids.get(0), userId, taskId,
                evidenceUrl, "PENDING");
    }

    public List<SubmissionResponse> getPending() {

        return jdbc.query("""
                SELECT * FROM task_submissions
                WHERE status = 'PENDING'
                ORDER BY id
                """, (rs, rowNum) -> new SubmissionResponse(
                rs.getLong("id"),
                rs.getLong("user_id"),
                rs.getLong("task_id"),
                rs.getString("evidence_url"),
                rs.getString("status")
        ));
    }

    @Transactional
    public SubmissionResponse review(
            Long submissionId,
            Long moderatorId,
            boolean approved) {

        List<SubmissionResponse> submissions = jdbc.query("""
                SELECT * FROM task_submissions
                WHERE id = ?
                FOR UPDATE
                """, (rs, rowNum) -> new SubmissionResponse(
                rs.getLong("id"),
                rs.getLong("user_id"),
                rs.getLong("task_id"),
                rs.getString("evidence_url"),
                rs.getString("status")
        ), submissionId);

        if (submissions.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Submission not found");
        }

        SubmissionResponse submission = submissions.get(0);

        if (submission.userId().equals(moderatorId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Cannot review your own submission");
        }

        if (!submission.status().equals("PENDING")) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Submission already reviewed");
        }

        String status = approved ? "APPROVED" : "REJECTED";

        if (approved) {
            taskService.completeTask(
                    submission.userId(),
                    submission.taskId());
        }

        jdbc.update("""
                UPDATE task_submissions
                SET status = ?,
                    reviewed_by = ?,
                    reviewed_at = LOCALTIMESTAMP
                WHERE id = ?
                """, status, moderatorId, submissionId);

        return new SubmissionResponse(
                submission.id(),
                submission.userId(),
                submission.taskId(),
                submission.evidenceUrl(),
                status);
    }

    private void validateUrl(String url) {

        try {
            URI uri = URI.create(url);

            if ("https".equalsIgnoreCase(uri.getScheme())
                    && uri.getHost() != null
                    && uri.getUserInfo() == null) {
                return;
            }

        } catch (IllegalArgumentException ignored) {
        }

        throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Invalid HTTPS evidence URL");
    }
}