package com.nhom3.task_manage.server.patterns.template;


import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProjectReport {
    private String reportType;
    private String projectName;
    private LocalDateTime generatedAt;
    private Map<String, Object> content;
}
