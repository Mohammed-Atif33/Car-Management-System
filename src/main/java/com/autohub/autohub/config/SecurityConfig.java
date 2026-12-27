package com.autohub.autohub.config;

import com.autohub.autohub.filter.JwtAuthenticationFilter;
import com.autohub.autohub.service.JwtService;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;

import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http,
            JwtService jwtService) throws Exception {

        http
            .csrf(csrf -> csrf.disable())

            .sessionManagement(session -> session
                .sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            )

            .authorizeHttpRequests(auth -> auth

                // Public frontend resources
                .requestMatchers(
                    "/", "/index.html", "/car-details.html",
                    "/admin-login.html", "/admin-dashboard.html",
                    "/css/**", "/js/**", "/images/**"
                ).permitAll()

                // Public GET APIs
                .requestMatchers(
                    HttpMethod.GET,
                    "/api/cars", "/api/cars/**",
                    "/api/cities", "/api/cities/**"
                ).permitAll()

                // Public Admin Login
                .requestMatchers(
                    HttpMethod.POST,
                    "/api/auth/login"
                ).permitAll()

                // Admin-only POST APIs
                .requestMatchers(
                    HttpMethod.POST,
                    "/api/cars", "/api/cities", "/api/upload/**"
                ).hasRole("ADMIN")

                // Admin-only PUT APIs
                .requestMatchers(
                    HttpMethod.PUT,
                    "/api/cars/**", "/api/cities/**"
                ).hasRole("ADMIN")

                // Admin-only DELETE APIs
                .requestMatchers(
                    HttpMethod.DELETE,
                    "/api/cars/**", "/api/cities/**"
                ).hasRole("ADMIN")

                // Block everything else
                .anyRequest().denyAll()
            )

            // Register JWT Authentication Filter
            .addFilterBefore(
                new JwtAuthenticationFilter(jwtService),
                UsernamePasswordAuthenticationFilter.class
            );

        return http.build();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}