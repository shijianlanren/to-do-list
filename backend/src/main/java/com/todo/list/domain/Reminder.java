package com.todo.list.domain;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class Reminder {
    private Long id;
    private Long userId;
    private String title;
    private String description;
    private LocalDateTime reminderTime;
    private Boolean isCompleted;
    private Integer priority;
    private String notificationId;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}

