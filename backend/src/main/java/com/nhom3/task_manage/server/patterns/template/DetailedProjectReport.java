package com.nhom3.task_manage.server.patterns.template;

import com.nhom3.task_manage.server.models.entity.Project;
import com.nhom3.task_manage.server.models.entity.Task;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;


@Component("detailedReport")
public class DetailedProjectReport extends ProjectReportTemplate {

    @Override
    protected boolean includeCanceledTasks() { return true; }

    @Override
    protected List<Task> collectTasks(Project project) {
        return project.getTasks();
    }

    @Override
    protected Map<String, Object> processData(List<Task> tasks) {
        Map<String, List<String>> grouped = tasks.stream()
                .collect(Collectors.groupingBy(
                        t -> t.getStatus().name(),
                        Collectors.mapping(Task::getTitle, Collectors.toList())
                ));

        List<String> overdue = tasks.stream()
                .filter(t -> t.getDeadline() != null
                        && t.getDeadline().isBefore(LocalDateTime.now())
                        && t.getStatus() != Task.Status.DONE
                        && t.getStatus() != Task.Status.CANCEL)
                .map(Task::getTitle)
                .collect(Collectors.toList());

        return Map.of("groupedByStatus", grouped, "overdueTaskTitles", overdue);
    }

    @Override
    protected Map<String, Object> formatOutput(Project project, Map<String, Object> processed) {
        int memberCount = project.getProjectMembers() == null
                ? 0 : project.getProjectMembers().size();
        return Map.of(
                "details",     processed,
                "ownerName",   project.getOwner() != null ? project.getOwner().getFullName() : "N/A",
                "memberCount", memberCount + 1,
                "startDate",   project.getStartDate() != null ? project.getStartDate().toString() : "Chưa đặt",
                "endDate",     project.getEndDate()   != null ? project.getEndDate().toString()   : "Chưa đặt",
                "note",        "Báo cáo chi tiết – toàn bộ task và thành viên"
        );
    }

    @Override
    protected String getReportType() { return "DETAILED"; }
}