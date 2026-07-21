package ru.kata.spring.boot_security.demo.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import ru.kata.spring.boot_security.demo.controller.dto.RoleResponse;
import ru.kata.spring.boot_security.demo.controller.dto.UserRequest;
import ru.kata.spring.boot_security.demo.controller.dto.UserResponse;
import ru.kata.spring.boot_security.demo.entity.User;
import ru.kata.spring.boot_security.demo.service.RoleService;
import ru.kata.spring.boot_security.demo.service.UserService;

import java.util.List;
import java.util.stream.Collectors;

//GET    /api/admin/users
//GET    /api/admin/users/{id}
//GET    /api/admin/users/roles
//POST   /api/admin/users
//PUT    /api/admin/users/{id}
//DELETE /api/admin/users/{id}

@RestController
@RequestMapping("/api/admin/users")
@PreAuthorize("hasRole('ADMIN')")
public class AdminRestController {

    private final UserService userService;
    private final RoleService roleService;

    public AdminRestController(UserService userService,
                               RoleService roleService) {
        this.userService = userService;
        this.roleService = roleService;
    }

    @GetMapping
    public List<UserResponse> getAllUsers() {
        return userService.getAllUsers()
                .stream()
                .map(UserResponse::new)
                .collect(Collectors.toList());
    }

    @GetMapping("/{id}")
    public UserResponse getUser(@PathVariable Long id) {
        return new UserResponse(userService.getUserById(id));
    }

    @GetMapping("/roles")
    public List<RoleResponse> getRoles() {
        return roleService.getAllRoles()
                .stream()
                .map(RoleResponse::new)
                .collect(Collectors.toList());
    }

    @PostMapping
    public ResponseEntity<UserResponse> createUser(
            @RequestBody UserRequest request) {

        User user = toUser(request);

        userService.saveUser(
                user,
                request.getRoleIds() == null
                        ? List.of()
                        : List.copyOf(request.getRoleIds())
        );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(new UserResponse(user));
    }

    @PutMapping("/{id}")
    public UserResponse updateUser(@PathVariable Long id,
                                   @RequestBody UserRequest request) {

        User user = toUser(request);

        userService.updateUser(
                id,
                user,
                request.getRoleIds() == null
                        ? List.of()
                        : List.copyOf(request.getRoleIds())
        );

        return new UserResponse(userService.getUserById(id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
        return ResponseEntity.noContent().build();
    }

    private User toUser(UserRequest request) {
        User user = new User();
        user.setName(request.getName());
        user.setAge(request.getAge());
        user.setEmail(request.getEmail());
        user.setPassword(request.getPassword());
        return user;
    }
}