package com.todo.list.controller;

import com.todo.list.domain.TodoList;
import com.todo.list.service.ListService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/lists")
@CrossOrigin
public class ListController {

    private final ListService listService;

    public ListController(ListService listService) {
        this.listService = listService;
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getUserLists(@PathVariable Long userId) {
        java.util.List<TodoList> lists = listService.getUserLists(userId);
        return ResponseEntity.ok(lists);
    }

    @PostMapping("/user/{userId}")
    public ResponseEntity<?> createList(
            @PathVariable Long userId,
            @RequestBody Map<String, String> request) {
        String name = request.get("name");
        String icon = request.get("icon");
        String color = request.get("color");

        TodoList created = listService.createList(userId, name, icon, color);
        if (created == null) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("Failed to create list");
        }
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{listId}/user/{userId}")
    public ResponseEntity<?> updateList(
            @PathVariable Long listId,
            @PathVariable Long userId,
            @RequestBody Map<String, String> request) {
        String name = request.get("name");
        String icon = request.get("icon");
        String color = request.get("color");

        TodoList updated = listService.updateList(userId, listId, name, icon, color);
        if (updated == null) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("Failed to update list");
        }
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{listId}/user/{userId}")
    public ResponseEntity<?> deleteList(
            @PathVariable Long listId,
            @PathVariable Long userId) {
        boolean deleted = listService.deleteList(userId, listId);
        if (!deleted) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("Failed to delete list");
        }
        return ResponseEntity.ok("List deleted successfully");
    }

    @GetMapping("/{listId}/user/{userId}/count")
    public ResponseEntity<?> getTodoCount(
            @PathVariable Long listId,
            @PathVariable Long userId) {
        int totalCount = listService.getTodoCount(listId, userId);
        int completedCount = listService.getCompletedTodoCount(listId, userId);
        Map<String, Integer> result = new HashMap<>();
        result.put("total", totalCount);
        result.put("completed", completedCount);
        return ResponseEntity.ok(result);
    }
}

