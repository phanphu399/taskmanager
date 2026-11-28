package com.nhom3.task_manage.server.patterns.factory;

import com.nhom3.task_manage.server.models.entity.Notification;
import com.nhom3.task_manage.server.models.entity.User;

public class NotificationFactory {

    // Các loại thông báo – dùng hằng số tránh magic string
    public static final String TYPE_PROJECT  = "PROJECT";
    public static final String TYPE_TASK     = "TASK";
    public static final String TYPE_SYSTEM   = "SYSTEM";
    public static final String TYPE_DEADLINE = "DEADLINE";

    // Constructor private – đây là utility class, không cần khởi tạo
    private NotificationFactory() {}

    public static Notification createProjectNotification(
            User recipient, String message, Integer projectId, String projectName) {
        return Notification.builder()
                .user(recipient)
                .message(message)
                .type(TYPE_PROJECT)
                .referenceId(projectId)
                .referenceName(projectName)
                .read(false)
                .build();
    }

    public static Notification createTaskNotification(
            User recipient, String message, Integer taskId, String taskTitle) {
        return Notification.builder()
                .user(recipient)
                .message(message)
                .type(TYPE_TASK)
                .referenceId(taskId)
                .referenceName(taskTitle)
                .read(false)
                .build();
    }

    public static Notification createSystemNotification(User recipient, String message) {
        return Notification.builder()
                .user(recipient)
                .message(message)
                .type(TYPE_SYSTEM)
                .referenceId(null)
                .referenceName(null)
                .read(false)
                .build();
    }

    public static Notification createDeadlineNotification(
            User recipient, String taskTitle, String deadlineFormatted, Integer taskId) {
        String message = String.format(
                "⚠️ Task '%s' sẽ đến hạn vào %s. Hãy hoàn thành kịp thời!",
                taskTitle, deadlineFormatted);
        return Notification.builder()
                .user(recipient)
                .message(message)
                .type(TYPE_DEADLINE)
                .referenceId(taskId)
                .referenceName(taskTitle)
                .read(false)
                .build();
    }
}