package com.ecoquest.backend.service;

import com.ecoquest.backend.entity.Task;
import com.ecoquest.backend.entity.User;
import com.ecoquest.backend.entity.TaskCompletion;
import com.ecoquest.backend.dto.CompleteTaskResponse;
import com.ecoquest.backend.repository.TaskRepository;
import com.ecoquest.backend.repository.UserRepository;
import com.ecoquest.backend.repository.TaskCompletionRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class TaskService {

    private final TaskRepository taskRepository;
    private final UserRepository userRepository;
    private final TaskCompletionRepository completionRepository;

    public TaskService(
            TaskRepository taskRepository,
            UserRepository userRepository,
            TaskCompletionRepository completionRepository) {

        this.taskRepository = taskRepository;
        this.userRepository = userRepository;
        this.completionRepository = completionRepository;
    }

    public List<Task> getAllActiveTasks() {
        return taskRepository.findByActiveTrueOrderByIdAsc();
    }

    @Transactional
    public CompleteTaskResponse completeTask(Long userId, Long taskId) {

        User user = userRepository.findByIdForUpdate(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"));

        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Task not found"));

        if (!task.isActive()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Task is inactive");
        }

        if (completionRepository.existsByUserIdAndTaskId(userId, taskId)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Task already completed");
        }

        int earnedPoints = task.getPoints();

        user.setPoints(user.getPoints() + earnedPoints);

        userRepository.save(user);

        TaskCompletion completion =
                new TaskCompletion(user, task, earnedPoints);

        completionRepository.save(completion);

        return new CompleteTaskResponse(
                "Task completed successfully",
                taskId,
                earnedPoints,
                user.getPoints()
        );
    }
}