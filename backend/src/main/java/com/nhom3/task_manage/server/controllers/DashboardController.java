package com.nhom3.task_manage.server.controllers;

import com.nhom3.task_manage.server.models.dto.ApiResponse;
import com.nhom3.task_manage.server.models.entity.Task;
import com.nhom3.task_manage.server.repositories.ProjectRepository;
import com.nhom3.task_manage.server.repositories.TaskRepository;
import com.nhom3.task_manage.server.repositories.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final TaskRepository    taskRepository;
    private final ProjectRepository projectRepository;
    private final UserRepository    userRepository;

    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getStats() {
        LocalDateTime now = LocalDateTime.now();

        long totalTasks    = taskRepository.count();
        long tasksTodo     = taskRepository.countByStatus(Task.Status.TO_DO);
        long tasksProgress = taskRepository.countByStatus(Task.Status.IN_PROGRESS);
        long tasksReview   = taskRepository.countByStatus(Task.Status.IN_REVIEW);
        long tasksDone     = taskRepository.countByStatus(Task.Status.DONE);
        long tasksCanceled = taskRepository.countByStatus(Task.Status.CANCEL);
        long tasksOverdue  = taskRepository.countOverdueTasks(now);

        double completionRate = totalTasks == 0 ? 0
                : Math.round((tasksDone * 100.0 / totalTasks) * 10.0) / 10.0;

        Map<String, Object> stats = new LinkedHashMap<>();

        // Tổng quan
        stats.put("totalProjects", projectRepository.count());
        stats.put("totalTasks",    totalTasks);
        stats.put("totalUsers",    userRepository.count());

        // Task theo trạng thái
        stats.put("tasksByStatus", Map.of(
                "TO_DO",      tasksTodo,
                "IN_PROGRESS", tasksProgress,
                "IN_REVIEW",  tasksReview,
                "DONE",       tasksDone,
                "CANCEL",     tasksCanceled
        ));

        // Chỉ số chất lượng
        stats.put("tasksOverdue",      tasksOverdue);
        stats.put("taskCompletionRate", completionRate);

        return ResponseEntity.ok(ApiResponse.<Map<String, Object>>builder()
                .timestamp(LocalDateTime.now())
                .status(200)
                .message("Thống kê dashboard")
                .data(stats)
                .build());
    }
}