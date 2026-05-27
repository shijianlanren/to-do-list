package com.todo.list.controller;

import com.todo.list.domain.Tag;
import com.todo.list.service.TagService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/tags")
@CrossOrigin
public class TagController {
    private final TagService tagService;

    public TagController(TagService tagService) {
        this.tagService = tagService;
    }

    @PostMapping("/user/{userId}")
    public ResponseEntity<?> createTag(
            @PathVariable Long userId,
            @RequestBody Map<String, Object> request) {
        String name = (String) request.get("name");
        String color = (String) request.get("color");
        if (name == null || name.trim().isEmpty() || color == null) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("Name and color are required");
        }
        Tag created = tagService.createTag(userId, name.trim(), color);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getTagsByUserId(@PathVariable Long userId) {
        List<Tag> tags = tagService.getTagsByUserId(userId);
        return ResponseEntity.ok(tags);
    }

    @PutMapping("/{tagId}/user/{userId}")
    public ResponseEntity<?> updateTag(
            @PathVariable Long tagId,
            @PathVariable Long userId,
            @RequestBody Map<String, Object> request) {
        String name = (String) request.get("name");
        String color = (String) request.get("color");
        if (name == null || name.trim().isEmpty() || color == null) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("Name and color are required");
        }
        Tag updated = tagService.updateTag(userId, tagId, name.trim(), color);
        if (updated == null) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("Failed to update tag");
        }
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{tagId}/user/{userId}")
    public ResponseEntity<?> deleteTag(
            @PathVariable Long tagId,
            @PathVariable Long userId) {
        boolean deleted = tagService.deleteTag(userId, tagId);
        if (!deleted) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("Failed to delete tag");
        }
        return ResponseEntity.ok("Tag deleted successfully");
    }

    @GetMapping("/todo/{todoId}")
    public ResponseEntity<?> getTagsByTodoId(@PathVariable Long todoId) {
        List<Tag> tags = tagService.getTagsByTodoId(todoId);
        return ResponseEntity.ok(tags);
    }
}

