package com.nhom3.task_manage.server.services;

import com.nhom3.task_manage.server.exception.BadRequestException;
import com.nhom3.task_manage.server.exception.ResourceNotFoundException;
import com.nhom3.task_manage.server.models.entity.Project;
import com.nhom3.task_manage.server.models.entity.ProjectMember;
import com.nhom3.task_manage.server.models.entity.User;
import com.nhom3.task_manage.server.patterns.template.ProjectReportTemplate;
import com.nhom3.task_manage.server.repositories.ProjectRepository;
import com.nhom3.task_manage.server.repositories.UserRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.Objects;

@Service
@Slf4j
public class ProjectService {

    private final ProjectRepository   projectRepository;
    private final UserRepository      userRepository;
    private final NotificationService notificationService;
    private final ProjectReportTemplate summaryReport;
    private final ProjectReportTemplate detailedReport;

    public ProjectService(ProjectRepository projectRepository,
                          UserRepository userRepository,
                          NotificationService notificationService,
                          @Qualifier("summaryReport")  ProjectReportTemplate summaryReport,
                          @Qualifier("detailedReport") ProjectReportTemplate detailedReport) {
        this.projectRepository   = projectRepository;
        this.userRepository      = userRepository;
        this.notificationService = notificationService;
        this.summaryReport       = summaryReport;
        this.detailedReport      = detailedReport;
    }

    public List<Project> getAllProjects()  { return projectRepository.findAll(); }

    public Project getProjectById(Integer id) {
        return projectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy dự án ID: " + id));
    }

    @Transactional
    public Project createProject(Project project, User currentUser) {
        project.setOwner(currentUser);
        Project saved = projectRepository.save(project);
        notificationService.notifyProjectEvent(currentUser,
                String.format("Dự án \"%s\" đã được tạo thành công. Bạn là Trưởng dự án.",
                        saved.getName()),
                saved.getId(), saved.getName());
        log.info("[ProjectService] {} tạo dự án '{}'", currentUser.getUsername(), saved.getName());
        return saved;
    }

    @Transactional
    public Project updateProject(Integer projectId, Project updatedData, User currentUser) {
        Project existingProject = projectRepository.findById(projectId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy dự án"));

        Project.ProjectStatus oldStatus = existingProject.getStatus();
        String oldName = existingProject.getName();
        String oldDescription = existingProject.getDescription();
        var oldEndDate = existingProject.getEndDate();

        existingProject.setName(updatedData.getName());
        existingProject.setDescription(updatedData.getDescription());
        existingProject.setPriority(updatedData.getPriority());
        existingProject.setStatus(updatedData.getStatus());
        existingProject.setStartDate(updatedData.getStartDate());
        existingProject.setEndDate(updatedData.getEndDate());

        Project savedProject = projectRepository.save(existingProject);

        Project.ProjectStatus newStatus = savedProject.getStatus();
        String newName = savedProject.getName();
        String newDescription = savedProject.getDescription();
        var newEndDate = savedProject.getEndDate();

        if (oldName != null && newName != null && !oldName.equals(newName)) {
            String message = String.format("Dự án \"%s\" đã được đổi tên thành \"%s\".", oldName, newName);
            notificationService.notifyAllProjectMembers(savedProject, message);
        }

        if (!Objects.equals(oldDescription, newDescription)) {
            String message = String.format("Mô tả của dự án \"%s\" đã được cập nhật.", savedProject.getName());
            notificationService.notifyAllProjectMembers(savedProject, message);
        }

        if (!Objects.equals(oldEndDate, newEndDate)) {
            String message = String.format("Hạn chót của dự án \"%s\" đã được thay đổi.", savedProject.getName());
            notificationService.notifyAllProjectMembers(savedProject, message);
        }

        if (oldStatus != newStatus) {
            if (newStatus == Project.ProjectStatus.CANCELED) {
                String message = String.format("Dự án \"%s\" đã bị HỦY BỎ bởi Trưởng dự án.", savedProject.getName());
                notificationService.notifyAllProjectMembers(savedProject, message);

            } else if (newStatus == Project.ProjectStatus.COMPLETED) {
                String message = String.format("Dự án \"%s\" đã được ĐÁNH DẤU HOÀN THÀNH.", savedProject.getName());
                notificationService.notifyAllProjectMembers(savedProject, message);
            }
        }

        return savedProject;
    }

    @Transactional
    public void deleteProject(Integer id, User currentUser) {
        Project project = getProjectById(id);
        checkOwnerOrAdmin(project, currentUser, "xóa");
        projectRepository.delete(project);
    }

    @Transactional
    public Project addMemberToProject(Integer projectId, Integer userId,
                                      ProjectMember.ProjectRole role, User currentUser) {
        Project project = getProjectById(projectId);
        checkOwnerOrAdmin(project, currentUser, "thêm thành viên");

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Người dùng không tồn tại ID: " + userId));

        boolean alreadyMember = project.getProjectMembers().stream()
                .anyMatch(pm -> pm.getUser().getId().equals(userId));
        if (alreadyMember || project.getOwner().getId().equals(userId))
            throw new BadRequestException("Người dùng đã có mặt trong dự án!");

        ProjectMember.ProjectRole assignedRole = role != null ? role : ProjectMember.ProjectRole.MEMBER;
        project.getProjectMembers().add(ProjectMember.builder()
                .project(project).user(user).projectRole(assignedRole).build());
        Project saved = projectRepository.save(project);

        notificationService.notifyProjectEvent(user,
                String.format("Bạn vừa được thêm vào dự án \"%s\" với vai trò %s.",
                        project.getName(), assignedRole.name()),
                project.getId(), project.getName());
        return saved;
    }

    @Transactional
    public Project removeMemberFromProject(Integer projectId, Integer userId, User currentUser) {
        Project project = getProjectById(projectId);

        checkOwnerOrAdmin(project, currentUser, "xóa thành viên");

        if (project.getOwner().getId().equals(userId))
            throw new BadRequestException("Không thể xóa Trưởng dự án! Hãy chuyển giao quyền trước.");

        boolean removed = project.getProjectMembers().removeIf(pm -> pm.getUser().getId().equals(userId));

        if (removed) {
            userRepository.findById(userId).ifPresent(u ->
                    notificationService.notifySystem(u,
                            String.format("Bạn đã bị xóa khỏi dự án \"%s\".", project.getName())));
        }

        return projectRepository.save(project);
    }

    @Transactional
    public Project changeProjectOwner(Integer projectId, Integer newOwnerId, User currentUser) {
        Project project  = getProjectById(projectId);
        checkOwnerOrAdmin(project, currentUser, "chuyển giao quyền");
        User newOwner    = userRepository.findById(newOwnerId)
                .orElseThrow(() -> new ResourceNotFoundException("User mới không tồn tại ID: " + newOwnerId));
        User oldOwner    = project.getOwner();
        if (oldOwner != null && oldOwner.getId().equals(newOwnerId)) return project;

        if (oldOwner != null) {
            boolean already = project.getProjectMembers().stream()
                    .anyMatch(pm -> pm.getUser().getId().equals(oldOwner.getId()));
            if (!already)
                project.getProjectMembers().add(ProjectMember.builder()
                        .project(project).user(oldOwner)
                        .projectRole(ProjectMember.ProjectRole.MANAGER).build());
        }

        project.getProjectMembers().removeIf(pm -> pm.getUser().getId().equals(newOwnerId));
        project.setOwner(newOwner);
        Project saved = projectRepository.save(project);

        notificationService.notifyProjectEvent(newOwner,
                String.format("Bạn đã được chuyển giao quyền Trưởng dự án \"%s\".", project.getName()),
                project.getId(), project.getName());

        if (oldOwner != null) {
            String newOwnerName = newOwner.getFullName() != null ? newOwner.getFullName() : newOwner.getUsername();
            notificationService.notifyProjectEvent(oldOwner,
                    String.format("Bạn đã bàn giao quyền Trưởng dự án \"%s\" cho %s. Vai trò của bạn chuyển thành Manager.",
                            project.getName(), newOwnerName),
                    project.getId(), project.getName());
        }
        return saved;
    }

    public Map<String, Object> generateSummaryReport(Integer projectId) {
        return summaryReport.generate(getProjectById(projectId)).getContent();
    }

    public Map<String, Object> generateDetailedReport(Integer projectId) {
        return detailedReport.generate(getProjectById(projectId)).getContent();
    }

    private void checkOwnerOrAdmin(Project project, User currentUser, String action) {
        boolean isAdmin = currentUser.getRole() == User.Role.ADMIN;
        boolean isOwner = project.getOwner() != null &&
                project.getOwner().getId().equals(currentUser.getId());
        if (!isAdmin && !isOwner)
            throw new RuntimeException("Bạn không có quyền " + action + " dự án này!");
    }
}