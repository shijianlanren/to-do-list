package com.todo.list.service;

import com.todo.list.domain.User;

public interface UserService {

    User register(String username, String password, String email);

    User login(String username, String password);

    User getUserById(Long id);

    boolean updateEmail(Long id, String email);

    boolean updatePassword(Long id, String oldPassword, String newPassword);
}


