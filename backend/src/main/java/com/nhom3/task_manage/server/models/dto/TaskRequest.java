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
class TaskRequest {
    @NotBlank(message = "Tiêu đề task không được để trống")
    public String title;

    public String description;
    public Task.Status status;
    public Task.Priority priority;
    public LocalDateTime deadline;
}
