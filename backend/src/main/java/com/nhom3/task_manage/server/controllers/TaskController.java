package com.nhom3.task_manage.server.controllers;

import com.nhom3.task_manage.server.models.dto.ApiResponse;
import com.nhom3.task_manage.server.models.entity.Task;
import com.nhom3.task_manage.server.models.entity.User;
import com.nhom3.task_manage.server.patterns.strategy.*;
import com.nhom3.task_manage.server.services.TaskService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/tasks")
@RequiredArgsConstructor
public class TaskController {

    private final TaskService taskService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<Task>>> getAll() {
        return ok("Lấy tất cả công việc thành công", taskService.getAllTasks());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Task>> getById(@PathVariable Integer id) {
        return ok("Tìm thấy công việc", taskService.getTaskById(id));
    }

    @GetMapping("/search")
    public ResponseEntity<ApiResponse<List<Task>>> search(@RequestParam String title) {
        return ok("Kết quả tìm kiếm: " + title, taskService.searchTasksByTitle(title));
    }

    @GetMapping("/filter")
    public ResponseEntity<ApiResponse<List<Task>>> filter(
            @RequestParam String filterBy,
            @RequestParam(required = false) String value) {

        TaskFilterStrategy strategy = switch (filterBy.toUpperCase()) {
            case "STATUS"      -> new StatusFilterStrategy(Task.Status.valueOf(value));
            case "PRIORITY"    -> new PriorityFilterStrategy(Task.Priority.valueOf(value));
            case "DEADLINE"    -> new DeadlineFilterStrategy(value != null ? Integer.parseInt(value) : 3);
            case "OVERDUE"     -> new OverdueFilterStrategy();
            case "ASSIGNED_TO" -> new AssignedToFilterStrategy(Integer.parseInt(value));
            default -> throw new IllegalArgumentException("filterBy không hợp lệ: " + filterBy);
        };

        return ok("Kết quả lọc [" + filterBy + "=" + value + "]",
                taskService.filterAllTasks(strategy));
    }

    @PostMapping("/project/{projectId}")
    public ResponseEntity<ApiResponse<Task>> createInProject(
            @PathVariable Integer projectId,
            @RequestBody Task task) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.<Task>builder()
                        .timestamp(LocalDateTime.now())
                        .status(201)
                        .message("Tạo công việc trong dự án thành công")
                        .data(taskService.createTaskInProject(projectId, task))
                        .build());
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Task>> update(
            @PathVariable Integer id,
            @RequestBody Task details,
            @AuthenticationPrincipal User currentUser) {
        return ok("Cập nhật công việc thành công",
                taskService.updateTask(id, details, currentUser));
    }

    @PutMapping("/{taskId}/assign/{userId}")
    public ResponseEntity<ApiResponse<Task>> assign(
            @PathVariable Integer taskId,
            @PathVariable Integer userId) {
        return ok("Giao việc thành công!", taskService.assignTaskToUser(taskId, userId));
    }

    @PutMapping("/{taskId}/unassign")
    public ResponseEntity<ApiResponse<Task>> unassign(@PathVariable Integer taskId) {
        return ok("Đã gỡ người dùng khỏi công việc", taskService.unassignTask(taskId));
    }

    @DeleteMapping("/{taskId}")
    public ResponseEntity<ApiResponse<Void>> deleteTask(
            @PathVariable Integer taskId,
            @AuthenticationPrincipal User currentUser) {

        taskService.deleteTask(taskId, currentUser);

        return ResponseEntity.ok(ApiResponse.<Void>builder()
                .timestamp(LocalDateTime.now())
                .status(200)
                .message("Đã xóa công việc thành công!")
                .build());
    }

    private <T> ResponseEntity<ApiResponse<T>> ok(String message, T data) {
        return ResponseEntity.ok(ApiResponse.<T>builder()
                .timestamp(LocalDateTime.now())
                .status(200)
                .message(message)
                .data(data)
                .build());
    }
}