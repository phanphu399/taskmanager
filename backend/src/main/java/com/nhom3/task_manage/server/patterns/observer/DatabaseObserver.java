package com.nhom3.task_manage.server.patterns.observer;


import com.nhom3.task_manage.server.models.entity.Notification;
import com.nhom3.task_manage.server.models.entity.User;
import com.nhom3.task_manage.server.repositories.NotificationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.stream.Collectors;@Component
@Slf4j
@RequiredArgsConstructor
class DatabaseObserver implements Observer {

    private final NotificationRepository notificationRepository;

    @Override
    @Async
    public void onNotify(List<Notification> notifications) {
        if (notifications == null || notifications.isEmpty()) return;
        try {
            notificationRepository.saveAll(notifications);
            log.info("[DatabaseObserver][Async] Đã lưu {} thông báo vào DB (thread: {})",
                    notifications.size(), Thread.currentThread().getName());
        } catch (Exception e) {
            log.error("[DatabaseObserver] Lỗi khi lưu thông báo: {}", e.getMessage());
        }
    }
}