package com.blogapp.backend.security;

import com.blogapp.backend.entity.User;
import com.blogapp.backend.repository.UserRepository;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import org.springframework.security.crypto.password.PasswordEncoder;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
class SecurityIntegrationTest {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtService jwtService;

    private User testUser;

    @AfterEach
    void cleanup() {

        if (testUser != null && testUser.getId() != null) {
            userRepository.deleteById(testUser.getId());
        }
    }

    @Test
    void password_shouldBeEncodedAndMatch() {

        String rawPassword = "password123";

        String encodedPassword =
                passwordEncoder.encode(rawPassword);

        assertNotEquals(
                rawPassword,
                encodedPassword
        );

        assertTrue(
                passwordEncoder.matches(
                        rawPassword,
                        encodedPassword
                )
        );
    }

    @Test
    void jwt_shouldBeGeneratedAndValidated() {

        testUser = createTestUser();

        String token = jwtService.generateToken(
                testUser.getId(),
                testUser.getEmail()
        );

        assertNotNull(token);
        assertFalse(token.isBlank());

        assertTrue(
                jwtService.isValid(token)
        );
    }

    @Test
    void jwt_shouldContainCorrectUserInformation() {

        testUser = createTestUser();

        String token = jwtService.generateToken(
                testUser.getId(),
                testUser.getEmail()
        );

        Long extractedUserId =
                jwtService.extractUserId(token);

        String extractedEmail =
                jwtService.extractEmail(token);

        assertEquals(
                testUser.getId(),
                extractedUserId
        );

        assertEquals(
                testUser.getEmail(),
                extractedEmail
        );
    }

    @Test
    void invalidJwt_shouldBeRejected() {

        String invalidToken =
                "this-is-not-a-valid-jwt-token";

        assertFalse(
                jwtService.isValid(invalidToken)
        );
    }

    private User createTestUser() {

        User user = new User();

        user.setName("Security Test User");

        user.setEmail(
                "security-test-" +
                        System.currentTimeMillis() +
                        "@example.com"
        );

        user.setPassword(
                passwordEncoder.encode("password123")
        );

        return userRepository.save(user);
    }
}