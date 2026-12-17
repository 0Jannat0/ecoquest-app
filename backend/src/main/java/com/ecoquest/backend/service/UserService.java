package com.ecoquest.backend.service;

import com.ecoquest.backend.dto.BalanceResponse;
import com.ecoquest.backend.entity.User;
import com.ecoquest.backend.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

@Service
public class UserService {

    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public BalanceResponse getBalance(Long userId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"));

        return new BalanceResponse(
                user.getId(),
                user.getPoints()
        );
    }
}