package com.nhom3.task_manage.server.controllers;

import com.nhom3.task_manage.server.models.dto.ApiResponse;
import com.nhom3.task_manage.server.models.entity.Notification;
import com.nhom3.task_manage.server.models.entity.User;
import com.nhom3.task_manage.server.services.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<Notification>>> getMyNotifications(
            @AuthenticationPrincipal User currentUser) {
        List<Notification> notifications =
                notificationService.getNotificationsForUser(currentUser.getId());
        return ok("Lấy thông báo thành công", notifications);
    }

    @PutMapping("/{id}/read")
    public ResponseEntity<ApiResponse<Notification>> markAsRead(
            @PathVariable Integer id,
            @AuthenticationPrincipal User currentUser) {
        Notification updated = notificationService.markAsRead(id, currentUser.getId());
        return ok("Đã đánh dấu đọc", updated);
    }

    @PutMapping("/read-all")
    public ResponseEntity<ApiResponse<String>> markAllAsRead(
            @AuthenticationPrincipal User currentUser) {
        notificationService.markAllAsRead(currentUser.getId());
        return ok("Đã đánh dấu tất cả là đã đọc", null);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<String>> delete(
            @PathVariable Integer id,
            @AuthenticationPrincipal User currentUser) {
        notificationService.deleteNotification(id, currentUser.getId());
        return ok("Xóa thông báo thành công", "Đã xóa ID: " + id);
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