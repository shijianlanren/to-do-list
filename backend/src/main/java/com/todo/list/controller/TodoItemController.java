package com.todo.list.controller;

import com.todo.list.domain.TodoItem;
import com.todo.list.service.TodoItemService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/todos")
@CrossOrigin
public class TodoItemController {

    private final TodoItemService todoItemService;

    public TodoItemController(TodoItemService todoItemService) {
        this.todoItemService = todoItemService;
    }

    @GetMapping("/list/{listId}/user/{userId}")
    public ResponseEntity<?> getTodoItemsByListId(
            @PathVariable Long listId,
            @PathVariable Long userId) {
        java.util.List<TodoItem> todos = todoItemService.getTodoItemsByListId(listId, userId);
        return ResponseEntity.ok(todos);
    }

    @GetMapping("/all/user/{userId}")
    public ResponseEntity<?> getAllTodoItems(@PathVariable Long userId) {
        java.util.List<TodoItem> todos = todoItemService.getAllTodoItemsByUserId(userId);
        return ResponseEntity.ok(todos);
    }

    @GetMapping("/completed/user/{userId}")
    public ResponseEntity<?> getCompletedTodoItems(@PathVariable Long userId) {
        java.util.List<TodoItem> todos = todoItemService.getCompletedTodoItemsByUserId(userId);
        return ResponseEntity.ok(todos);
    }

    @PostMapping("/list/{listId}/user/{userId}")
    public ResponseEntity<?> createTodoItem(
            @PathVariable Long listId,
            @PathVariable Long userId,
            @RequestBody Map<String, Object> request) {
        String title = (String) request.get("title");
        String description = (String) request.get("description");
        Integer priority = request.get("priority") != null ? (Integer) request.get("priority") : 0;
        String dueDate = (String) request.get("dueDate");
        List<Long> tagIds = null;
        if (request.get("tagIds") != null) {
            @SuppressWarnings("unchecked")
            List<Object> tagIdsObj = (List<Object>) request.get("tagIds");
            tagIds = new ArrayList<>();
            for (Object id : tagIdsObj) {
                if (id instanceof Integer) {
                    tagIds.add(((Integer) id).longValue());
                } else if (id instanceof Long) {
                    tagIds.add((Long) id);
                } else if (id instanceof Number) {
                    tagIds.add(((Number) id).longValue());
                }
            }
        }

        TodoItem created = todoItemService.createTodoItem(listId, userId, title, description, priority, dueDate, tagIds);
        if (created == null) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("Failed to create todo item");
        }
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{todoId}/user/{userId}")
    public ResponseEntity<?> updateTodoItem(
            @PathVariable Long todoId,
            @PathVariable Long userId,
            @RequestBody Map<String, Object> request) {
        String title = (String) request.get("title");
        String description = (String) request.get("description");
        Boolean isCompleted = request.get("isCompleted") != null ? (Boolean) request.get("isCompleted") : null;
        Boolean isStarred = request.get("isStarred") != null ? (Boolean) request.get("isStarred") : null;
        Integer priority = request.get("priority") != null ? (Integer) request.get("priority") : null;
        String dueDate = (String) request.get("dueDate");
        List<Long> tagIds = null;
        if (request.get("tagIds") != null) {
            @SuppressWarnings("unchecked")
            List<Object> tagIdsObj = (List<Object>) request.get("tagIds");
            tagIds = new ArrayList<>();
            for (Object id : tagIdsObj) {
                if (id instanceof Integer) {
                    tagIds.add(((Integer) id).longValue());
                } else if (id instanceof Long) {
                    tagIds.add((Long) id);
                } else if (id instanceof Number) {
                    tagIds.add(((Number) id).longValue());
                }
            }
        }

        TodoItem updated = todoItemService.updateTodoItem(userId, todoId, title, description, isCompleted, isStarred, priority, dueDate, tagIds);
        if (updated == null) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("Failed to update todo item");
        }
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{todoId}/user/{userId}")
    public ResponseEntity<?> deleteTodoItem(
            @PathVariable Long todoId,
            @PathVariable Long userId) {
        boolean deleted = todoItemService.deleteTodoItem(userId, todoId);
        if (!deleted) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("Failed to delete todo item");
        }
        return ResponseEntity.ok("Todo item deleted successfully");
    }
}

