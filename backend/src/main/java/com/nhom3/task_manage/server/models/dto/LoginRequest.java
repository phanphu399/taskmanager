package com.nhom3.task_manage.server.models.dto;

import lombok.Data;

@Data
public class LoginRequest {
    private String username;
    private String password;
}