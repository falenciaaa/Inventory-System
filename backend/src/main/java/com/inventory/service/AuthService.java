package com.inventory.service;

import com.inventory.entity.User;
import com.inventory.exception.CustomException;
import com.inventory.repository.UserRepository;
import com.inventory.util.JwtUtil;
import com.inventory.util.PasswordUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.HashMap;
import java.util.Map;

@Service
public class AuthService {
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private PasswordUtil passwordUtil;
    
    @Autowired
    private JwtUtil jwtUtil;
    
    public Map<String, String> register(User user) {
        if (userRepository.existsByUsername(user.getUsername())) {
            throw new CustomException("Username already exists");
        }
        if (userRepository.existsByEmail(user.getEmail())) {
            throw new CustomException("Email already exists");
        }
        
        user.setPassword(passwordUtil.hash(user.getPassword()));
        userRepository.save(user);
        
        Map<String, String> response = new HashMap<>();
        response.put("message", "User registered successfully");
        return response;
    }
    
    public Map<String, String> login(String username, String password) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new CustomException("Invalid credentials"));
        
        if (!passwordUtil.verify(password, user.getPassword())) {
            throw new CustomException("Invalid credentials");
        }
        
        String token = jwtUtil.generateToken(username);
        
        Map<String, String> response = new HashMap<>();
        response.put("token", token);
        response.put("username", username);
        return response;
    }
}
