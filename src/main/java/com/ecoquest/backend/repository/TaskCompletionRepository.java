package com.ecoquest.backend.repository;

import com.ecoquest.backend.entity.TaskCompletion;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TaskCompletionRepository
        extends JpaRepository<TaskCompletion, Long> {

    boolean existsByUserIdAndTaskId(Long userId, Long taskId);

}