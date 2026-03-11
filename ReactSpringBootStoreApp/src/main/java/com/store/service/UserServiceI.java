package com.store.service;

import org.springframework.http.ResponseEntity;
import com.store.model.User;

public interface UserServiceI {

    ResponseEntity<?> addUser(User user);

    User authenticate(String username, String password);
}