package com.ecoquest.backend.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(
        name = "task_completions",
        uniqueConstraints = @UniqueConstraint(
                columnNames = {"user_id", "task_id"}
        )
)
public class TaskCompletion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "task_id", nullable = false)
    private Task task;

    @Column(nullable = false)
    private int pointsEarned;

    @Column(nullable = false)
    private LocalDateTime completedAt;

    public TaskCompletion() {
    }

    public TaskCompletion(User user, Task task, int pointsEarned) {
        this.user = user;
        this.task = task;
        this.pointsEarned = pointsEarned;
        this.completedAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public User getUser() {
        return user;
    }

    public Task getTask() {
        return task;
    }

    public int getPointsEarned() {
        return pointsEarned;
    }

    public LocalDateTime getCompletedAt() {
        return completedAt;
    }
}