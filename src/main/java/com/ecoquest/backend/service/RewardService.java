package com.ecoquest.backend.service;

import com.ecoquest.backend.entity.Reward;
import com.ecoquest.backend.repository.RewardRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class RewardService {

    private final RewardRepository rewardRepository;

    public RewardService(RewardRepository rewardRepository) {
        this.rewardRepository = rewardRepository;
    }

    public List<Reward> getAvailableRewards() {
        return rewardRepository
                .findByActiveTrueAndStockGreaterThanOrderByIdAsc(0);
    }
}