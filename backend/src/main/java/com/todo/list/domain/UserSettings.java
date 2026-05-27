package com.todo.list.domain;

import lombok.Data;

import java.time.LocalDateTime;
import java.time.LocalTime;

@Data
public class UserSettings {
    private Long id;
    private Long userId;
    private Boolean dailyNotificationEnabled;
    private LocalTime dailyNotificationTime;
    private LocalDateTime updatedAt;
}

