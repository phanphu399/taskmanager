package com.nhom3.task_manage.server.controllers;

import com.nhom3.task_manage.server.models.dto.ApiResponse;
import com.nhom3.task_manage.server.models.entity.Comment;
import com.nhom3.task_manage.server.models.entity.User;
import com.nhom3.task_manage.server.services.CommentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequiredArgsConstructor
public class CommentController {

    private final CommentService commentService;

    /** GET /api/tasks/{taskId}/comments */
    @GetMapping("/api/tasks/{taskId}/comments")
    public ResponseEntity<ApiResponse<List<Comment>>> getByTask(
            @PathVariable Integer taskId) {
        return ok("Lấy bình luận thành công",
                commentService.getCommentsByTask(taskId));
    }

    /** POST /api/tasks/{taskId}/comments */
    @PostMapping("/api/tasks/{taskId}/comments")
    public ResponseEntity<ApiResponse<Comment>> create(
            @PathVariable Integer taskId,
            @RequestBody Map<String, String> body,
            @AuthenticationPrincipal User currentUser) {

        String content = body.get("content");
        if (content == null || content.isBlank()) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.<Comment>builder()
                            .timestamp(LocalDateTime.now())
                            .status(400)
                            .message("Nội dung bình luận không được để trống")
                            .build());
        }
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.<Comment>builder()
                        .timestamp(LocalDateTime.now())
                        .status(201)
                        .message("Đã đăng bình luận")
                        .data(commentService.addComment(taskId, content, currentUser))
                        .build());
    }

    /** DELETE /api/comments/{id} */
    @DeleteMapping("/api/comments/{id}")
    public ResponseEntity<ApiResponse<String>> delete(
            @PathVariable Integer id,
            @AuthenticationPrincipal User currentUser) {
        commentService.deleteComment(id, currentUser);
        return ok("Đã xóa bình luận", "ID: " + id);
    }

    private <T> ResponseEntity<ApiResponse<T>> ok(String message, T data) {
        return ResponseEntity.ok(ApiResponse.<T>builder()
                .timestamp(LocalDateTime.now())
                .status(200).message(message).data(data).build());
    }
}