package com.nhom3.task_manage.server.patterns.observer;
import com.nhom3.task_manage.server.models.entity.Notification;
import com.nhom3.task_manage.server.models.entity.User;
import com.nhom3.task_manage.server.repositories.NotificationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import java.util.List;
import java.util.stream.Collectors;
public interface Observer {
    void onNotify(List<Notification> notifications);
}