package com.todo.list.service.impl;

import com.todo.list.domain.UserSettings;
import com.todo.list.mapper.UserSettingsMapper;
import com.todo.list.service.UserSettingsService;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.time.LocalTime;
import java.time.format.DateTimeFormatter;

@Service
public class UserSettingsServiceImpl implements UserSettingsService {

    private final UserSettingsMapper userSettingsMapper;

    public UserSettingsServiceImpl(UserSettingsMapper userSettingsMapper) {
        this.userSettingsMapper = userSettingsMapper;
    }

    @Override
    public UserSettings getUserSettings(Long userId) {
        if (userId == null) {
            return null;
        }
        UserSettings settings = userSettingsMapper.findByUserId(userId);
        if (settings == null) {
            settings = new UserSettings();
            settings.setUserId(userId);
            settings.setDailyNotificationEnabled(true);
            settings.setDailyNotificationTime(LocalTime.of(8, 0));
            userSettingsMapper.insertUserSettings(settings);
        }
        return settings;
    }

    @Override
    public UserSettings updateUserSettings(Long userId, Boolean dailyNotificationEnabled, String dailyNotificationTime) {
        if (userId == null) {
            return null;
        }
        UserSettings settings = userSettingsMapper.findByUserId(userId);
        if (settings == null) {
            settings = new UserSettings();
            settings.setUserId(userId);
            settings.setDailyNotificationEnabled(true);
            settings.setDailyNotificationTime(LocalTime.of(8, 0));
        }
        if (dailyNotificationEnabled != null) {
            settings.setDailyNotificationEnabled(dailyNotificationEnabled);
        }
        if (StringUtils.hasText(dailyNotificationTime)) {
            try {
                DateTimeFormatter formatter = DateTimeFormatter.ofPattern("HH:mm");
                settings.setDailyNotificationTime(LocalTime.parse(dailyNotificationTime, formatter));
            } catch (Exception e) {
                // Ignore parsing errors, keep existing time
            }
        }
        if (settings.getId() == null) {
            userSettingsMapper.insertUserSettings(settings);
        } else {
            userSettingsMapper.updateUserSettings(settings);
        }
        return userSettingsMapper.findByUserId(userId);
    }
}

