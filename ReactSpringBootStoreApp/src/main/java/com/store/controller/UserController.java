package com.store.controller;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import com.store.model.User;
import com.store.repository.UserRepo;
import com.store.security.JwtUtil;
import com.store.service.UserServiceI;

import jakarta.servlet.http.HttpServletRequest;

@CrossOrigin("*")
@RestController
public class UserController {

    @Autowired
    UserServiceI usi;
    @Autowired
    JwtUtil jwtUtil;
    @Autowired
    PasswordEncoder passwordEncoder;
    @Autowired
    UserRepo userRepo;

    // ✅ Get logged in user from token
    private User getLoggedInUser(HttpServletRequest request) {
        try {
            String authHeader = request.getHeader("Authorization");
            if (authHeader == null || !authHeader.startsWith("Bearer "))
                return null;
            String token = authHeader.substring(7);
            int userId = jwtUtil.extractUserId(token);
            return userRepo.findById(userId).orElse(null);
        } catch (Exception e) {
            return null;
        }
    }

    // ================= REGISTER =================
    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody User user) {
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        return usi.addUser(user);
    }

    // ================= LOGIN =================
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody User user) {
        User loggedUser = usi.authenticate(user.getUsername(), user.getPassword());
        if (loggedUser != null) {
            String token = jwtUtil.generateToken(loggedUser);
            return ResponseEntity.ok(Map.of(
                    "token", token,
                    "id", loggedUser.getId(),
                    "username", loggedUser.getUsername(),
                    "userType", loggedUser.getUserType(),
                    "name", loggedUser.getName()));
        }
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid credentials");
    }

    // ================= GET MY PROFILE =================
    @GetMapping("/profile")
    public ResponseEntity<?> getProfile(HttpServletRequest request) {
        User user = getLoggedInUser(request);
        if (user == null)
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Please login first");
        user.setPassword(null); // ✅ Never send password
        return ResponseEntity.ok(user);
    }

    // ================= UPDATE PROFILE =================
    @PutMapping("/updateprofile")
    public ResponseEntity<?> updateProfile(
            @RequestBody Map<String, String> body,
            HttpServletRequest request) {

        User user = getLoggedInUser(request);
        if (user == null)
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Please login first");

        // ✅ Update name and email only
        if (body.containsKey("name"))
            user.setName(body.get("name"));
        if (body.containsKey("email"))
            user.setEmail(body.get("email"));

        userRepo.save(user);
        return ResponseEntity.ok("Profile updated successfully");
    }

    // ================= CHANGE PASSWORD =================
    @PutMapping("/changepassword")
    public ResponseEntity<?> changePassword(
            @RequestBody Map<String, String> body,
            HttpServletRequest request) {

        User user = getLoggedInUser(request);
        if (user == null)
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Please login first");

        String oldPassword = body.get("oldPassword");
        String newPassword = body.get("newPassword");

        // ✅ Verify old password
        if (!passwordEncoder.matches(oldPassword, user.getPassword())) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Current password is incorrect");
        }

        if (newPassword == null || newPassword.length() < 6) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("New password must be at least 6 characters");
        }

        // ✅ Save new hashed password
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepo.save(user);
        return ResponseEntity.ok("Password changed successfully");
    }

    // ================= GET ALL USERS (Admin) =================
    @GetMapping("/getusers")
    public ResponseEntity<?> getAllUsers(HttpServletRequest request) {
        String authHeader = request.getHeader("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Please login first");
        }
        String token = authHeader.substring(7);
        String userType = jwtUtil.extractUserType(token);
        if (!userType.equalsIgnoreCase("admin")) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Admin access only");
        }
        List<User> users = userRepo.findAll();
        users.forEach(u -> u.setPassword(null));
        return ResponseEntity.ok(users);
    }

    // ================= FORGOT PASSWORD =================
    @PutMapping("/forgotpassword")
    public ResponseEntity<?> forgotPassword(@RequestBody Map<String, String> body) {
        try {
            String username = body.get("username");
            String email = body.get("email");
            String newPassword = body.get("newPassword");

            if (username == null || email == null || newPassword == null) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body("Username, email and new password are required");
            }

            if (newPassword.length() < 6) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body("Password must be at least 6 characters");
            }

            // ✅ Find user by username
            User user = userRepo.findByUsername(username);
            if (user == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body("No account found with this username");
            }

            // ✅ Verify email matches
            if (!user.getEmail().equalsIgnoreCase(email)) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body("Email does not match our records");
            }

            // ✅ Update password
            user.setPassword(passwordEncoder.encode(newPassword));
            userRepo.save(user);

            return ResponseEntity.ok("Password reset successfully");

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Something went wrong. Please try again.");
        }
    }
}