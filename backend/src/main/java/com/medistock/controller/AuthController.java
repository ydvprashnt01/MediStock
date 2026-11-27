package com.medistock.controller;

import com.medistock.dto.ApiResponse;
import com.medistock.dto.AuthRequest;
import com.medistock.dto.AuthResponse;
import com.medistock.entity.User;
import com.medistock.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthResponse>> login(@Valid @RequestBody AuthRequest request) {
        AuthResponse response = authService.login(request);
        return ResponseEntity.ok(ApiResponse.success(response, "Login successful"));
    }

    @GetMapping("/profile")
    public ResponseEntity<ApiResponse<User>> getProfile() {
        User user = authService.getCurrentUser();
        // Clear password hash before returning
        user.setPassword(null);
        return ResponseEntity.ok(ApiResponse.success(user, "User profile retrieved"));
    }
}
