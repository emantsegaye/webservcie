package com.inventory.backend.service;

import com.inventory.backend.entity.User;
import com.inventory.backend.repository.RoleRepository;
import com.inventory.backend.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;


@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;

    @Transactional(readOnly = true)
    public Page<User> findAll(int page, int size, String sortBy, String sortDir) {
        Sort sort = sortDir.equalsIgnoreCase("desc") ? Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
        return userRepository.findAll(PageRequest.of(page, size, sort));
    }

    @Transactional(readOnly = true)
    public User findById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + id));
    }

    @Transactional
    public User create(User user) {
        if (userRepository.existsByEmail(user.getEmail())) {
            throw new RuntimeException("User with email '" + user.getEmail() + "' already exists");
        }
        resolveRole(user);
        return userRepository.save(user);
    }

    @Transactional
    public User update(Long id, User updated) {
        User existing = findById(id);
        existing.setName(updated.getName());
        existing.setEmail(updated.getEmail());
        existing.setStatus(updated.getStatus());
        existing.setPermissions(updated.getPermissions());
        existing.setGender(updated.getGender());
        existing.setPhone(updated.getPhone());
        if (updated.getRole() != null && updated.getRole().getId() != null) {
            existing.setRole(roleRepository.findById(updated.getRole().getId()).orElse(null));
        } else {
            existing.setRole(null);
        }
        return userRepository.save(existing);
    }

    @Transactional
    public User updateProfile(Long id, String name, String email) {
        User user = findById(id);
        if (name != null && !name.isBlank()) user.setName(name);
        if (email != null && !email.isBlank()) {
            if (!email.equals(user.getEmail()) && userRepository.existsByEmail(email)) {
                throw new RuntimeException("Email '" + email + "' is already in use");
            }
            user.setEmail(email);
        }
        return userRepository.save(user);
    }

    @Transactional
    public void changePassword(Long id, String currentPassword, String newPassword) {
        User user = findById(id);
        if (!currentPassword.equals(user.getPassword())) {
            throw new RuntimeException("Current password is incorrect");
        }
        user.setPassword(newPassword);
        userRepository.save(user);
    }

    public void delete(Long id) { userRepository.deleteById(id); }

    private void resolveRole(User user) {
        if (user.getRole() != null && user.getRole().getId() != null) {
            user.setRole(roleRepository.findById(user.getRole().getId()).orElse(null));
        }
    }
}

