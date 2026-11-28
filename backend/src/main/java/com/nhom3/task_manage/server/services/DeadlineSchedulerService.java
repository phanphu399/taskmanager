package com.nhom3.task_manage.server.services;

import com.nhom3.task_manage.server.models.entity.Task;
import com.nhom3.task_manage.server.models.entity.User;
import com.nhom3.task_manage.server.repositories.TaskRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
@Slf4j
@RequiredArgsConstructor
public class DeadlineSchedulerService {

    private final TaskRepository      taskRepository;
    private final NotificationService notificationService;

    private static final DateTimeFormatter FMT = DateTimeFormatter.ofPattern("HH:mm, dd/MM/yyyy");

    @Scheduled(cron = "0 0 8 * * *")
    public void checkUpcomingDeadlines() {
        log.info("[Scheduler] Kiểm tra deadline sắp đến...");
        processUpcomingDeadlines();
    }

    @Async
    public void processUpcomingDeadlines() {
        LocalDateTime now   = LocalDateTime.now();
        LocalDateTime limit = now.plusHours(24);

        List<Task> upcoming = taskRepository.findByDeadlineBetweenAndStatusNotIn(
                now, limit,
                List.of(Task.Status.DONE, Task.Status.CANCEL));

        for (Task task : upcoming) {
            User assignee = task.getAssignedTo();
            if (assignee == null) continue;

            String deadlineStr = task.getDeadline().format(FMT);
            notificationService.notifyDeadline(
                    assignee,
                    task.getTitle(),
                    String.format("Công việc \"%s\" sẽ đến hạn lúc %s. Hãy hoàn thành trước thời hạn!",
                            task.getTitle(), deadlineStr),
                    task.getId()
            );
        }

        if (!upcoming.isEmpty())
            log.info("[Scheduler] Đã gửi {} nhắc nhở deadline (thread: {})",
                    upcoming.size(), Thread.currentThread().getName());
    }

    @Scheduled(cron = "0 0 9 * * *")
    public void checkOverdueTasks() {
        log.info("[Scheduler] Kiểm tra task quá hạn...");
        processOverdueTasks();
    }

    @Async
    public void processOverdueTasks() {
        List<Task> overdue = taskRepository.findByDeadlineBeforeAndStatusNotIn(
                LocalDateTime.now(),
                List.of(Task.Status.DONE, Task.Status.CANCEL));

        for (Task task : overdue) {
            User assignee = task.getAssignedTo();
            if (assignee == null) continue;

            String deadlineStr = task.getDeadline().format(FMT);
            notificationService.notifyDeadline(
                    assignee,
                    task.getTitle(),
                    String.format("Công việc \"%s\" đã quá hạn từ %s. Vui lòng cập nhật trạng thái hoặc liên hệ Trưởng dự án.",
                            task.getTitle(), deadlineStr),
                    task.getId()
            );
        }
    }
}