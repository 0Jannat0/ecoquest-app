package com.ecoquest.backend.service;

import com.ecoquest.backend.repository.RedemptionRepository;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.time.LocalDateTime;
import java.util.List;

@Component
public class RefundScheduler {

    private static final Logger logger =
            LoggerFactory.getLogger(RefundScheduler.class);

    private final RedemptionRepository redemptionRepository;
    private final RefundService refundService;

    public RefundScheduler(
            RedemptionRepository redemptionRepository,
            RefundService refundService) {

        this.redemptionRepository = redemptionRepository;
        this.refundService = refundService;
    }

    @Scheduled(fixedDelay = 60000)
    public void processExpiredRedemptions() {

        List<Long> expiredIds =
                redemptionRepository.findExpiredRedemptionIds(
                        LocalDateTime.now());

        for (Long id : expiredIds) {

            try {

                if (refundService.refundExpiredRedemption(id)) {

                    logger.info(
                            "Redemption {} refunded successfully", id);
                }

            } catch (Exception e) {

                logger.error(
                        "Failed to refund redemption {}", id, e);
            }
        }
    }
}