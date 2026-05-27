package com.todo.list.mapper;

import com.todo.list.domain.Reminder;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.time.LocalDateTime;
import java.util.List;

@Mapper
public interface ReminderMapper {

    int insertReminder(Reminder reminder);

    List<Reminder> findByUserId(@Param("userId") Long userId);

    Reminder findById(@Param("id") Long id);

    int updateReminder(Reminder reminder);

    int deleteById(@Param("id") Long id, @Param("userId") Long userId);

    List<Reminder> findUpcomingReminders(@Param("userId") Long userId, @Param("now") LocalDateTime now, @Param("endTime") LocalDateTime endTime);
}

