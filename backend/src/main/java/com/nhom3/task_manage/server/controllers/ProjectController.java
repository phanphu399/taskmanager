package com.nhom3.task_manage.server.controllers;

import com.nhom3.task_manage.server.models.dto.ApiResponse;
import com.nhom3.task_manage.server.models.entity.Project;
import com.nhom3.task_manage.server.models.entity.ProjectMember;
import com.nhom3.task_manage.server.models.entity.User;
import com.nhom3.task_manage.server.services.ProjectService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/projects")
@RequiredArgsConstructor
public class ProjectController {

    private final ProjectService projectService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<Project>>> getAll() {
        return ok("Lấy danh sách dự án thành công", projectService.getAllProjects());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Project>> getById(@PathVariable Integer id) {
        return ok("Tìm thấy dự án", projectService.getProjectById(id));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<Project>> create(
            @RequestBody Project project,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.<Project>builder()
                        .timestamp(LocalDateTime.now())
                        .status(201)
                        .message("Dự án đã được tạo thành công")
                        .data(projectService.createProject(project, currentUser))
                        .build());
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Project>> update(
            @PathVariable Integer id,
            @RequestBody Project details,
            @AuthenticationPrincipal User currentUser) {
        return ok("Cập nhật dự án thành công",
                projectService.updateProject(id, details, currentUser));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<String>> delete(
            @PathVariable Integer id,
            @AuthenticationPrincipal User currentUser) {
        projectService.deleteProject(id, currentUser);
        return ok("Hủy dự án thành công", "Đã xóa ID: " + id);
    }

    @PostMapping("/{projectId}/members/{userId}")
    public ResponseEntity<ApiResponse<Project>> addMember(
            @PathVariable Integer projectId,
            @PathVariable Integer userId,
            @RequestParam(required = false, defaultValue = "MEMBER") ProjectMember.ProjectRole role,
            @AuthenticationPrincipal User currentUser) {
        return ok("Đã thêm thành viên với vai trò " + role,
                projectService.addMemberToProject(projectId, userId, role, currentUser));
    }

    @DeleteMapping("/{projectId}/members/{userId}")
    public ResponseEntity<ApiResponse<Project>> removeMember(
            @PathVariable Integer projectId,
            @PathVariable Integer userId,
            @AuthenticationPrincipal User currentUser) {
        return ok("Đã xóa thành viên khỏi dự án",
                projectService.removeMemberFromProject(projectId, userId, currentUser));
    }

    @PutMapping("/{projectId}/leader/{newOwnerId}")
    public ResponseEntity<ApiResponse<Project>> changeLeader(
            @PathVariable Integer projectId,
            @PathVariable Integer newOwnerId,
            @AuthenticationPrincipal User currentUser) {
        return ok("Đã thay đổi Trưởng dự án thành công",
                projectService.changeProjectOwner(projectId, newOwnerId, currentUser));
    }

    @GetMapping("/{id}/report/summary")
    public ResponseEntity<ApiResponse<Map<String, Object>>> summaryReport(
            @PathVariable Integer id) {
        return ok("Báo cáo tóm tắt dự án", projectService.generateSummaryReport(id));
    }

    @GetMapping("/{id}/report/detailed")
    public ResponseEntity<ApiResponse<Map<String, Object>>> detailedReport(
            @PathVariable Integer id) {
        return ok("Báo cáo chi tiết dự án", projectService.generateDetailedReport(id));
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