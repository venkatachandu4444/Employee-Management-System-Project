package com.hrms.service;

import com.hrms.dto.request.LoginRequest;
import com.hrms.dto.request.RegisterRequest;
import com.hrms.dto.response.AuthResponse;
import com.hrms.entity.*;
import com.hrms.exception.HrmsException;
import com.hrms.repository.*;
import com.hrms.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.*;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.hrms.repository.EmployeeRepository;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final EmployeeRepository employeeRepository;
    private final JwtUtil jwtUtil;
    private final AuthenticationManager authenticationManager;
    private final UserDetailsService userDetailsService;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;

    @Value("${jwt.expiration}")
    private long jwtExpiration;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw HrmsException.badRequest("An account with this email already exists");
        }

        Role.RoleName roleName;
        try {
            roleName = Role.RoleName.valueOf(request.getRole());
        } catch (IllegalArgumentException e) {
            throw HrmsException.badRequest("Invalid role: " + request.getRole());
        }

        Role role = roleRepository.findByName(roleName)
                .orElseThrow(() -> HrmsException.badRequest("Role not found: " + request.getRole()));

        // Create the User account
        User user = new User();
        user.setEmail(request.getEmail());
        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(role);
        user.setEnabled(true);
        User savedUser = userRepository.save(user);

        // Auto-generate a unique employee code
        String empCode;
        do {
            empCode = "EMP-" + String.format("%04d", (int)(Math.random() * 9000) + 1000);
        } while (employeeRepository.existsByEmployeeCode(empCode));

        // Create a skeleton Employee profile linked to the user
        Employee employee = Employee.builder()
                .employeeCode(empCode)
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .email(request.getEmail())
                .joiningDate(LocalDate.now())
                .user(savedUser)
                .build();
        employeeRepository.save(employee);

        // Generate tokens and return auth response
        UserDetails userDetails = userDetailsService.loadUserByUsername(request.getEmail());
        String accessToken = jwtUtil.generateToken(userDetails);
        String refreshToken = jwtUtil.generateRefreshToken(userDetails);
        savedUser.setRefreshToken(refreshToken);
        userRepository.save(savedUser);

        return buildAuthResponse(accessToken, refreshToken, savedUser);
    }

    @Transactional
    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> HrmsException.unauthorized("Invalid credentials"));

        if (!user.isEnabled()) {
            throw HrmsException.forbidden("Your account has been disabled. Please contact HR.");
        }

        UserDetails userDetails = userDetailsService.loadUserByUsername(request.getEmail());
        String accessToken = jwtUtil.generateToken(userDetails);
        String refreshToken = jwtUtil.generateRefreshToken(userDetails);

        user.setRefreshToken(refreshToken);
        userRepository.save(user);

        return buildAuthResponse(accessToken, refreshToken, user);
    }

    @Transactional(readOnly = true)
    public AuthResponse refreshToken(String refreshToken) {
        User user = userRepository.findByRefreshToken(refreshToken)
                .orElseThrow(() -> HrmsException.unauthorized("Invalid refresh token"));

        UserDetails userDetails = userDetailsService.loadUserByUsername(user.getEmail());

        if (jwtUtil.isTokenExpired(refreshToken)) {
            throw HrmsException.unauthorized("Refresh token has expired. Please login again.");
        }

        String newAccessToken = jwtUtil.generateToken(userDetails);
        return buildAuthResponse(newAccessToken, refreshToken, user);
    }

    @Transactional
    public void logout(String email) {
        userRepository.findByEmail(email).ifPresent(user -> {
            user.setRefreshToken(null);
            userRepository.save(user);
        });
    }

    @Transactional
    public void forgotPassword(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> HrmsException.notFound("User", email));

        // Generate 6-digit OTP
        String otp = String.format("%06d", new java.util.Random().nextInt(999999));
        user.setPasswordResetToken(otp);
        user.setPasswordResetTokenExpiry(LocalDateTime.now().plusMinutes(10));
        userRepository.save(user);

        emailService.sendPasswordResetOtp(email, otp);
    }

    @Transactional
    public void resetPassword(String email, String otp, String newPassword) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> HrmsException.badRequest("Invalid email address"));
                
        if (user.getPasswordResetToken() == null || !user.getPasswordResetToken().equals(otp)) {
            throw HrmsException.badRequest("Invalid OTP");
        }

        if (user.getPasswordResetTokenExpiry().isBefore(LocalDateTime.now())) {
            throw HrmsException.badRequest("OTP has expired. Please request a new one.");
        }

        user.setPassword(passwordEncoder.encode(newPassword));
        user.setPasswordResetToken(null);
        user.setPasswordResetTokenExpiry(null);
        userRepository.save(user);
    }

    private AuthResponse buildAuthResponse(String accessToken, String refreshToken, User user) {
        return AuthResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .tokenType("Bearer")
                .expiresIn(jwtExpiration / 1000)
                .user(AuthResponse.UserInfo.builder()
                        .id(user.getId())
                        .email(user.getEmail())
                        .firstName(user.getFirstName())
                        .lastName(user.getLastName())
                        .role(user.getRole().getName().name())
                        .profilePicture(user.getProfilePicture())
                        .employeeId(user.getEmployee() != null ? user.getEmployee().getId() : null)
                        .build())
                .build();
    }
}
