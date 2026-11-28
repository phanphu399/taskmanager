package com.nhom3.task_manage.server.patterns.strategy;
import com.nhom3.task_manage.server.models.entity.Task;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;public class AssignedToFilterStrategy implements TaskFilterStrategy {

    private final Integer userId;

    public AssignedToFilterStrategy(Integer userId) {
        this.userId = userId;
    }

    @Override
    public List<Task> filter(List<Task> tasks) {
        return tasks.stream()
                .filter(t -> t.getAssignedTo() != null
                        && t.getAssignedTo().getId().equals(userId))
                .collect(Collectors.toList());
    }

    @Override
    public String getStrategyName() {
        return "AssignedToFilter[userId=" + userId + "]";
    }
}
