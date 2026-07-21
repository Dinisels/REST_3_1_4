package ru.kata.spring.boot_security.demo.controller;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import ru.kata.spring.boot_security.demo.controller.dto.UserResponse;
import ru.kata.spring.boot_security.demo.entity.User;

@RestController
@RequestMapping("/api/user")
@PreAuthorize("hasAnyRole('USER', 'ADMIN')")
public class UserRestController {

    @GetMapping
    public UserResponse getCurrentUser(@AuthenticationPrincipal User user) {
        return new UserResponse(user);
    }
}