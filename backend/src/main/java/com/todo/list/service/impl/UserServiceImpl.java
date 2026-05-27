package com.todo.list.service.impl;

import com.todo.list.domain.User;
import com.todo.list.mapper.UserMapper;
import com.todo.list.service.UserService;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

@Service
public class UserServiceImpl implements UserService {

    private final UserMapper userMapper;

    public UserServiceImpl(UserMapper userMapper) {
        this.userMapper = userMapper;
    }

    @Override
    public User register(String username, String password, String email) {
        if (!StringUtils.hasText(username) || !StringUtils.hasText(password)) {
            return null;
        }
        User existing = userMapper.findByUsername(username);
        if (existing != null) {
            return null;
        }
        User user = new User();
        user.setUsername(username);
        user.setPassword(password);
        user.setEmail(email);
        int inserted = userMapper.insertUser(user);
        if (inserted > 0) {
            return user;
        }
        return null;
    }

    @Override
    public User login(String username, String password) {
        if (!StringUtils.hasText(username) || !StringUtils.hasText(password)) {
            return null;
        }
        User user = userMapper.findByUsername(username);
        if (user == null) {
            return null;
        }
        if (!password.equals(user.getPassword())) {
            return null;
        }
        return user;
    }

    @Override
    public User getUserById(Long id) {
        if (id == null) {
            return null;
        }
        return userMapper.findById(id);
    }

    @Override
    public boolean updateEmail(Long id, String email) {
        if (id == null) {
            return false;
        }
        int updated = userMapper.updateEmail(id, email);
        return updated > 0;
    }

    @Override
    public boolean updatePassword(Long id, String oldPassword, String newPassword) {
        if (id == null || !StringUtils.hasText(oldPassword) || !StringUtils.hasText(newPassword)) {
            return false;
        }
        User user = userMapper.findById(id);
        if (user == null) {
            return false;
        }
        if (!oldPassword.equals(user.getPassword())) {
            return false;
        }
        int updated = userMapper.updatePassword(id, newPassword);
        return updated > 0;
    }
}


