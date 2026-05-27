package com.todo.list.service.impl;

import com.todo.list.domain.Reminder;
import com.todo.list.mapper.ReminderMapper;
import com.todo.list.service.ReminderService;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

@Service
public class ReminderServiceImpl implements ReminderService {

    private final ReminderMapper reminderMapper;

    public ReminderServiceImpl(ReminderMapper reminderMapper) {
        this.reminderMapper = reminderMapper;
    }

    @Override
    public List<Reminder> getUserReminders(Long userId) {
        if (userId == null) {
            return new ArrayList<>();
        }
        return reminderMapper.findByUserId(userId);
    }

    @Override
    public Reminder createReminder(Long userId, String title, String description, String reminderTime, Integer priority) {
        if (userId == null || !StringUtils.hasText(title) || !StringUtils.hasText(reminderTime)) {
            return null;
        }
        Reminder reminder = new Reminder();
        reminder.setUserId(userId);
        reminder.setTitle(title);
        reminder.setDescription(description);
        reminder.setIsCompleted(false);
        reminder.setPriority(priority != null ? priority : 0);
        try {
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");
            reminder.setReminderTime(LocalDateTime.parse(reminderTime, formatter));
        } catch (Exception e) {
            try {
                DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm");
                reminder.setReminderTime(LocalDateTime.parse(reminderTime, formatter));
            } catch (Exception ex) {
                return null;
            }
        }
        int inserted = reminderMapper.insertReminder(reminder);
        if (inserted > 0) {
            return reminder;
        }
        return null;
    }

    @Override
    public Reminder updateReminder(Long userId, Long reminderId, String title, String description, String reminderTime, Boolean isCompleted, Integer priority) {
        if (userId == null || reminderId == null) {
            return null;
        }
        Reminder reminder = reminderMapper.findById(reminderId);
        if (reminder == null || !userId.equals(reminder.getUserId())) {
            return null;
        }
        if (StringUtils.hasText(title)) {
            reminder.setTitle(title);
        }
        if (description != null) {
            reminder.setDescription(description);
        }
        if (StringUtils.hasText(reminderTime)) {
            try {
                DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");
                reminder.setReminderTime(LocalDateTime.parse(reminderTime, formatter));
            } catch (Exception e) {
                try {
                    DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm");
                    reminder.setReminderTime(LocalDateTime.parse(reminderTime, formatter));
                } catch (Exception ex) {
                    // Ignore parsing errors
                }
            }
        }
        if (isCompleted != null) {
            reminder.setIsCompleted(isCompleted);
        }
        if (priority != null) {
            reminder.setPriority(priority);
        }
        int updated = reminderMapper.updateReminder(reminder);
        if (updated > 0) {
            return reminderMapper.findById(reminderId);
        }
        return null;
    }

    @Override
    public boolean deleteReminder(Long userId, Long reminderId) {
        if (userId == null || reminderId == null) {
            return false;
        }
        int deleted = reminderMapper.deleteById(reminderId, userId);
        return deleted > 0;
    }

    @Override
    public List<Reminder> getUpcomingReminders(Long userId) {
        if (userId == null) {
            return new ArrayList<>();
        }
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime endTime = now.plusHours(24);
        return reminderMapper.findUpcomingReminders(userId, now, endTime);
    }
}

