package com.inventory.backend.controller;

import com.inventory.backend.entity.User;
import com.inventory.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class AuthController {

    private final UserRepository userRepository;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        String password = body.get("password");

        User user = userRepository.findByEmail(email).orElse(null);

        if (user == null || !password.equals(user.getPassword())) {
            return ResponseEntity.status(401).body(Map.of("message", "Invalid credentials"));
        }

        if (user.getStatus() == User.Status.Inactive) {
            return ResponseEntity.status(403).body(Map.of("message", "Account is inactive"));
        }

        // Merge role permissions + user-level permissions
        List<String> permissions = new ArrayList<>();
        if (user.getRole() != null && user.getRole().getPermissions() != null) {
            permissions.addAll(user.getRole().getPermissions());
        }
        if (user.getPermissions() != null) {
            for (String p : user.getPermissions()) {
                if (!permissions.contains(p)) permissions.add(p);
            }
        }

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("id", user.getId());
        response.put("name", user.getName());
        response.put("email", user.getEmail());
        response.put("role", user.getRole() != null ? user.getRole().getName() : null);
        response.put("permissions", permissions);
        response.put("status", user.getStatus());

        return ResponseEntity.ok(response);
    }
}
