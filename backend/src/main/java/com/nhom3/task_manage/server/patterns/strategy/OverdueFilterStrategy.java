package com.nhom3.task_manage.server.patterns.strategy;
import com.nhom3.task_manage.server.models.entity.Task;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;public class OverdueFilterStrategy implements TaskFilterStrategy {

    @Override
    public List<Task> filter(List<Task> tasks) {
        LocalDateTime now = LocalDateTime.now();
        return tasks.stream()
                .filter(t -> t.getDeadline() != null
                        && t.getDeadline().isBefore(now)
                        && t.getStatus() != Task.Status.DONE
                        && t.getStatus() != Task.Status.CANCEL)
                .collect(Collectors.toList());
    }

    @Override
    public String getStrategyName() {
        return "OverdueFilter";
    }
}
