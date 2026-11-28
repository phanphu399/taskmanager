package com.nhom3.task_manage.server.services;

import com.nhom3.task_manage.server.exception.ResourceNotFoundException;
import com.nhom3.task_manage.server.models.entity.Comment;
import com.nhom3.task_manage.server.models.entity.Project;
import com.nhom3.task_manage.server.models.entity.Task;
import com.nhom3.task_manage.server.models.entity.User;
import com.nhom3.task_manage.server.repositories.CommentRepository;
import com.nhom3.task_manage.server.repositories.TaskRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@Slf4j
@RequiredArgsConstructor
public class CommentService {

    private final CommentRepository commentRepository;
    private final TaskRepository    taskRepository;
    private final NotificationService notificationService;

    public List<Comment> getCommentsByTask(Integer taskId) {
        return commentRepository.findByTaskId(taskId);
    }

    public Comment addComment(Integer taskId, String content, User currentUser) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Không tìm thấy task ID: " + taskId));

        Comment comment = Comment.builder()
                .content(content)
                .task(task)
                .user(currentUser)
                .build();

        Comment saved = commentRepository.save(comment);
        log.info("[CommentService] {} comment task #{}", currentUser.getUsername(), taskId);

        String notifyMessage = currentUser.getUsername() + " đã bình luận về công việc: " + task.getTitle();
        User assignee = task.getAssignedTo();
        Project project = task.getProject();
        User owner = project != null ? project.getOwner() : null;

        if (assignee != null && !assignee.getId().equals(currentUser.getId())) {
            notificationService.notifyTaskEvent(assignee, notifyMessage, taskId, task.getTitle());
        }

        if (owner != null && !owner.getId().equals(currentUser.getId()) &&
                (assignee == null || !owner.getId().equals(assignee.getId()))) {
            notificationService.notifyTaskEvent(owner, notifyMessage, taskId, task.getTitle());
        }

        return saved;
    }


    public void deleteComment(Integer commentId, User currentUser) {
        Comment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Không tìm thấy bình luận ID: " + commentId));

        boolean isOwner = comment.getUser() != null &&
                comment.getUser().getId().equals(currentUser.getId());
        boolean isAdmin = currentUser.getRole() == User.Role.ADMIN;

        if (!isOwner && !isAdmin)
            throw new RuntimeException("Bạn không có quyền xóa bình luận này!");

        commentRepository.delete(comment);
    }
}