package ru.kata.spring.boot_security.demo.controller.dto;

import java.util.Set;

// Не рекомендуется напрямую принимать User, потому что сущность реализует UserDetails, содержит пароль и двунаправленные/ленивые связи с ролями.

public class UserRequest {

    private String name;
    private int age;
    private String email;
    private String password;
    private Set<Long> roleIds;

    public UserRequest() {
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public int getAge() {
        return age;
    }

    public void setAge(int age) {
        this.age = age;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public Set<Long> getRoleIds() {
        return roleIds;
    }

    public void setRoleIds(Set<Long> roleIds) {
        this.roleIds = roleIds;
    }
}
