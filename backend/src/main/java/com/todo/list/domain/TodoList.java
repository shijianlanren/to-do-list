package com.todo.list.domain;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class TodoList {
    private Long id;
    private String name;
    private String icon;
    private String color;
    private Long userId;
    private Boolean isSystemDefault;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}

