package com.nhom3.task_manage.server.patterns.observer;

import com.nhom3.task_manage.server.models.entity.Notification;
import com.nhom3.task_manage.server.models.entity.User;
import com.nhom3.task_manage.server.repositories.NotificationRepository;
import com.nhom3.task_manage.server.repositories.UserRepository;
import com.nhom3.task_manage.server.services.NotificationService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("Observer Pattern Tests")
class ObserverPatternTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private NotificationRepository notificationRepository;

    @Mock
    private Observer mockObserver;

    @Test
    @DisplayName("NotificationService: Should notify attached observers when events fire")
    void testNotifyObservers() {
        NotificationService service = new NotificationService(userRepository, notificationRepository, mockObserver);

        List<Notification> notifications = new ArrayList<>();
        notifications.add(Notification.builder().message("Test Alert").build());

        service.notifyObservers(notifications);

        verify(mockObserver, times(1)).onNotify(notifications);
    }

    @Test
    @DisplayName("NotificationService: Should not notify detached observers")
    void testDetachObserver() {
        NotificationService service = new NotificationService(userRepository, notificationRepository, mockObserver);

        service.detach(mockObserver);

        List<Notification> notifications = new ArrayList<>();
        notifications.add(Notification.builder().message("Test Alert 2").build());

        service.notifyObservers(notifications);

        verify(mockObserver, never()).onNotify(notifications);
    }
}
