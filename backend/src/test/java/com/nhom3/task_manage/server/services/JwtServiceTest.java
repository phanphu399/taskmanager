package com.nhom3.task_manage.server.services;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collections;

import static org.junit.jupiter.api.Assertions.*;

@DisplayName("JwtService Security Tests")
class JwtServiceTest {

    private JwtService jwtService;
    private final String secret = "this-is-a-super-secret-key-that-is-at-least-256-bits-long-2025";
    private final long expirationMs = 3600000; // 1 hour

    @BeforeEach
    void setUp() {
        jwtService = new JwtService(secret, expirationMs);
    }

    @Test
    @DisplayName("Generate token and extract correct username")
    void testGenerateAndExtractUsername() {
        String token = jwtService.generateToken("john_doe", "USER");

        assertNotNull(token);
        String username = jwtService.extractUsername(token);
        assertEquals("john_doe", username);
    }

    @Test
    @DisplayName("Validate token against matching UserDetails")
    void testTokenValidationSuccess() {
        String token = jwtService.generateToken("alice", "ADMIN");
        UserDetails userDetails = new User("alice", "password", Collections.emptyList());

        boolean isValid = jwtService.isTokenValid(token, userDetails);
        assertTrue(isValid);
    }

    @Test
    @DisplayName("Token validation fails for different user")
    void testTokenValidationWrongUser() {
        String token = jwtService.generateToken("alice", "ADMIN");
        UserDetails userDetails = new User("bob", "password", Collections.emptyList());

        boolean isValid = jwtService.isTokenValid(token, userDetails);
        assertFalse(isValid);
    }

    @Test
    @DisplayName("Expired token is rejected")
    void testExpiredTokenValidation() {
        JwtService shortLivedJwtService = new JwtService(secret, -1000); // Expired immediately
        String token = shortLivedJwtService.generateToken("alice", "USER");
        UserDetails userDetails = new User("alice", "password", Collections.emptyList());

        assertThrows(Exception.class, () -> shortLivedJwtService.isTokenValid(token, userDetails));
    }
}
