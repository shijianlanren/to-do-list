package com.todo.list.service.impl;

import com.todo.list.domain.TodoItem;
import com.todo.list.mapper.TodoItemMapper;
import com.todo.list.service.TagService;
import com.todo.list.service.TodoItemService;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

@Service
public class TodoItemServiceImpl implements TodoItemService {

    private final TodoItemMapper todoItemMapper;
    private final TagService tagService;

    public TodoItemServiceImpl(TodoItemMapper todoItemMapper, TagService tagService) {
        this.todoItemMapper = todoItemMapper;
        this.tagService = tagService;
    }

    @Override
    public List<TodoItem> getTodoItemsByListId(Long listId, Long userId) {
        if (listId == null || userId == null) {
            return new ArrayList<>();
        }
        return todoItemMapper.findByListIdAndUserId(listId, userId);
    }

    @Override
    public List<TodoItem> getAllTodoItemsByUserId(Long userId) {
        if (userId == null) {
            return new ArrayList<>();
        }
        return todoItemMapper.findAllByUserId(userId);
    }

    @Override
    public List<TodoItem> getCompletedTodoItemsByUserId(Long userId) {
        if (userId == null) {
            return new ArrayList<>();
        }
        return todoItemMapper.findCompletedByUserId(userId);
    }

    @Override
    public TodoItem createTodoItem(Long listId, Long userId, String title, String description, Integer priority, String dueDate, List<Long> tagIds) {
        if (listId == null || userId == null || !StringUtils.hasText(title)) {
            return null;
        }
        TodoItem todoItem = new TodoItem();
        todoItem.setListId(listId);
        todoItem.setUserId(userId);
        todoItem.setTitle(title);
        todoItem.setDescription(description);
        todoItem.setIsCompleted(false);
        todoItem.setIsStarred(false);
        todoItem.setPriority(priority != null ? priority : 0);
        if (StringUtils.hasText(dueDate)) {
            try {
                DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");
                todoItem.setDueDate(LocalDateTime.parse(dueDate, formatter));
            } catch (Exception e) {
                try {
                    DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd");
                    todoItem.setDueDate(LocalDateTime.parse(dueDate, formatter));
                } catch (Exception ex) {
                }
            }
        }
        int inserted = todoItemMapper.insertTodoItem(todoItem);
        if (inserted > 0) {
            if (tagIds != null && !tagIds.isEmpty()) {
                tagService.updateTodoTags(todoItem.getId(), tagIds);
            }
            return todoItem;
        }
        return null;
    }

    @Override
    public TodoItem updateTodoItem(Long userId, Long todoId, String title, String description, Boolean isCompleted, Boolean isStarred, Integer priority, String dueDate, List<Long> tagIds) {
        if (userId == null || todoId == null) {
            return null;
        }
        TodoItem todoItem = todoItemMapper.findById(todoId);
        if (todoItem == null || !userId.equals(todoItem.getUserId())) {
            return null;
        }
        if (StringUtils.hasText(title)) {
            todoItem.setTitle(title);
        }
        if (description != null) {
            todoItem.setDescription(description);
        }
        if (isCompleted != null) {
            todoItem.setIsCompleted(isCompleted);
            if (isCompleted && todoItem.getCompletedAt() == null) {
                todoItem.setCompletedAt(LocalDateTime.now());
            } else if (!isCompleted) {
                todoItem.setCompletedAt(null);
            }
        }
        if (isStarred != null) {
            todoItem.setIsStarred(isStarred);
        }
        if (priority != null) {
            todoItem.setPriority(priority);
        }
        if (StringUtils.hasText(dueDate)) {
            try {
                DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");
                todoItem.setDueDate(LocalDateTime.parse(dueDate, formatter));
            } catch (Exception e) {
                try {
                    DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd");
                    todoItem.setDueDate(LocalDateTime.parse(dueDate, formatter));
                } catch (Exception ex) {
                }
            }
        }
        int updated = todoItemMapper.updateTodoItem(todoItem);
        if (updated > 0) {
            if (tagIds != null) {
                tagService.updateTodoTags(todoId, tagIds);
            }
            return todoItemMapper.findById(todoId);
        }
        return null;
    }

    @Override
    public boolean deleteTodoItem(Long userId, Long todoId) {
        if (userId == null || todoId == null) {
            return false;
        }
        int deleted = todoItemMapper.deleteById(todoId, userId);
        return deleted > 0;
    }
}

