package com.todo.list.mapper;

import com.todo.list.domain.TodoList;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

@Mapper
public interface ListMapper {

    int insertList(TodoList list);

    java.util.List<TodoList> findByUserId(@Param("userId") Long userId);

    TodoList findById(@Param("id") Long id);

    int updateList(TodoList list);

    int deleteById(@Param("id") Long id, @Param("userId") Long userId);

    int countTodosByListId(@Param("listId") Long listId, @Param("userId") Long userId);

    int countCompletedTodosByListId(@Param("listId") Long listId, @Param("userId") Long userId);
}

