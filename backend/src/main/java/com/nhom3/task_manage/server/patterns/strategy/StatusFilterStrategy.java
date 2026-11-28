package com.nhom3.task_manage.server.patterns.strategy;
import com.nhom3.task_manage.server.models.entity.Task;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;
public class StatusFilterStrategy implements TaskFilterStrategy {

    private final Task.Status targetStatus;

    public StatusFilterStrategy(Task.Status targetStatus) {
        this.targetStatus = targetStatus;
    }

    @Override
    public List<Task> filter(List<Task> tasks) {
        return tasks.stream()
                .filter(t -> t.getStatus() == targetStatus)
                .collect(Collectors.toList());
    }

    @Override
    public String getStrategyName() {
        return "StatusFilter[" + targetStatus + "]";
    }
}
