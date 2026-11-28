package com.nhom3.task_manage.server.patterns.template;

import com.nhom3.task_manage.server.models.entity.Project;
import com.nhom3.task_manage.server.models.entity.Task;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Component("summaryReport")
public class SummaryProjectReport extends ProjectReportTemplate {

    @Override
    protected List<Task> collectTasks(Project project) {
        return project.getTasks().stream()
                .filter(t -> t.getStatus() != Task.Status.CANCEL)
                .collect(Collectors.toList());
    }

    @Override
    protected Map<String, Object> processData(List<Task> tasks) {
        long done       = tasks.stream().filter(t -> t.getStatus() == Task.Status.DONE).count();
        long inProgress = tasks.stream().filter(t -> t.getStatus() == Task.Status.IN_PROGRESS).count();
        long todo       = tasks.stream().filter(t -> t.getStatus() == Task.Status.TO_DO).count();
        long inReview   = tasks.stream().filter(t -> t.getStatus() == Task.Status.IN_REVIEW).count();
        double rate     = tasks.isEmpty() ? 0 :
                Math.round(done * 100.0 / tasks.size() * 10.0) / 10.0;

        return Map.of(
                "total",          tasks.size(),
                "done",           done,
                "inProgress",     inProgress,
                "todo",           todo,
                "inReview",       inReview,
                "completionRate", rate
        );
    }

    @Override
    protected Map<String, Object> formatOutput(Project project, Map<String, Object> processed) {
        return Map.of(
                "summary",         processed,
                "projectStatus",   project.getStatus().name(),
                "projectPriority", project.getPriority().name(),
                "note",            "Báo cáo tóm tắt – số liệu tổng quan"
        );
    }

    @Override
    protected String getReportType() { return "SUMMARY"; }
}