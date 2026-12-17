package com.ecoquest.backend.service;

import com.ecoquest.backend.dto.RegisterRequest;
import com.ecoquest.backend.dto.RegisterResponse;
import com.ecoquest.backend.dto.LoginRequest;
import com.ecoquest.backend.dto.LoginResponse;

import com.ecoquest.backend.entity.User;
import com.ecoquest.backend.entity.UserRole;
import com.ecoquest.backend.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.UUID;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    private final String dummyHash;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;

        this.dummyHash = passwordEncoder.encode(
                UUID.randomUUID().toString());
    }

    @Transactional
    public RegisterResponse register(RegisterRequest request) {

        String email = request.email()
                .trim()
                .toLowerCase(Locale.ROOT);

        String username = request.username().trim();
        String district = request.district().trim();
        String password = request.password();

        if (username.length() < 2) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid username");
        }

        if (password.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Password is too long");
        }

        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Email already registered");
        }

        User user = new User();

        user.setUsername(username);
        user.setEmail(email);
        user.setDistrict(district);
        user.setPasswordHash(passwordEncoder.encode(password));
        user.setPoints(0);
        user.setRole(UserRole.USER);

        try {
            user = userRepository.saveAndFlush(user);
        } catch (DataIntegrityViolationException e) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Account could not be created");
        }

        return new RegisterResponse(
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getDistrict(),
                user.getRole().name(),
                user.getPoints(),
                "Registration successful"
        );
    }

    @Transactional(readOnly = true)
    public LoginResponse login(LoginRequest request) {

        String email = request.email()
                .trim()
                .toLowerCase(Locale.ROOT);

        String password = request.password();

        if (password.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw invalidCredentials();
        }

        User user = userRepository
                .findByEmailIgnoreCase(email)
                .orElse(null);

        String storedHash = user == null
                ? dummyHash
                : user.getPasswordHash();

        if (storedHash == null ||
                !storedHash.matches(
                        "^\\$2[aby]\\$\\d{2}\\$[./A-Za-z0-9]{53}$")) {

            passwordEncoder.matches(password, dummyHash);
            throw invalidCredentials();
        }

        boolean matches = passwordEncoder.matches(
                password, storedHash);

        if (user == null || !matches) {
            throw invalidCredentials();
        }

        return new LoginResponse(
                jwtService.generateToken(user),
                "Bearer",
                jwtService.getExpirationSeconds(),
                user.getId(),
                user.getUsername(),
                user.getRole().name()
        );
    }

    private ResponseStatusException invalidCredentials() {

        return new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "Invalid email or password");
    }
}