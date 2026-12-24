package com.autohub.autohub.controller;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.autohub.autohub.dto.LoginRequest;
import com.autohub.autohub.service.AdminService;
import com.autohub.autohub.service.JwtService;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AdminService adminService;
    private final JwtService jwtService;

    public AuthController(AdminService adminService,JwtService jwtService) {
        this.adminService = adminService;
        this.jwtService = jwtService;
    }

    @PostMapping("/login")
    public ResponseEntity<Map<String, String>> login(@RequestBody LoginRequest request){
        boolean authenticated = adminService.authenticateAdmin(request.getUsername(), request.getPassword());

        if(!authenticated){
            return ResponseEntity
            .status(HttpStatus.UNAUTHORIZED)
            .body(Map.of("message", "Invalid username or password"));
        }

        String token = jwtService.generateToken(
            request.getUsername(),
            "ADMIN"
        );

        return ResponseEntity.ok(
            Map.of(
                "message", "Login successful",
                "tokenType", "Bearer",
                "token", token
            )
        );
    }
}
