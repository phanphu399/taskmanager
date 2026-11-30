package com.nhom3.task_manage.server.models.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "notifications")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Notification {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(nullable = false)
    private String message;


    @Column(name = "type")
    private String type;


    @Column(name = "reference_id")
    private Integer referenceId;


    @Column(name = "reference_name")
    private String referenceName;



    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }

    @ManyToOne
    @JoinColumn(name = "user_id")
    private User user;

    @Column(name = "is_read", columnDefinition = "boolean default false")
    @Builder.Default
    private boolean read = false;


}