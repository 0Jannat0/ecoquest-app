package com.ecoquest.backend.config;

import jakarta.servlet.DispatcherType;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import org.springframework.http.HttpMethod;

import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;

import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.oauth2.server.resource.authentication.JwtGrantedAuthoritiesConverter;

import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http) throws Exception {

        http
                .cors(Customizer.withDefaults())

                .csrf(AbstractHttpConfigurer::disable)

                .formLogin(AbstractHttpConfigurer::disable)

                .httpBasic(AbstractHttpConfigurer::disable)

                .sessionManagement(session -> session
                        .sessionCreationPolicy(
                                SessionCreationPolicy.STATELESS))

                .authorizeHttpRequests(auth -> auth

                        .dispatcherTypeMatchers(
                                DispatcherType.ERROR
                        ).permitAll()

                        // Swagger documentation
                        .requestMatchers(
                                "/swagger-ui.html",
                                "/swagger-ui/**",
                                "/v3/api-docs/**"
                        ).permitAll()

                        // Registration and login
                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/auth/register",
                                "/api/auth/login"
                        ).permitAll()

                        // Public endpoints
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/health",
                                "/api/tasks",
                                "/api/rewards"
                        ).permitAll()

                        // User balance
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/users/me/balance"
                        ).authenticated()

                        // Submit task evidence
                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/tasks/*/complete"
                        ).hasRole("USER")

                        // Purchase rewards
                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/redemptions"
                        ).hasRole("USER")

                        // Verify QR tokens
                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/redemptions/verify"
                        ).hasAnyRole("PARTNER", "ADMIN")

                        // Moderation
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/moderation/submissions"
                        ).hasAnyRole("MODERATOR", "ADMIN")

                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/moderation/submissions/*/review"
                        ).hasAnyRole("MODERATOR", "ADMIN")

                        .anyRequest().denyAll()
                )

                .oauth2ResourceServer(oauth -> oauth
                        .jwt(jwt -> jwt
                                .jwtAuthenticationConverter(
                                        jwtAuthenticationConverter()
                                )
                        )
                );

        return http.build();
    }

    private JwtAuthenticationConverter
    jwtAuthenticationConverter() {

        JwtGrantedAuthoritiesConverter authorities =
                new JwtGrantedAuthoritiesConverter();

        authorities.setAuthoritiesClaimName("role");
        authorities.setAuthorityPrefix("ROLE_");

        JwtAuthenticationConverter converter =
                new JwtAuthenticationConverter();

        converter.setJwtGrantedAuthoritiesConverter(authorities);

        return converter;
    }
}