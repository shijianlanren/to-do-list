package com.todo.list.service;

import com.todo.list.domain.Tag;

import java.util.List;

public interface TagService {
    Tag createTag(Long userId, String name, String color);
    List<Tag> getTagsByUserId(Long userId);
    Tag updateTag(Long userId, Long tagId, String name, String color);
    boolean deleteTag(Long userId, Long tagId);
    List<Tag> getTagsByTodoId(Long todoId);
    void updateTodoTags(Long todoId, List<Long> tagIds);
}

