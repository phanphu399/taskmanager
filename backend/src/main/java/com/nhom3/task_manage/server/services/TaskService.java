package com.nhom3.task_manage.server.services;

import com.nhom3.task_manage.server.exception.BadRequestException;
import org.springframework.security.access.AccessDeniedException;
import com.nhom3.task_manage.server.exception.ResourceNotFoundException;
import com.nhom3.task_manage.server.models.entity.Project;
import com.nhom3.task_manage.server.models.entity.Task;
import com.nhom3.task_manage.server.models.entity.User;
import com.nhom3.task_manage.server.patterns.strategy.TaskFilterStrategy;
import com.nhom3.task_manage.server.repositories.ProjectRepository;
import com.nhom3.task_manage.server.repositories.TaskRepository;
import com.nhom3.task_manage.server.repositories.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

@Service
@Slf4j
@RequiredArgsConstructor
public class TaskService {

    private final TaskRepository      taskRepository;
    private final UserRepository      userRepository;
    private final ProjectRepository   projectRepository;
    private final NotificationService notificationService;

    public List<Task> getAllTasks()              { return taskRepository.findAll(); }
    public List<Task> searchTasksByTitle(String t){ return taskRepository.findByTitleContaining(t); }

    public Task getTaskById(Integer id) {
        return taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy Task ID: " + id));
    }

    public List<Task> filterTasks(List<Task> tasks, TaskFilterStrategy strategy) {
        log.info("[TaskService] Strategy: {}", strategy.getStrategyName());
        return strategy.filter(tasks);
    }

    public List<Task> filterAllTasks(TaskFilterStrategy strategy) {
        return filterTasks(taskRepository.findAll(), strategy);
    }

    @Transactional
    public Task createTaskInProject(Integer projectId, Task request) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Dự án không tồn tại ID: " + projectId));

        Task newTask = Task.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .deadline(request.getDeadline())
                .status(request.getStatus()   != null ? request.getStatus()   : Task.Status.TO_DO)
                .priority(request.getPriority() != null ? request.getPriority() : Task.Priority.MEDIUM)
                .project(project)
                .build();

        Task saved = taskRepository.save(newTask);


        notificationService.notifyAllProjectMembers(project,
                String.format("Công việc mới \"%s\" vừa được tạo trong dự án %s",
                        saved.getTitle(), project.getName()));
        return saved;
    }

    @Transactional
    public Task assignTaskToUser(Integer taskId, Integer userId) {
        Task    task    = getTaskById(taskId);
        User    user    = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Người dùng không tồn tại ID: " + userId));
        Project project = projectRepository.findById(task.getProject().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Dự án không tồn tại"));

        boolean isMember = project.getProjectMembers().stream()
                .anyMatch(pm -> pm.getUser().getId().equals(userId));
        boolean isOwner  = project.getOwner().getId().equals(userId);

        if (!isMember && !isOwner)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Người dùng không thuộc thành viên dự án này!");

        task.setAssignedTo(user);
        Task updated = taskRepository.save(task);

        notificationService.notifyTaskEvent(user,
                String.format("Bạn vừa được giao công việc \"%s\" trong dự án %s. Hãy bắt đầu ngay!",
                        task.getTitle(), project.getName()),
                task.getId(), task.getTitle());
        return updated;
    }

    @Transactional
    public Task updateTask(Integer id, Task details, User currentUser) {
        Task task = getTaskById(id);

        Task.Status oldStatus = task.getStatus();
        String oldTitle = task.getTitle();
        String oldDescription = task.getDescription();
        var oldDeadline = task.getDeadline();
        var oldPriority = task.getPriority();

        Task.Status newStatus = details.getStatus();
        task.setTitle(details.getTitle());
        task.setDescription(details.getDescription());
        task.setStatus(newStatus);
        task.setDeadline(details.getDeadline());
        task.setPriority(details.getPriority());

        Task updated = taskRepository.save(task);

        User assignee = updated.getAssignedTo();
        boolean shouldNotifyAssignee = assignee != null && currentUser != null && !assignee.getId().equals(currentUser.getId());

        if (shouldNotifyAssignee) {
            List<String> changedFields = new ArrayList<>();

            if (!Objects.equals(oldTitle, updated.getTitle())) changedFields.add("Tiêu đề");
            if (!Objects.equals(oldDescription, updated.getDescription())) changedFields.add("Mô tả");
            if (!Objects.equals(oldDeadline, updated.getDeadline())) changedFields.add("Hạn chót");
            if (oldPriority != updated.getPriority()) changedFields.add("Độ ưu tiên");

            // Nếu có thay đổi, gom lại gửi 1 thông báo duy nhất
            if (!changedFields.isEmpty()) {
                String message = String.format("Công việc \"%s\" đã được cập nhật: %s.",
                        updated.getTitle(), String.join(", ", changedFields));
                notificationService.notifyTaskEvent(assignee, message, updated.getId(), updated.getTitle());
            }
        }

        if (newStatus == Task.Status.IN_REVIEW && oldStatus != Task.Status.IN_REVIEW) {
            String assigneeName = task.getAssignedTo() != null
                    ? (task.getAssignedTo().getFullName() != null
                    ? task.getAssignedTo().getFullName()
                    : task.getAssignedTo().getUsername())
                    : "Thành viên";
            notificationService.notifyTaskEvent(
                    task.getProject().getOwner(),
                    String.format("%s đã hoàn thành và gửi công việc \"%s\" để bạn xem xét duyệt.",
                            assigneeName, task.getTitle()),
                    task.getId(), task.getTitle());

        } else if (newStatus == Task.Status.DONE && oldStatus == Task.Status.IN_REVIEW) {
            if (task.getAssignedTo() != null) {
                notificationService.notifyTaskEvent(
                        task.getAssignedTo(),
                        String.format("Công việc \"%s\" của bạn đã được duyệt và đánh dấu Hoàn thành. Xuất sắc!",
                                task.getTitle()),
                        task.getId(), task.getTitle());
            }

        } else if (newStatus == Task.Status.IN_PROGRESS && oldStatus == Task.Status.IN_REVIEW) {
            if (task.getAssignedTo() != null) {
                notificationService.notifyTaskEvent(
                        task.getAssignedTo(),
                        String.format("Công việc \"%s\" cần được chỉnh sửa thêm. Vui lòng xem phản hồi và cập nhật lại.",
                                task.getTitle()),
                        task.getId(), task.getTitle());
            }
        }

        return updated;
    }

    @Transactional
    public Task unassignTask(Integer taskId) {
        Task task = getTaskById(taskId);
        User prev = task.getAssignedTo();
        String projectName = task.getProject() != null ? task.getProject().getName() : "Không rõ";

        task.setAssignedTo(null);
        Task updated = taskRepository.save(task);

        if (prev != null) {
            notificationService.notifySystem(prev,
                    String.format("Bạn đã được gỡ khỏi công việc \"%s\" thuộc dự án \"%s\".",
                            task.getTitle(), projectName));
        }
        return updated;
    }

    @Transactional
    public void deleteTask(Integer taskId, User currentUser) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy công việc với ID: " + taskId));

        Project project = task.getProject();
        boolean isAdmin = currentUser.getRole() == User.Role.ADMIN;
        boolean isProjectOwner = project != null && project.getOwner() != null && project.getOwner().getId().equals(currentUser.getId());


        if (!isAdmin && !isProjectOwner) {
            throw new AccessDeniedException("Bạn không có quyền xóa công việc này!");
        }

        User assignee = task.getAssignedTo();
        String taskTitle = task.getTitle();
        String projectName = project != null ? project.getName() : "Không rõ";
        User projectOwner = project != null ? project.getOwner() : null;

        String deleterName = currentUser.getFullName() != null ? currentUser.getFullName() : currentUser.getUsername();

        taskRepository.delete(task);
        log.info("[TaskService] {} đã xóa Task #{}", currentUser.getUsername(), taskId);


        if (assignee != null && !assignee.getId().equals(currentUser.getId())) {
            String notifyMessage = String.format("Công việc \"%s\" thuộc dự án \"%s\" mà bạn phụ trách đã bị xóa bởi %s.",
                    taskTitle, projectName, deleterName);
            notificationService.notifySystem(assignee, notifyMessage);
        }

        if (projectOwner != null && !projectOwner.getId().equals(currentUser.getId())) {
            String notifyMessage = String.format("Công việc \"%s\" trong dự án \"%s\" của bạn đã bị xóa bởi %s.",
                    taskTitle, projectName, deleterName);
            notificationService.notifySystem(projectOwner, notifyMessage);
        }
    }
}