package com.todo.list.service;

import com.todo.list.domain.TodoItem;

import java.util.List;

public interface TodoItemService {

    List<TodoItem> getTodoItemsByListId(Long listId, Long userId);

    List<TodoItem> getAllTodoItemsByUserId(Long userId);

    List<TodoItem> getCompletedTodoItemsByUserId(Long userId);

    TodoItem createTodoItem(Long listId, Long userId, String title, String description, Integer priority, String dueDate, List<Long> tagIds);

    TodoItem updateTodoItem(Long userId, Long todoId, String title, String description, Boolean isCompleted, Boolean isStarred, Integer priority, String dueDate, List<Long> tagIds);

    boolean deleteTodoItem(Long userId, Long todoId);
}

