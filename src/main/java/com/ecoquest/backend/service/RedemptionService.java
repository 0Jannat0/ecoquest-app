package com.ecoquest.backend.service;

import com.ecoquest.backend.dto.RedemptionResponse;
import com.ecoquest.backend.dto.VerifyQrResponse;

import com.ecoquest.backend.entity.User;
import com.ecoquest.backend.entity.UserRole;
import com.ecoquest.backend.entity.Reward;
import com.ecoquest.backend.entity.Redemption;
import com.ecoquest.backend.entity.RedemptionStatus;

import com.ecoquest.backend.repository.UserRepository;
import com.ecoquest.backend.repository.RewardRepository;
import com.ecoquest.backend.repository.RedemptionRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.Objects;
import java.util.UUID;

@Service
public class RedemptionService {

    private final UserRepository userRepository;
    private final RewardRepository rewardRepository;
    private final RedemptionRepository redemptionRepository;

    public RedemptionService(
            UserRepository userRepository,
            RewardRepository rewardRepository,
            RedemptionRepository redemptionRepository) {

        this.userRepository = userRepository;
        this.rewardRepository = rewardRepository;
        this.redemptionRepository = redemptionRepository;
    }

    // Purchase a reward

    @Transactional
    public RedemptionResponse redeemReward(
            Long userId, Long rewardId, String requestId) {

        User user = userRepository.findByIdForUpdate(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"));

        if (user.getRole() != UserRole.USER) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only users can purchase rewards");
        }

        Optional<Redemption> existing =
                redemptionRepository.findByUserIdAndRequestId(
                        userId, requestId);

        if (existing.isPresent()) {

            Redemption previous = existing.get();

            if (!previous.getReward().getId().equals(rewardId)) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Request ID already used for another reward");
            }

            return buildResponse(previous, user);
        }

        Reward reward = rewardRepository.findByIdForUpdate(rewardId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Reward not found"));

        if (!reward.isActive()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Reward is inactive");
        }

        if (reward.getStock() <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Reward is out of stock");
        }

        int cost = reward.getPointsCost();

        if (cost <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Invalid reward configuration");
        }

        if (user.getPoints() < cost) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Insufficient points");
        }

        user.setPoints(user.getPoints() - cost);
        reward.setStock(reward.getStock() - 1);

        Redemption redemption = new Redemption();

        redemption.setUser(user);
        redemption.setReward(reward);
        redemption.setPointsSpent(cost);
        redemption.setQrToken(generateToken());
        redemption.setRequestId(requestId);
        redemption.setStatus(RedemptionStatus.PENDING);

        userRepository.save(user);
        rewardRepository.save(reward);

        redemption = redemptionRepository.save(redemption);

        return buildResponse(redemption, user);
    }

    // Build redemption response

    private RedemptionResponse buildResponse(
            Redemption redemption, User user) {

        return new RedemptionResponse(
                redemption.getId(),
                redemption.getReward().getTitle(),
                redemption.getPointsSpent(),
                user.getPoints(),
                redemption.getQrToken(),
                redemption.isUsed(),
                redemption.getExpiresAt()
        );
    }

    // Generate unique QR token

    private String generateToken() {

        String token;

        do {
            token = UUID.randomUUID().toString();
        } while (redemptionRepository.existsByQrToken(token));

        return token;
    }

    // Verify QR token with partner authorization

    @Transactional
    public VerifyQrResponse verifyToken(
            String token, Long actorId) {

        User actor = userRepository.findById(actorId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED));

        boolean isAdmin =
                actor.getRole() == UserRole.ADMIN;

        boolean isPartner =
                actor.getRole() == UserRole.PARTNER;

        if (!isAdmin && !isPartner) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Not authorized to verify rewards");
        }

        Redemption redemption = redemptionRepository
                .findByQrTokenForUpdate(token)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Invalid QR token"));

        boolean isAuthorizedPartner =
                isPartner
                        && actor.getPartnerName() != null
                        && !actor.getPartnerName().isBlank()
                        && Objects.equals(
                        actor.getPartnerName(),
                        redemption.getReward().getPartner());

        if (!isAdmin && !isAuthorizedPartner) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Not authorized to verify this reward");
        }

        if (redemption.getStatus() == RedemptionStatus.USED) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "QR token already used");
        }

        if (redemption.getStatus() == RedemptionStatus.REFUNDED) {
            throw new ResponseStatusException(
                    HttpStatus.GONE,
                    "Redemption has been refunded");
        }

        if (redemption.getStatus() == RedemptionStatus.EXPIRED
                || redemption.isExpired()) {

            throw new ResponseStatusException(
                    HttpStatus.GONE,
                    "QR token has expired");
        }

        if (redemption.getStatus() != RedemptionStatus.PENDING) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Invalid redemption status");
        }

        redemption.setStatus(RedemptionStatus.USED);
        redemption.setUsedAt(LocalDateTime.now());

        redemptionRepository.save(redemption);

        return new VerifyQrResponse(
                "Reward verified successfully",
                redemption.getId(),
                redemption.getReward().getTitle(),
                redemption.getReward().getPartner(),
                redemption.getStatus().name(),
                redemption.getUsedAt()
        );
    }
}