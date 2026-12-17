package com.ecoquest.backend.controller;

import com.ecoquest.backend.dto.RedeemRewardRequest;
import com.ecoquest.backend.dto.RedemptionResponse;
import com.ecoquest.backend.dto.VerifyQrRequest;
import com.ecoquest.backend.dto.VerifyQrResponse;

import com.ecoquest.backend.service.RedemptionService;

import jakarta.validation.Valid;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/redemptions")
public class RedemptionController {

    private final RedemptionService redemptionService;

    public RedemptionController(
            RedemptionService redemptionService) {

        this.redemptionService = redemptionService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public RedemptionResponse redeemReward(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody RedeemRewardRequest request) {

        Long userId = Long.valueOf(jwt.getSubject());

        return redemptionService.redeemReward(
                userId,
                request.rewardId(),
                request.requestId()
        );
    }

    @PostMapping("/verify")
    public VerifyQrResponse verifyToken(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody VerifyQrRequest request) {

        Long actorId = Long.valueOf(jwt.getSubject());

        return redemptionService.verifyToken(
                request.qrToken(),
                actorId
        );
    }
}