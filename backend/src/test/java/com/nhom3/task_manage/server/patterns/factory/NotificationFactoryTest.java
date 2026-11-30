package com.nhom3.task_manage.server.patterns.factory;

import com.nhom3.task_manage.server.models.entity.Notification;
import com.nhom3.task_manage.server.models.entity.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

@DisplayName("Notification Factory Tests")
class NotificationFactoryTest {

    private User recipient;

    @BeforeEach
    void setUp() {
        recipient = User.builder()
                .id(10)
                .username("testuser")
                .fullName("Test User")
                .email("test@example.com")
                .build();
    }

    @Test
    @DisplayName("Factory: Create Project Notification with correct type and metadata")
    void testCreateProjectNotification() {
        Notification notification = NotificationFactory.createProjectNotification(
                recipient, "You were added to project Alpha", 101, "Alpha Project"
        );

        assertNotNull(notification);
        assertEquals(recipient, notification.getUser());
        assertEquals("You were added to project Alpha", notification.getMessage());
        assertEquals(NotificationFactory.TYPE_PROJECT, notification.getType());
        assertEquals(101, notification.getReferenceId());
        assertEquals("Alpha Project", notification.getReferenceName());
        assertFalse(notification.isRead());
    }

    @Test
    @DisplayName("Factory: Create Task Notification with correct attributes")
    void testCreateTaskNotification() {
        Notification notification = NotificationFactory.createTaskNotification(
                recipient, "You have been assigned to Fix Bug #42", 42, "Fix Bug #42"
        );

        assertNotNull(notification);
        assertEquals(recipient, notification.getUser());
        assertEquals(NotificationFactory.TYPE_TASK, notification.getType());
        assertEquals(42, notification.getReferenceId());
        assertEquals("Fix Bug #42", notification.getReferenceName());
        assertFalse(notification.isRead());
    }

    @Test
    @DisplayName("Factory: Create System Notification without reference IDs")
    void testCreateSystemNotification() {
        Notification notification = NotificationFactory.createSystemNotification(
                recipient, "System maintenance scheduled tonight"
        );

        assertNotNull(notification);
        assertEquals(recipient, notification.getUser());
        assertEquals(NotificationFactory.TYPE_SYSTEM, notification.getType());
        assertNull(notification.getReferenceId());
        assertNull(notification.getReferenceName());
        assertFalse(notification.isRead());
    }

    @Test
    @DisplayName("Factory: Create Deadline Notification formatting warning text")
    void testCreateDeadlineNotification() {
        Notification notification = NotificationFactory.createDeadlineNotification(
                recipient, "Deploy v1.0", "Tomorrow 5PM", 99
        );

        assertNotNull(notification);
        assertEquals(recipient, notification.getUser());
        assertEquals(NotificationFactory.TYPE_DEADLINE, notification.getType());
        assertEquals(99, notification.getReferenceId());
        assertTrue(notification.getMessage().contains("Deploy v1.0"));
        assertTrue(notification.getMessage().contains("Tomorrow 5PM"));
        assertFalse(notification.isRead());
    }
}
