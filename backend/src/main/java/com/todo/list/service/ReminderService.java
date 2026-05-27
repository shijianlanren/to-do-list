package com.todo.list.service;

import com.todo.list.domain.Reminder;

import java.util.List;

public interface ReminderService {

    List<Reminder> getUserReminders(Long userId);

    Reminder createReminder(Long userId, String title, String description, String reminderTime, Integer priority);

    Reminder updateReminder(Long userId, Long reminderId, String title, String description, String reminderTime, Boolean isCompleted, Integer priority);

    boolean deleteReminder(Long userId, Long reminderId);

    List<Reminder> getUpcomingReminders(Long userId);
}

