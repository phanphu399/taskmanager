package com.nhom3.task_manage.server.patterns.strategy;
import com.nhom3.task_manage.server.models.entity.Task;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;public class PriorityFilterStrategy implements TaskFilterStrategy {

    private final Task.Priority targetPriority;

    public PriorityFilterStrategy(Task.Priority targetPriority) {
        this.targetPriority = targetPriority;
    }

    @Override
    public List<Task> filter(List<Task> tasks) {
        return tasks.stream()
                .filter(t -> t.getPriority() == targetPriority)
                .collect(Collectors.toList());
    }

    @Override
    public String getStrategyName() {
        return "PriorityFilter[" + targetPriority + "]";
    }
}

