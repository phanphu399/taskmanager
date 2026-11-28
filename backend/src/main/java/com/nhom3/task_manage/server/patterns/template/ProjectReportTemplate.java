package com.nhom3.task_manage.server.patterns.template;

import com.nhom3.task_manage.server.models.entity.Project;
import com.nhom3.task_manage.server.models.entity.Task;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public abstract class ProjectReportTemplate {

    public final ProjectReport generate(Project project) {
        List<Task> tasks              = collectTasks(project);
        Map<String, Object> processed = processData(tasks);
        Map<String, Object> formatted = formatOutput(project, processed);

        return ProjectReport.builder()
                .reportType(getReportType())
                .projectName(project.getName())
                .generatedAt(LocalDateTime.now())
                .content(formatted)
                .build();
    }

    protected abstract List<Task> collectTasks(Project project);
    protected abstract Map<String, Object> processData(List<Task> tasks);
    protected abstract Map<String, Object> formatOutput(Project project, Map<String, Object> processed);
    protected abstract String getReportType();
    protected boolean includeCanceledTasks() { return false; }
}