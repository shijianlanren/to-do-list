package com.todo.list.service.impl;

import com.todo.list.domain.TodoList;
import com.todo.list.mapper.ListMapper;
import com.todo.list.service.ListService;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.util.ArrayList;

@Service
public class ListServiceImpl implements ListService {

    private final ListMapper listMapper;

    public ListServiceImpl(ListMapper listMapper) {
        this.listMapper = listMapper;
    }

    @Override
    public java.util.List<TodoList> getUserLists(Long userId) {
        if (userId == null) {
            return new ArrayList<>();
        }
        return listMapper.findByUserId(userId);
    }

    @Override
    public TodoList createList(Long userId, String name, String icon, String color) {
        if (userId == null || !StringUtils.hasText(name)) {
            return null;
        }
        TodoList list = new TodoList();
        list.setName(name);
        list.setIcon(icon);
        list.setColor(color);
        list.setUserId(userId);
        list.setIsSystemDefault(false);
        int inserted = listMapper.insertList(list);
        if (inserted > 0) {
            return list;
        }
        return null;
    }

    @Override
    public TodoList updateList(Long userId, Long listId, String name, String icon, String color) {
        if (userId == null || listId == null) {
            return null;
        }
        TodoList list = listMapper.findById(listId);
        if (list == null || !userId.equals(list.getUserId())) {
            return null;
        }
        if (StringUtils.hasText(name)) {
            list.setName(name);
        }
        if (StringUtils.hasText(icon)) {
            list.setIcon(icon);
        }
        if (StringUtils.hasText(color)) {
            list.setColor(color);
        }
        int updated = listMapper.updateList(list);
        if (updated > 0) {
            return listMapper.findById(listId);
        }
        return null;
    }

    @Override
    public boolean deleteList(Long userId, Long listId) {
        if (userId == null || listId == null) {
            return false;
        }
        TodoList list = listMapper.findById(listId);
        if (list == null) {
            return false;
        }
        if (list.getIsSystemDefault() != null && list.getIsSystemDefault()) {
            return false;
        }
        if (!userId.equals(list.getUserId())) {
            return false;
        }
        int deleted = listMapper.deleteById(listId, userId);
        return deleted > 0;
    }

    @Override
    public int getTodoCount(Long listId, Long userId) {
        if (listId == null || userId == null) {
            return 0;
        }
        return listMapper.countTodosByListId(listId, userId);
    }

    @Override
    public int getCompletedTodoCount(Long listId, Long userId) {
        if (listId == null || userId == null) {
            return 0;
        }
        return listMapper.countCompletedTodosByListId(listId, userId);
    }
}

