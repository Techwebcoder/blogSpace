package com.blogapp.backend.controller;

import com.blogapp.backend.dto.AuthResponse;
import com.blogapp.backend.dto.LoginRequest;
import com.blogapp.backend.dto.RegisterRequest;
import com.blogapp.backend.service.UserService;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;

import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
public class AuthControllerTest {

    @Mock
    private UserService userService;

    @InjectMocks
    private AuthController authController;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {

        mockMvc = MockMvcBuilders
                .standaloneSetup(authController)
                .build();
    }

    @Test
    void register_shouldReturn201() throws Exception {

        AuthResponse response =
                new AuthResponse(
                        1L,
                        "Test User",
                        "test@example.com",
                        "test-jwt-token"
                );

        when(userService.register(any(RegisterRequest.class)))
                .thenReturn(response);

        mockMvc.perform(
                        post("/api/auth/register")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("""
                                    {
                                        "name": "Test User",
                                        "email": "test@example.com",
                                        "password": "password123"
                                    }
                                    """)
                )
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.name")
                        .value("Test User"))
                .andExpect(jsonPath("$.email")
                        .value("test@example.com"))
                .andExpect(jsonPath("$.token")
                        .value("test-jwt-token"));
    }

    @Test
    void register_shouldReturn400ForInvalidRequest() throws Exception {

        mockMvc.perform(
                        post("/api/auth/register")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("""
                                    {
                                        "name": "",
                                        "email": "invalid-email",
                                        "password": "123"
                                    }
                                    """)
                )
                .andExpect(status().isBadRequest());
    }

    @Test
    void login_shouldReturn200() throws Exception {

        AuthResponse response =
                new AuthResponse(
                        1L,
                        "Test User",
                        "test@example.com",
                        "test-jwt-token"
                );

        when(userService.login(any(LoginRequest.class)))
                .thenReturn(response);

        mockMvc.perform(
                        post("/api/auth/login")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("""
                                    {
                                        "email": "test@example.com",
                                        "password": "password123"
                                    }
                                    """)
                )
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.email")
                        .value("test@example.com"))
                .andExpect(jsonPath("$.token")
                        .value("test-jwt-token"));
    }

    @Test
    void login_shouldReturn400ForInvalidRequest() throws Exception {

        mockMvc.perform(
                        post("/api/auth/login")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("""
                                    {
                                        "email": "",
                                        "password": ""
                                    }
                                    """)
                )
                .andExpect(status().isBadRequest());
    }

    @Test
    void logout_shouldReturn200() throws Exception {

        Authentication authentication =
                new UsernamePasswordAuthenticationToken(
                        "test@example.com",
                        null
                );

        mockMvc.perform(
                        post("/api/auth/logout")
                                .principal(authentication)
                )
                .andExpect(status().isOk())
                .andExpect(
                        jsonPath("$.message")
                                .value("Logout successful")
                );
    }
}