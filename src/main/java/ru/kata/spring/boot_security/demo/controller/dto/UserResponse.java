package ru.kata.spring.boot_security.demo.controller.dto;

import java.util.Set;
import java.util.stream.Collectors;

import ru.kata.spring.boot_security.demo.entity.User;

public class UserResponse {

    private final Long id;
    private final String name;
    private final int age;
    private final String email;
    private final Set<RoleResponse> roles;

    public UserResponse(User user) {
        this.id = user.getId();
        this.name = user.getName();
        this.age = user.getAge();
        this.email = user.getEmail();
        this.roles = user.getRoles()
                .stream()
                .map(RoleResponse::new)
                .collect(Collectors.toSet());
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public int getAge() {
        return age;
    }

    public String getEmail() {
        return email;
    }

    public Set<RoleResponse> getRoles() {
        return roles;
    }
}