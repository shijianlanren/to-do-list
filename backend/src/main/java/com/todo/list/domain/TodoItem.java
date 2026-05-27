package com.todo.list.domain;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class TodoItem {
    private Long id;
    private Long listId;
    private Long userId;
    private String title;
    private String description;
    private Boolean isCompleted;
    private Boolean isStarred;
    private Integer priority;
    private LocalDateTime dueDate;
    private LocalDateTime completedAt;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}

