package com.nhom3.task_manage.server.patterns.strategy;

import com.nhom3.task_manage.server.models.entity.Task;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;
public class DeadlineFilterStrategy implements TaskFilterStrategy {

    private final int daysAhead; // Số ngày sắp tới

    public DeadlineFilterStrategy(int daysAhead) {
        this.daysAhead = daysAhead;
    }

    @Override
    public List<Task> filter(List<Task> tasks) {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime limit = now.plusDays(daysAhead);

        return tasks.stream()
                .filter(t -> t.getDeadline() != null
                        && t.getDeadline().isAfter(now)
                        && t.getDeadline().isBefore(limit)
                        && t.getStatus() != Task.Status.DONE
                        && t.getStatus() != Task.Status.CANCEL)
                .collect(Collectors.toList());
    }

    @Override
    public String getStrategyName() {
        return "DeadlineFilter[next " + daysAhead + " days]";
    }
}