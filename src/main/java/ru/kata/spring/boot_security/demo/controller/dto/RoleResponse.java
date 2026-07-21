package ru.kata.spring.boot_security.demo.controller.dto;

import ru.kata.spring.boot_security.demo.entity.Role;

public class RoleResponse {

    private final Long id;
    private final String name;

    public RoleResponse(Role role) {
        this.id = role.getId();
        this.name = role.getName();
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }
}