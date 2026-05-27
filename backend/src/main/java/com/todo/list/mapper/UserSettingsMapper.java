package com.todo.list.mapper;

import com.todo.list.domain.UserSettings;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

@Mapper
public interface UserSettingsMapper {

    int insertUserSettings(UserSettings userSettings);

    UserSettings findByUserId(@Param("userId") Long userId);

    int updateUserSettings(UserSettings userSettings);
}

