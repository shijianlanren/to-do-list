package com.todo.list.service;

import com.todo.list.domain.UserSettings;

public interface UserSettingsService {

    UserSettings getUserSettings(Long userId);

    UserSettings updateUserSettings(Long userId, Boolean dailyNotificationEnabled, String dailyNotificationTime);
}

