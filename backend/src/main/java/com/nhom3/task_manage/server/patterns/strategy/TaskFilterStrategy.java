package com.nhom3.task_manage.server.patterns.strategy;
import com.nhom3.task_manage.server.models.entity.Task;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;
public interface TaskFilterStrategy {
    List<Task> filter(List<Task> tasks);
    String getStrategyName();
}