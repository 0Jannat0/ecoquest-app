package com.ecoquest.backend.repository;

import com.ecoquest.backend.entity.Reward;
import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface RewardRepository
        extends JpaRepository<Reward, Long> {

    List<Reward> findByActiveTrueAndStockGreaterThanOrderByIdAsc(
            int stock);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT r FROM Reward r WHERE r.id = :id")
    Optional<Reward> findByIdForUpdate(
            @Param("id") Long id);
}