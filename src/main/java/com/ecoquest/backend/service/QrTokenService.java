package com.ecoquest.backend.service;

import com.ecoquest.backend.repository.RedemptionRepository;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Value;

import java.security.SecureRandom;
import java.util.Base64;
import java.time.LocalDateTime;

@Service
public class QrTokenService {

    private final SecureRandom secureRandom = new SecureRandom();

    private final RedemptionRepository redemptionRepository;

    private final long expirationHours;

    public QrTokenService(
            RedemptionRepository redemptionRepository,
            @Value("${ecoquest.qr.expiration-hours:24}")
            long expirationHours) {

        if (expirationHours <= 0) {
            throw new IllegalArgumentException(
                    "QR expiration must be positive");
        }

        this.redemptionRepository = redemptionRepository;
        this.expirationHours = expirationHours;
    }

    public String generateToken() {

        String token;

        do {
            byte[] randomBytes = new byte[32];

            secureRandom.nextBytes(randomBytes);

            token = Base64.getUrlEncoder()
                    .withoutPadding()
                    .encodeToString(randomBytes);

        } while (redemptionRepository.existsByQrToken(token));

        return token;
    }

    public LocalDateTime generateExpiration() {
        return LocalDateTime.now().plusHours(expirationHours);
    }
}