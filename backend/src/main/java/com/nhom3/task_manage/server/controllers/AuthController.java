package com.nhom3.task_manage.server.controllers;

import com.nhom3.task_manage.server.models.dto.ApiResponse;
import com.nhom3.task_manage.server.models.dto.AuthResponse;
import com.nhom3.task_manage.server.models.dto.LoginRequest;
import com.nhom3.task_manage.server.models.entity.User;
import com.nhom3.task_manage.server.services.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private UserService userService;

    @PostMapping("/login")
    public ApiResponse<AuthResponse> login(@RequestBody LoginRequest request) {
        AuthResponse authResponse = userService.login(request);
        return ApiResponse.<AuthResponse>builder()
                .timestamp(LocalDateTime.now())
                .status(200)
                .message("Login Successfully!")
                .data(authResponse)
                .build();
    }

    @PostMapping("/register")
    public ApiResponse<User> register(@RequestBody User user) {
        System.out.println(user);
        User savedUser = userService.register(user);
        return ApiResponse.<User>builder()
                .timestamp(LocalDateTime.now())
                .status(200)
                .message("Register Successfully!")
                .data(savedUser)
                .build();
    }
    //end
}