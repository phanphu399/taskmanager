package com.nhom3.task_manage.server.services;

import com.nhom3.task_manage.server.exception.BadRequestException;
import com.nhom3.task_manage.server.exception.ResourceNotFoundException;
import com.nhom3.task_manage.server.exception.UnauthorizedException;
import com.nhom3.task_manage.server.models.entity.User;
import com.nhom3.task_manage.server.models.dto.AuthResponse;
import com.nhom3.task_manage.server.models.dto.LoginRequest;
import com.nhom3.task_manage.server.repositories.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@Slf4j
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final JwtService jwtService;
    private final PasswordEncoder passwordEncoder;

    public User register(User user) {
        if (userRepository.findByUsername(user.getUsername()).isPresent()) {
            throw new BadRequestException("Username '" + user.getUsername() + "' đã tồn tại!");
        }
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        user.setRole(User.Role.USER); // Luôn đăng ký với role USER – không cho client tự set
        return userRepository.save(user);
    }

    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new BadCredentialsException("Tên đăng nhập hoặc mật khẩu không tồn tại!"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new BadCredentialsException("Mật khẩu hoặc tên đăng nhập không chính xác!");
        }

        String token = jwtService.generateToken(user.getUsername(), user.getRole().name());
        return new AuthResponse(
                user.getId().toString(), token, user.getUsername(),
                user.getRole().name(), user.getEmail(), user.getAvatarURL());
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public User getUserById(Integer id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy người dùng ID: " + id));
    }


    public User updateUser(Integer id, User details, User currentUser) {
        boolean isSelf  = currentUser.getId().equals(id);
        boolean isAdmin = currentUser.getRole() == User.Role.ADMIN;
        if (!isSelf && !isAdmin) {
            throw new UnauthorizedException("Bạn không có quyền sửa thông tin người dùng này!");
        }

        User user = getUserById(id);

        if (details.getFullName()    != null) user.setFullName(details.getFullName());
        if (details.getEmail()       != null) user.setEmail(details.getEmail());
        if (details.getAvatarURL()   != null) user.setAvatarURL(details.getAvatarURL());
        if (details.getPhoneNumber() != null) user.setPhoneNumber(details.getPhoneNumber());
        if (details.getUsername() != null && !details.getUsername().equals(user.getUsername())) {
            if (userRepository.findByUsername(details.getUsername()).isPresent()) {
                throw new BadRequestException("Username '" + details.getUsername() + "' đã tồn tại!");
            }
            user.setUsername(details.getUsername());
        }

        if (details.getPassword() != null && !details.getPassword().isEmpty()) {
            if (isSelf) {
                if (details.getOldPassword() == null || details.getOldPassword().isEmpty()) {
                    throw new BadRequestException("Vui lòng nhập mật khẩu hiện tại!");
                }
                if (!passwordEncoder.matches(details.getOldPassword(), user.getPassword())) {
                    throw new BadRequestException("Mật khẩu hiện tại không chính xác!");
                }
            }
            user.setPassword(passwordEncoder.encode(details.getPassword()));
        }

        return userRepository.save(user);
    }


    public void deleteUser(Integer id, User currentUser) {
        if (currentUser.getRole() != User.Role.ADMIN) {
            throw new UnauthorizedException("Chỉ Admin mới có quyền xóa người dùng!");
        }
        User user = getUserById(id);
        userRepository.delete(user);
    }
}