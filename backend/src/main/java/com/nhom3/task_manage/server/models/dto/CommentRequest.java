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
class CommentRequest {
    @NotNull(message = "taskId không được để trống")
    public Integer taskId;

    @NotNull(message = "userId không được để trống")
    public Integer userId;

    @NotBlank(message = "Nội dung bình luận không được để trống")
    @Size(max = 2000)
    public String content;
}