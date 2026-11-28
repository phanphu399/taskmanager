package com.nhom3.task_manage.server.services;

import com.nhom3.task_manage.server.models.entity.Notification;
import com.nhom3.task_manage.server.models.entity.Project;
import com.nhom3.task_manage.server.models.entity.User;
import com.nhom3.task_manage.server.patterns.factory.NotificationFactory;
import com.nhom3.task_manage.server.patterns.observer.Observer;
import com.nhom3.task_manage.server.patterns.observer.*;
import com.nhom3.task_manage.server.repositories.NotificationRepository;
import com.nhom3.task_manage.server.repositories.UserRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
@Slf4j
public class NotificationService implements Subject {

    private final List<Observer> observers = new ArrayList<>();
    private final UserRepository userRepository;
    private final NotificationRepository notificationRepository;

    public NotificationService(UserRepository userRepository,
                               NotificationRepository notificationRepository,
                               Observer databaseObserver) {
        this.userRepository = userRepository;
        this.notificationRepository = notificationRepository;
        // Tự động attach DatabaseObserver khi khởi tạo
        attach(databaseObserver);
    }


    @Override
    public void attach(Observer observer) {
        if (!observers.contains(observer)) {
            observers.add(observer);
            log.info("[NotificationService] Đã attach Observer: {}", observer.getClass().getSimpleName());
        }
    }

    @Override
    public void detach(Observer observer) {
        observers.remove(observer);
    }

    @Override
    public void notifyObservers(List<Notification> notifications) {
        // Gửi cho tất cả Observer đã đăng ký (hiện tại là DatabaseObserver)
        observers.forEach(observer -> observer.onNotify(notifications));
    }


    public void notifyProjectEvent(User user, String message, Integer projectId, String projectName) {
        if (user == null) return;
        Notification notif = NotificationFactory.createProjectNotification(user, message, projectId, projectName);
        notifyObservers(List.of(notif));
    }

    public void notifyAllProjectMembers(Project project, String message) {
        Set<User> recipients = collectProjectRecipients(project);
        List<Notification> notifications = recipients.stream()
                .map(u -> NotificationFactory.createProjectNotification(
                        u, message, project.getId(), project.getName()))
                .toList();
        notifyObservers(notifications);
    }

    public void notifyTaskEvent(User user, String message, Integer taskId, String taskTitle) {
        if (user == null) return;
        Notification notif = NotificationFactory.createTaskNotification(user, message, taskId, taskTitle);
        notifyObservers(List.of(notif));
    }

    public void notifySystem(User user, String message) {
        if (user == null) return;
        Notification notif = NotificationFactory.createSystemNotification(user, message);
        notifyObservers(List.of(notif));
    }

    public void notifyDeadline(User user, String taskTitle, String deadlineFormatted, Integer taskId) {
        if (user == null) return;
        Notification notif = NotificationFactory.createDeadlineNotification(
                user, taskTitle, deadlineFormatted, taskId);
        notifyObservers(List.of(notif));
    }


    public List<Notification> getNotificationsForUser(Integer userId) {
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public Notification markAsRead(Integer notificationId, Integer currentUserId) {
        Notification notif = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy thông báo ID: " + notificationId));

        if (!notif.getUser().getId().equals(currentUserId)) {
            throw new RuntimeException("Bạn không có quyền thao tác với thông báo này!");
        }
        notif.setRead(true);
        return notificationRepository.save(notif);
    }

    public void deleteNotification(Integer notificationId, Integer currentUserId) {
        Notification notif = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy thông báo ID: " + notificationId));

        if (!notif.getUser().getId().equals(currentUserId)) {
            throw new RuntimeException("Bạn không có quyền xóa thông báo này!");
        }
        notificationRepository.delete(notif);
    }

    public void markAllAsRead(Integer userId) {
        List<Notification> unread = notificationRepository
                .findByUserIdAndReadFalse(userId);
        unread.forEach(n -> n.setRead(true));
        notificationRepository.saveAll(unread);
    }


    private Set<User> collectProjectRecipients(Project project) {
        Set<User> recipients = new HashSet<>();
        if (project.getOwner() != null) recipients.add(project.getOwner());
        if (project.getProjectMembers() != null) {
            project.getProjectMembers().forEach(pm -> recipients.add(pm.getUser()));
        }
        // Thêm admin
        userRepository.findByRole(User.Role.ADMIN).forEach(recipients::add);
        return recipients;
    }
}