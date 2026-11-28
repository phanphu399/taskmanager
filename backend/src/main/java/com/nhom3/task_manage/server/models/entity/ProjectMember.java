package com.nhom3.task_manage.server.models.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "project_members")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProjectMember {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "user_id")
    @JsonIgnoreProperties({"password", "ownedProjects", "projectMemberships", "assignedTasks"})
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "project_id")
    @JsonIgnoreProperties({"projectMembers", "tasks", "owner"})
    private Project project;

    @Builder.Default
    @Enumerated(EnumType.STRING)
    private ProjectRole projectRole = ProjectRole.MEMBER;

    public enum ProjectRole { MANAGER, MEMBER, VIEWER }
}