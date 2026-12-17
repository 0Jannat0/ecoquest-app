package com.ecoquest.backend.service;

import com.ecoquest.backend.entity.Redemption;
import com.ecoquest.backend.entity.RedemptionStatus;
import com.ecoquest.backend.entity.User;
import com.ecoquest.backend.entity.Reward;

import com.ecoquest.backend.repository.RedemptionRepository;
import com.ecoquest.backend.repository.UserRepository;
import com.ecoquest.backend.repository.RewardRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
public class RefundService {

    private final RedemptionRepository redemptionRepository;
    private final UserRepository userRepository;
    private final RewardRepository rewardRepository;

    public RefundService(
            RedemptionRepository redemptionRepository,
            UserRepository userRepository,
            RewardRepository rewardRepository) {

        this.redemptionRepository = redemptionRepository;
        this.userRepository = userRepository;
        this.rewardRepository = rewardRepository;
    }

    @Transactional
    public boolean refundExpiredRedemption(Long redemptionId) {

        Redemption redemption = redemptionRepository
                .findByIdForUpdate(redemptionId)
                .orElse(null);

        if (redemption == null) {
            return false;
        }

        // Prevent refunds of used or already refunded rewards
        if (redemption.getStatus() != RedemptionStatus.PENDING
                && redemption.getStatus() != RedemptionStatus.EXPIRED) {
            return false;
        }

        // Prevent premature refunds
        if (!redemption.isExpired()) {
            return false;
        }

        // Validate original purchase price
        if (redemption.getPointsSpent() <= 0) {
            throw new IllegalStateException(
                    "Invalid redemption points");
        }

        // Lock user
        User user = userRepository
                .findByIdForUpdate(redemption.getUser().getId())
                .orElseThrow();

        // Lock reward
        Reward reward = rewardRepository
                .findByIdForUpdate(redemption.getReward().getId())
                .orElseThrow();

        // Return points
        user.setPoints(Math.addExact(
                user.getPoints(),
                redemption.getPointsSpent()));

        // Restore reward stock
        reward.setStock(Math.addExact(
                reward.getStock(), 1));

        // Update redemption status
        redemption.setStatus(RedemptionStatus.REFUNDED);
        redemption.setRefundedAt(LocalDateTime.now());

        userRepository.save(user);
        rewardRepository.save(reward);
        redemptionRepository.save(redemption);

        return true;
    }
}