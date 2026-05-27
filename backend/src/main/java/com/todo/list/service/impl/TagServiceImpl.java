package com.todo.list.service.impl;

import com.todo.list.domain.Tag;
import com.todo.list.mapper.TagMapper;
import com.todo.list.service.TagService;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class TagServiceImpl implements TagService {
    private final TagMapper tagMapper;

    public TagServiceImpl(TagMapper tagMapper) {
        this.tagMapper = tagMapper;
    }

    @Override
    public Tag createTag(Long userId, String name, String color) {
        Tag tag = new Tag();
        tag.setUserId(userId);
        tag.setName(name);
        tag.setColor(color);
        tagMapper.insertTag(tag);
        return tagMapper.findById(tag.getId());
    }

    @Override
    public List<Tag> getTagsByUserId(Long userId) {
        return tagMapper.findByUserId(userId);
    }

    @Override
    public Tag updateTag(Long userId, Long tagId, String name, String color) {
        Tag tag = tagMapper.findById(tagId);
        if (tag == null || !tag.getUserId().equals(userId)) {
            return null;
        }
        tag.setName(name);
        tag.setColor(color);
        tagMapper.updateTag(tag);
        return tagMapper.findById(tagId);
    }

    @Override
    public boolean deleteTag(Long userId, Long tagId) {
        int deleted = tagMapper.deleteById(tagId, userId);
        return deleted > 0;
    }

    @Override
    public List<Tag> getTagsByTodoId(Long todoId) {
        return tagMapper.findTagsByTodoId(todoId);
    }

    @Override
    public void updateTodoTags(Long todoId, List<Long> tagIds) {
        tagMapper.deleteTodoTagsByTodoId(todoId);
        if (tagIds != null && !tagIds.isEmpty()) {
            for (Long tagId : tagIds) {
                tagMapper.insertTodoTag(todoId, tagId);
            }
        }
    }
}

