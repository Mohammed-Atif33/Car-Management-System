package com.autohub.autohub.service;

import java.util.Optional;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.autohub.autohub.entity.Admin;
import com.autohub.autohub.repository.AdminRepository;

@Service
public class AdminService {
    private final AdminRepository adminRepository;
    private final PasswordEncoder passwordEncoder;

    public AdminService(AdminRepository adminRepository,PasswordEncoder passwordEncoder){
        this.adminRepository = adminRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public Admin createAdmin(String username,String rawPassword){
        if(adminRepository.findByUsername(username).isPresent()){
            throw new IllegalArgumentException("Username already exists");
        }

        Admin admin = new Admin();

        admin.setUsername(username);
        admin.setPasswordHash(passwordEncoder.encode(rawPassword));
        admin.setRole("ADMIN");
        
        return adminRepository.save(admin);
    }

    public boolean authenticateAdmin(String username, String rawPassword){
        Optional<Admin> adminOptional = adminRepository.findByUsername(username);

        if(adminOptional.isEmpty()){
            return false;
        }

        Admin admin = adminOptional.get();
        return passwordEncoder.matches(rawPassword, admin.getPasswordHash());
    }
}
