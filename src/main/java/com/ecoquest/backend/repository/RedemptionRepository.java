package com.ecoquest.backend.repository;

import com.ecoquest.backend.entity.Redemption;
import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface RedemptionRepository
        extends JpaRepository<Redemption, Long> {

    boolean existsByQrToken(String qrToken);

    Optional<Redemption> findByUserIdAndRequestId(
            Long userId, String requestId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT r FROM Redemption r WHERE r.qrToken = :token")
    Optional<Redemption> findByQrTokenForUpdate(
            @Param("token") String token);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT r FROM Redemption r WHERE r.id = :id")
    Optional<Redemption> findByIdForUpdate(
            @Param("id") Long id);

    @Query("""
        SELECT r.id FROM Redemption r
        WHERE r.expiresAt <= :now
        AND (
            r.status = com.ecoquest.backend.entity.RedemptionStatus.PENDING
            OR
            r.status = com.ecoquest.backend.entity.RedemptionStatus.EXPIRED
        )
        ORDER BY r.id
        """)
    List<Long> findExpiredRedemptionIds(
            @Param("now") LocalDateTime now);
}