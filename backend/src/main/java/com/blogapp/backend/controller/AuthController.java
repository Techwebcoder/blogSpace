package com.blogapp.backend.controller;

import com.blogapp.backend.dto.AuthResponse;
import com.blogapp.backend.dto.LoginRequest;
import com.blogapp.backend.dto.LogoutResponse;
import com.blogapp.backend.dto.RegisterRequest;
import com.blogapp.backend.service.UserService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import org.springframework.security.core.Authentication;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserService userService;

    public AuthController(UserService userService) {
        this.userService = userService;
    }

    // REGISTER
    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(
            @Valid @RequestBody RegisterRequest request
    ) {

        AuthResponse response = userService.register(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    // LOGIN
    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(
            @Valid @RequestBody LoginRequest request
    ) {

        AuthResponse response = userService.login(request);

        return ResponseEntity.ok(response);
    }

    // LOGOUT
    @PostMapping("/logout")
    public ResponseEntity<LogoutResponse> logout(
            Authentication authentication
    ) {

        LogoutResponse response =
                new LogoutResponse("Logout successful");

        return ResponseEntity.ok(response);
    }
}