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
class DashboardStats {
    // Tổng quan
    public long totalProjects;
    public long totalTasks;
    public long totalUsers;

    // Task theo trạng thái
    public long tasksTodo;
    public long tasksInProgress;
    public long tasksInReview;
    public long tasksDone;
    public long tasksCanceled;

    // Project theo trạng thái
    public long projectsActive;
    public long projectsCompleted;
    public long projectsOnHold;

    // Deadline
    public long tasksOverdue;        // Quá hạn
    public long tasksDueSoon;        // Sắp đến hạn (trong 3 ngày)

    // Completion rate
    public double taskCompletionRate; // % task DONE / tổng
}