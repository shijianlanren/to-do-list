package com.todo.list.service;

import com.todo.list.domain.TodoList;

public interface ListService {

    java.util.List<TodoList> getUserLists(Long userId);

    TodoList createList(Long userId, String name, String icon, String color);

    TodoList updateList(Long userId, Long listId, String name, String icon, String color);

    boolean deleteList(Long userId, Long listId);

    int getTodoCount(Long listId, Long userId);

    int getCompletedTodoCount(Long listId, Long userId);
}

