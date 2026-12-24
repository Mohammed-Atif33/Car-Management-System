package com.autohub.autohub.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import com.autohub.autohub.repository.AdminRepository;
import com.autohub.autohub.service.AdminService;

@Component
public class AdminDataInitializer implements CommandLineRunner {

    private final AdminService adminService;
    private final AdminRepository adminRepository;

    @Value("${app.admin.username}")
    private String username;

    @Value("${app.admin.password}")
    private String password;

    public AdminDataInitializer(
            AdminService adminService,
            AdminRepository adminRepository) {

        this.adminService = adminService;
        this.adminRepository = adminRepository;
    }

    @Override
    public void run(String... args) {

        if (adminRepository.findByUsername(username).isEmpty()) {
            adminService.createAdmin(username, password);
            System.out.println("Initial Admin Created!");
        } else {
            System.out.println("Admin Already Exists!");
        }
    }
}