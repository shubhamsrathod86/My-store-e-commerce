package com.store.serviceimpl;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import com.store.model.User;
import com.store.repository.UserRepo;
import com.store.service.UserServiceI;
import org.springframework.security.crypto.password.PasswordEncoder;

@Service
public class UserImpl implements UserServiceI {

    @Autowired
    UserRepo userRepo;

    @Autowired
    PasswordEncoder passwordEncoder;

    @Override
    public ResponseEntity<?> addUser(User user) {
        userRepo.save(user);
        return ResponseEntity.ok("Register success");
    }

    @Override
    public User authenticate(String username, String password) {

        // ✅ Returns User directly — no .orElse()
        User user = userRepo.findByUsername(username);

        if (user != null && passwordEncoder.matches(password, user.getPassword())) {
            return user;
        }
        return null;
    }
}