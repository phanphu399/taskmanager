package com.nhom3.task_manage.server.patterns.template;

import com.nhom3.task_manage.server.models.entity.Project;
import com.nhom3.task_manage.server.models.entity.ProjectMember;
import com.nhom3.task_manage.server.models.entity.Task;
import com.nhom3.task_manage.server.models.entity.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

@DisplayName("Project Report Template Method Pattern Tests")
class ProjectReportTemplateTest {

    private Project testProject;
    private User owner;

    @BeforeEach
    void setUp() {
        owner = User.builder().id(1).fullName("Project Lead").username("lead").build();

        List<Task> tasks = new ArrayList<>();
        tasks.add(Task.builder().id(1).title("Design DB").status(Task.Status.DONE).build());
        tasks.add(Task.builder().id(2).title("Implement Auth").status(Task.Status.DONE).build());
        tasks.add(Task.builder().id(3).title("Develop UI").status(Task.Status.IN_PROGRESS).build());
        tasks.add(Task.builder().id(4).title("Write Tests").status(Task.Status.TO_DO).build());
        tasks.add(Task.builder().id(5).title("Old Feature").status(Task.Status.CANCEL).build());
        tasks.add(Task.builder()
                .id(6)
                .title("Overdue Review")
                .status(Task.Status.IN_REVIEW)
                .deadline(LocalDateTime.now().minusDays(1))
                .build());

        List<ProjectMember> members = new ArrayList<>();
        members.add(ProjectMember.builder().id(1).build());

        testProject = Project.builder()
                .id(10)
                .name("Task Management Pro")
                .owner(owner)
                .status(Project.ProjectStatus.ACTIVE)
                .priority(Project.ProjectPriority.HIGH)
                .startDate(LocalDate.of(2025, 1, 1))
                .endDate(LocalDate.of(2025, 6, 30))
                .tasks(tasks)
                .projectMembers(members)
                .build();
    }

    @Test
    @DisplayName("SummaryProjectReport: Should calculate correct metrics and exclude canceled tasks")
    void testSummaryReportCalculation() {
        SummaryProjectReport reporter = new SummaryProjectReport();
        ProjectReport report = reporter.generate(testProject);

        assertNotNull(report);
        assertEquals("SUMMARY", report.getReportType());
        assertEquals("Task Management Pro", report.getProjectName());

        Map<String, Object> content = report.getContent();
        assertNotNull(content);
        assertEquals("ACTIVE", content.get("projectStatus"));

        @SuppressWarnings("unchecked")
        Map<String, Object> summary = (Map<String, Object>) content.get("summary");
        assertNotNull(summary);

        // 6 total tasks, 1 CANCEL is excluded -> 5 tasks
        assertEquals(5, summary.get("total"));
        assertEquals(2L, summary.get("done"));
        assertEquals(1L, summary.get("inProgress"));
        assertEquals(1L, summary.get("todo"));
        assertEquals(1L, summary.get("inReview"));

        // Completion rate: 2 / 5 = 40.0%
        assertEquals(40.0, summary.get("completionRate"));
    }

    @Test
    @DisplayName("DetailedProjectReport: Should group all tasks including canceled and flag overdue")
    void testDetailedReportCalculation() {
        DetailedProjectReport reporter = new DetailedProjectReport();
        ProjectReport report = reporter.generate(testProject);

        assertNotNull(report);
        assertEquals("DETAILED", report.getReportType());

        Map<String, Object> content = report.getContent();
        assertEquals("Project Lead", content.get("ownerName"));
        assertEquals(2, content.get("memberCount")); // 1 member + 1 owner

        @SuppressWarnings("unchecked")
        Map<String, Object> details = (Map<String, Object>) content.get("details");
        assertNotNull(details);

        @SuppressWarnings("unchecked")
        List<String> overdue = (List<String>) details.get("overdueTaskTitles");
        assertTrue(overdue.contains("Overdue Review"));
    }
}
