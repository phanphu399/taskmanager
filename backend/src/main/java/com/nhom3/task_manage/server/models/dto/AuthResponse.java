package com.nhom3.task_manage.server.models.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class AuthResponse {
    private String userID;
    private String token;
    private String username;
    private String role;
    private String Email;
    private String avatarURL;
}