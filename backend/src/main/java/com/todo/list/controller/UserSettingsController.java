package com.todo.list.controller;

import com.todo.list.domain.UserSettings;
import com.todo.list.service.UserSettingsService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/settings")
@CrossOrigin
public class UserSettingsController {

    private final UserSettingsService userSettingsService;

    public UserSettingsController(UserSettingsService userSettingsService) {
        this.userSettingsService = userSettingsService;
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getUserSettings(@PathVariable Long userId) {
        UserSettings settings = userSettingsService.getUserSettings(userId);
        if (settings == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Settings not found");
        }
        return ResponseEntity.ok(settings);
    }

    @PutMapping("/user/{userId}")
    public ResponseEntity<?> updateUserSettings(
            @PathVariable Long userId,
            @RequestBody Map<String, Object> request) {
        Boolean dailyNotificationEnabled = request.get("dailyNotificationEnabled") != null ?
                (Boolean) request.get("dailyNotificationEnabled") : null;
        String dailyNotificationTime = (String) request.get("dailyNotificationTime");

        UserSettings updated = userSettingsService.updateUserSettings(userId, dailyNotificationEnabled, dailyNotificationTime);
        if (updated == null) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("Failed to update settings");
        }
        return ResponseEntity.ok(updated);
    }
}

