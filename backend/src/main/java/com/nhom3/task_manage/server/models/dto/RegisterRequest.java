package com.nhom3.task_manage.server.models.dto;

import com.nhom3.task_manage.server.models.entity.Task;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Map;

@Data
class RegisterRequest {
    @NotBlank(message = "Username không được để trống")
    @Size(min = 3, max = 50)
    public String username;

    @NotBlank(message = "Password không được để trống")
    @Size(min = 6, message = "Password ít nhất 6 ký tự")
    public String password;

    @NotBlank @Email(message = "Email không hợp lệ")
    public String email;

    public String fullName;
    public String phoneNumber;
    public String avatarURL;
}