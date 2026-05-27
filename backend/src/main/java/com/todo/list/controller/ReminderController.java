package com.todo.list.controller;

import com.todo.list.domain.Reminder;
import com.todo.list.service.ReminderService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/reminders")
@CrossOrigin
public class ReminderController {

    private final ReminderService reminderService;

    public ReminderController(ReminderService reminderService) {
        this.reminderService = reminderService;
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getUserReminders(@PathVariable Long userId) {
        java.util.List<Reminder> reminders = reminderService.getUserReminders(userId);
        return ResponseEntity.ok(reminders);
    }

    @GetMapping("/user/{userId}/upcoming")
    public ResponseEntity<?> getUpcomingReminders(@PathVariable Long userId) {
        java.util.List<Reminder> reminders = reminderService.getUpcomingReminders(userId);
        return ResponseEntity.ok(reminders);
    }

    @PostMapping("/user/{userId}")
    public ResponseEntity<?> createReminder(
            @PathVariable Long userId,
            @RequestBody Map<String, Object> request) {
        String title = (String) request.get("title");
        String description = (String) request.get("description");
        String reminderTime = (String) request.get("reminderTime");
        Integer priority = request.get("priority") != null ? (Integer) request.get("priority") : 0;

        Reminder created = reminderService.createReminder(userId, title, description, reminderTime, priority);
        if (created == null) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("Failed to create reminder");
        }
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{reminderId}/user/{userId}")
    public ResponseEntity<?> updateReminder(
            @PathVariable Long reminderId,
            @PathVariable Long userId,
            @RequestBody Map<String, Object> request) {
        String title = (String) request.get("title");
        String description = (String) request.get("description");
        String reminderTime = (String) request.get("reminderTime");
        Boolean isCompleted = request.get("isCompleted") != null ? (Boolean) request.get("isCompleted") : null;
        Integer priority = request.get("priority") != null ? (Integer) request.get("priority") : null;

        Reminder updated = reminderService.updateReminder(userId, reminderId, title, description, reminderTime, isCompleted, priority);
        if (updated == null) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("Failed to update reminder");
        }
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{reminderId}/user/{userId}")
    public ResponseEntity<?> deleteReminder(
            @PathVariable Long reminderId,
            @PathVariable Long userId) {
        boolean deleted = reminderService.deleteReminder(userId, reminderId);
        if (!deleted) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("Failed to delete reminder");
        }
        return ResponseEntity.ok("Reminder deleted successfully");
    }
}

