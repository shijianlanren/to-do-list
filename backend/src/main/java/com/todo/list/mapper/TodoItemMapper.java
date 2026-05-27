package com.todo.list.mapper;

import com.todo.list.domain.TodoItem;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface TodoItemMapper {

    int insertTodoItem(TodoItem todoItem);

    List<TodoItem> findByListIdAndUserId(@Param("listId") Long listId, @Param("userId") Long userId);

    TodoItem findById(@Param("id") Long id);

    int updateTodoItem(TodoItem todoItem);

    int deleteById(@Param("id") Long id, @Param("userId") Long userId);

    int countByListIdAndUserId(@Param("listId") Long listId, @Param("userId") Long userId);

    int countCompletedByListIdAndUserId(@Param("listId") Long listId, @Param("userId") Long userId);

    List<TodoItem> findAllByUserId(@Param("userId") Long userId);

    List<TodoItem> findCompletedByUserId(@Param("userId") Long userId);
}

