package com.ecoquest.backend.repository;

import com.ecoquest.backend.entity.Task;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TaskRepository extends JpaRepository<Task, Long> {

    List<Task> findByActiveTrueOrderByIdAsc();

}