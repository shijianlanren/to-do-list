package com.todo.list.mapper;

import com.todo.list.domain.Tag;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface TagMapper {
    int insertTag(Tag tag);
    Tag findById(@Param("id") Long id);
    List<Tag> findByUserId(@Param("userId") Long userId);
    int updateTag(Tag tag);
    int deleteById(@Param("id") Long id, @Param("userId") Long userId);
    int insertTodoTag(@Param("todoId") Long todoId, @Param("tagId") Long tagId);
    int deleteTodoTagsByTodoId(@Param("todoId") Long todoId);
    List<Long> findTagIdsByTodoId(@Param("todoId") Long todoId);
    List<Tag> findTagsByTodoId(@Param("todoId") Long todoId);
}

