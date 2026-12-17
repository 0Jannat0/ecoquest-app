package com.ecoquest.backend.controller;

import com.ecoquest.backend.dto.RegisterRequest;
import com.ecoquest.backend.dto.RegisterResponse;
import com.ecoquest.backend.dto.LoginRequest;
import com.ecoquest.backend.dto.LoginResponse;

import com.ecoquest.backend.service.AuthService;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public RegisterResponse register(
            @Valid @RequestBody RegisterRequest request) {

        return authService.register(request);
    }

    @PostMapping("/login")
    public LoginResponse login(
            @Valid @RequestBody LoginRequest request) {

        return authService.login(request);
    }
}