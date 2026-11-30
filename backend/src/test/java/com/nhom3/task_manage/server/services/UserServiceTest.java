package com.nhom3.task_manage.server.services;

import com.nhom3.task_manage.server.exception.BadRequestException;
import com.nhom3.task_manage.server.exception.ResourceNotFoundException;
import com.nhom3.task_manage.server.exception.UnauthorizedException;
import com.nhom3.task_manage.server.models.dto.AuthResponse;
import com.nhom3.task_manage.server.models.dto.LoginRequest;
import com.nhom3.task_manage.server.models.entity.User;
import com.nhom3.task_manage.server.repositories.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("UserService Unit Tests")
class UserServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private JwtService jwtService;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private UserService userService;

    private User sampleUser;

    @BeforeEach
    void setUp() {
        sampleUser = User.builder()
                .id(1)
                .username("testuser")
                .password("encoded_pass")
                .email("test@example.com")
                .role(User.Role.USER)
                .build();
    }

    @Test
    @DisplayName("Register: Should encode password, set USER role, and save successfully")
    void testRegisterSuccess() {
        User input = User.builder()
                .username("newuser")
                .password("raw_pass")
                .email("new@example.com")
                .build();

        when(userRepository.findByUsername("newuser")).thenReturn(Optional.empty());
        when(passwordEncoder.encode("raw_pass")).thenReturn("hashed_pass");
        when(userRepository.save(any(User.class))).thenAnswer(i -> i.getArgument(0));

        User result = userService.register(input);

        assertNotNull(result);
        assertEquals("hashed_pass", result.getPassword());
        assertEquals(User.Role.USER, result.getRole());
        verify(userRepository, times(1)).save(input);
    }

    @Test
    @DisplayName("Register: Should throw BadRequestException when username already exists")
    void testRegisterDuplicateUsername() {
        User input = User.builder().username("testuser").build();
        when(userRepository.findByUsername("testuser")).thenReturn(Optional.of(sampleUser));

        assertThrows(BadRequestException.class, () -> userService.register(input));
        verify(userRepository, never()).save(any());
    }

    @Test
    @DisplayName("Login: Should return AuthResponse with JWT token on valid credentials")
    void testLoginSuccess() {
        LoginRequest request = new LoginRequest("testuser", "raw_pass");

        when(userRepository.findByUsername("testuser")).thenReturn(Optional.of(sampleUser));
        when(passwordEncoder.matches("raw_pass", "encoded_pass")).thenReturn(true);
        when(jwtService.generateToken("testuser", "USER")).thenReturn("mock-jwt-token");

        AuthResponse response = userService.login(request);

        assertNotNull(response);
        assertEquals("mock-jwt-token", response.getToken());
        assertEquals("testuser", response.getUsername());
        assertEquals("USER", response.getRole());
    }

    @Test
    @DisplayName("Login: Should throw BadCredentialsException on incorrect password")
    void testLoginWrongPassword() {
        LoginRequest request = new LoginRequest("testuser", "wrong_pass");

        when(userRepository.findByUsername("testuser")).thenReturn(Optional.of(sampleUser));
        when(passwordEncoder.matches("wrong_pass", "encoded_pass")).thenReturn(false);

        assertThrows(BadCredentialsException.class, () -> userService.login(request));
    }

    @Test
    @DisplayName("Login: Should throw BadCredentialsException when user not found")
    void testLoginUserNotFound() {
        LoginRequest request = new LoginRequest("unknown", "pass");

        when(userRepository.findByUsername("unknown")).thenReturn(Optional.empty());

        assertThrows(BadCredentialsException.class, () -> userService.login(request));
    }

    @Test
    @DisplayName("GetUserById: Should return user when exists")
    void testGetUserByIdSuccess() {
        when(userRepository.findById(1)).thenReturn(Optional.of(sampleUser));

        User found = userService.getUserById(1);
        assertEquals("testuser", found.getUsername());
    }

    @Test
    @DisplayName("GetUserById: Should throw ResourceNotFoundException when user does not exist")
    void testGetUserByIdNotFound() {
        when(userRepository.findById(999)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> userService.getUserById(999));
    }

    @Test
    @DisplayName("DeleteUser: Admin should delete successfully")
    void testDeleteUserAsAdmin() {
        User adminUser = User.builder().id(2).role(User.Role.ADMIN).build();
        when(userRepository.findById(1)).thenReturn(Optional.of(sampleUser));

        userService.deleteUser(1, adminUser);
        verify(userRepository, times(1)).delete(sampleUser);
    }

    @Test
    @DisplayName("DeleteUser: Normal user deleting should throw UnauthorizedException")
    void testDeleteUserAsNormalUser() {
        User regularUser = User.builder().id(3).role(User.Role.USER).build();

        assertThrows(UnauthorizedException.class, () -> userService.deleteUser(1, regularUser));
        verify(userRepository, never()).delete(any());
    }
}
