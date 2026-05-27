package com.todo.list.mapper;

import com.todo.list.domain.User;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

@Mapper
public interface UserMapper {

    int insertUser(User user);

    User findByUsername(@Param("username") String username);

    User findById(@Param("id") Long id);

    int updateEmail(@Param("id") Long id, @Param("email") String email);

    int updatePassword(@Param("id") Long id, @Param("password") String password);
}


