package com.nhom3.task_manage.server.repositories;

import com.nhom3.task_manage.server.models.entity.Task;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface TaskRepository extends JpaRepository<Task, Integer> {

    List<Task> findByTitleContainingIgnoreCase(String title);

    List<Task> findByProjectId(Integer projectId);

    List<Task> findByAssignedToId(Integer userId);

    @Query("SELECT t FROM Task t WHERE t.deadline BETWEEN :from AND :to AND t.status NOT IN :excludedStatuses")
    List<Task> findByDeadlineBetweenAndStatusNotIn(
            @Param("from") LocalDateTime from,
            @Param("to") LocalDateTime to,
            @Param("excludedStatuses") List<Task.Status> excludedStatuses);

    @Query("SELECT t FROM Task t WHERE t.deadline < :now AND t.status NOT IN :excludedStatuses")
    List<Task> findByDeadlineBeforeAndStatusNotIn(
            @Param("now") LocalDateTime now,
            @Param("excludedStatuses") List<Task.Status> excludedStatuses);

    long countByStatus(Task.Status status);

    @Query("SELECT COUNT(t) FROM Task t WHERE t.deadline < :now AND t.status NOT IN ('DONE', 'CANCEL')")
    long countOverdueTasks(@Param("now") LocalDateTime now);

    List<Task> findByTitleContaining(String t);
}