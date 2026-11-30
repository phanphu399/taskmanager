package com.nhom3.task_manage.server.patterns.strategy;

import com.nhom3.task_manage.server.models.entity.Task;
import com.nhom3.task_manage.server.models.entity.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@DisplayName("Task Filter Strategy Tests")
class TaskFilterStrategyTest {

    private List<Task> sampleTasks;
    private User user1;
    private User user2;

    @BeforeEach
    void setUp() {
        user1 = User.builder().id(1).username("alice").build();
        user2 = User.builder().id(2).username("bob").build();

        sampleTasks = new ArrayList<>();

        // Task 1: TO_DO, HIGH, Due in 2 days, Assigned to user1
        sampleTasks.add(Task.builder()
                .id(1)
                .title("Task 1")
                .status(Task.Status.TO_DO)
                .priority(Task.Priority.HIGH)
                .deadline(LocalDateTime.now().plusDays(2))
                .assignedTo(user1)
                .build());

        // Task 2: IN_PROGRESS, URGENT, Due in 5 days, Assigned to user2
        sampleTasks.add(Task.builder()
                .id(2)
                .title("Task 2")
                .status(Task.Status.IN_PROGRESS)
                .priority(Task.Priority.URGENT)
                .deadline(LocalDateTime.now().plusDays(5))
                .assignedTo(user2)
                .build());

        // Task 3: DONE, HIGH, Due 2 days ago, Assigned to user1
        sampleTasks.add(Task.builder()
                .id(3)
                .title("Task 3")
                .status(Task.Status.DONE)
                .priority(Task.Priority.HIGH)
                .deadline(LocalDateTime.now().minusDays(2))
                .assignedTo(user1)
                .build());

        // Task 4: TO_DO, LOW, Overdue 3 days ago, Unassigned
        sampleTasks.add(Task.builder()
                .id(4)
                .title("Task 4")
                .status(Task.Status.TO_DO)
                .priority(Task.Priority.LOW)
                .deadline(LocalDateTime.now().minusDays(3))
                .assignedTo(null)
                .build());
    }

    @Test
    @DisplayName("StatusFilterStrategy: Should filter tasks by TO_DO status")
    void testFilterByTodoStatus() {
        TaskFilterStrategy strategy = new StatusFilterStrategy(Task.Status.TO_DO);
        List<Task> result = strategy.filter(sampleTasks);

        assertEquals(2, result.size());
        assertTrue(result.stream().allMatch(t -> t.getStatus() == Task.Status.TO_DO));
        assertTrue(strategy.getStrategyName().contains("TO_DO"));
    }

    @Test
    @DisplayName("StatusFilterStrategy: Should filter tasks by DONE status")
    void testFilterByDoneStatus() {
        TaskFilterStrategy strategy = new StatusFilterStrategy(Task.Status.DONE);
        List<Task> result = strategy.filter(sampleTasks);

        assertEquals(1, result.size());
        assertEquals("Task 3", result.get(0).getTitle());
    }

    @Test
    @DisplayName("PriorityFilterStrategy: Should filter tasks by HIGH priority")
    void testFilterByHighPriority() {
        TaskFilterStrategy strategy = new PriorityFilterStrategy(Task.Priority.HIGH);
        List<Task> result = strategy.filter(sampleTasks);

        assertEquals(2, result.size());
        assertTrue(result.stream().allMatch(t -> t.getPriority() == Task.Priority.HIGH));
    }

    @Test
    @DisplayName("PriorityFilterStrategy: Should return empty list when no task matches priority")
    void testFilterByMediumPriorityEmpty() {
        TaskFilterStrategy strategy = new PriorityFilterStrategy(Task.Priority.MEDIUM);
        List<Task> result = strategy.filter(sampleTasks);

        assertTrue(result.isEmpty());
    }

    @Test
    @DisplayName("AssignedToFilterStrategy: Should filter tasks assigned to a specific user")
    void testFilterByAssignedUser() {
        TaskFilterStrategy strategy = new AssignedToFilterStrategy(1);
        List<Task> result = strategy.filter(sampleTasks);

        assertEquals(2, result.size());
        assertTrue(result.stream().allMatch(t -> t.getAssignedTo() != null && t.getAssignedTo().getId().equals(1)));
        assertEquals("AssignedToFilter[userId=1]", strategy.getStrategyName());
    }

    @Test
    @DisplayName("AssignedToFilterStrategy: Should ignore unassigned tasks")
    void testFilterByAssignedUserIgnoresUnassigned() {
        TaskFilterStrategy strategy = new AssignedToFilterStrategy(999);
        List<Task> result = strategy.filter(sampleTasks);

        assertTrue(result.isEmpty());
    }

    @Test
    @DisplayName("DeadlineFilterStrategy: Should filter upcoming tasks within specified days")
    void testFilterUpcomingTasksWithinWindow() {
        TaskFilterStrategy strategy = new DeadlineFilterStrategy(3);
        List<Task> result = strategy.filter(sampleTasks);

        // Only Task 1 is within next 3 days and not DONE/CANCEL
        assertEquals(1, result.size());
        assertEquals("Task 1", result.get(0).getTitle());
    }

    @Test
    @DisplayName("DeadlineFilterStrategy: Should exclude DONE tasks even if deadline matches")
    void testFilterDeadlineExcludesDoneTasks() {
        // Give Task 3 an upcoming deadline
        sampleTasks.get(2).setDeadline(LocalDateTime.now().plusDays(1));

        TaskFilterStrategy strategy = new DeadlineFilterStrategy(3);
        List<Task> result = strategy.filter(sampleTasks);

        // Task 3 is DONE, so it should not be included
        assertFalse(result.stream().anyMatch(t -> t.getStatus() == Task.Status.DONE));
    }

    @Test
    @DisplayName("OverdueFilterStrategy: Should filter tasks past deadline that are not completed")
    void testFilterOverdueTasks() {
        TaskFilterStrategy strategy = new OverdueFilterStrategy();
        List<Task> result = strategy.filter(sampleTasks);

        // Task 3 is overdue but DONE -> excluded
        // Task 4 is overdue and TO_DO -> included
        assertEquals(1, result.size());
        assertEquals("Task 4", result.get(0).getTitle());
        assertEquals("OverdueFilter", strategy.getStrategyName());
    }
}
