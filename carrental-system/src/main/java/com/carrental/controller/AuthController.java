package com.carrental.controller;

import com.carrental.dto.LoginRequest;
import com.carrental.dto.LoginResponse;
import com.carrental.dto.UserDTO;
import com.carrental.entity.User;
import com.carrental.service.UserService;
import com.carrental.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Random;
import java.util.concurrent.ConcurrentHashMap;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;

import java.util.Collections;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AuthController {
    private final UserService userService;
    private final NotificationService notificationService;
    
    // In-memory OTP storage (email -> {otp, timestamp})
    private static final Map<String, Map<String, Object>> otpStorage = new ConcurrentHashMap<>();
    private static final Map<String, UserDTO> pendingSignups = new ConcurrentHashMap<>();
    private static final int OTP_VALIDITY_MINUTES = 10;
    private static final int OTP_LENGTH = 6;

    @PostMapping("/register/customer")
    public ResponseEntity<?> registerCustomer(@RequestBody UserDTO userDTO) {
        try {
            String email = userDTO.getEmail();
            if (email == null || !email.contains("@")) {
                 throw new RuntimeException("Invalid email address");
            }
            
            // Generate OTP
            String otp = String.format("%06d", new Random().nextInt(1000000));
            
            // Store details temporarily
            pendingSignups.put(email, userDTO);
            
            Map<String, Object> otpData = new HashMap<>();
            otpData.put("otp", otp);
            otpData.put("timestamp", LocalDateTime.now());
            otpStorage.put(email, otpData);
            
            // Send OTP to Gmail
            notificationService.sendOtpEmail(email, userDTO.getFirstName(), otp);
            
            return ResponseEntity.ok(Collections.singletonMap("message", "OTP sent to your email. Please verify to complete registration."));
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @PostMapping("/register/verify")
    public ResponseEntity<?> verifyRegistration(@RequestBody Map<String, String> request) {
        try {
            String email = request.get("email");
            String otp = request.get("otp");
            
            if (!otpStorage.containsKey(email) || !pendingSignups.containsKey(email)) {
                throw new RuntimeException("Invalid registration request or OTP expired");
            }
            
            Map<String, Object> otpData = otpStorage.get(email);
            String storedOtp = (String) otpData.get("otp");
            LocalDateTime timestamp = (LocalDateTime) otpData.get("timestamp");
            
            if (ChronoUnit.MINUTES.between(timestamp, LocalDateTime.now()) > OTP_VALIDITY_MINUTES) {
                otpStorage.remove(email);
                pendingSignups.remove(email);
                throw new RuntimeException("OTP expired");
            }
            
            if (!storedOtp.equals(otp)) {
                throw new RuntimeException("Invalid OTP");
            }
            
            // On success, finalize registration
            UserDTO userDTO = pendingSignups.get(email);
            User user = userService.registerUser(userDTO, User.UserRole.CUSTOMER);
            
            // Cleanup
            otpStorage.remove(email);
            pendingSignups.remove(email);
            
            return ResponseEntity.ok(createLoginResponse(user, "Registration successful"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Collections.singletonMap("message", e.getMessage()));
        }
    }

    @PostMapping("/register/admin")
    public ResponseEntity<?> registerAdmin(@RequestBody UserDTO userDTO) {
        try {
            User user = userService.registerUser(userDTO, User.UserRole.ADMIN);
            return ResponseEntity.ok(createLoginResponse(user, "Admin registration successful"));
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @GetMapping("/reset-passwords")
    public ResponseEntity<?> resetPasswords() {
        try {
            // Reset admin password
            User admin = userService.getUserByEmail("eslimoses2005@gmail.com");
            admin.setPassword(new org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder().encode("Samborn0607"));
            userService.saveUser(admin);
            
            // Reset customer password
            User customer = userService.getUserByEmail("divyadharshini508205@gmail.com");
            customer.setPassword(new org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder().encode("Divya@2005"));
            userService.saveUser(customer);
            
            return ResponseEntity.ok("Passwords reset successfully");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest loginRequest) {
        try {
            User user = userService.authenticateUser(loginRequest.getEmail(), loginRequest.getPassword());
            return ResponseEntity.ok(createLoginResponse(user, "Login successful"));
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @PutMapping("/profile/{userId}")
    public ResponseEntity<?> updateProfile(@PathVariable Long userId, @RequestBody Map<String, String> request) {
        try {
            User user = userService.getUserById(userId);
            if (user == null) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "User not found");
                return ResponseEntity.badRequest().body(error);
            }
            
            // Update fields if provided
            if (request.containsKey("firstName")) user.setFirstName(request.get("firstName"));
            if (request.containsKey("lastName")) user.setLastName(request.get("lastName"));
            if (request.containsKey("phoneNumber")) user.setPhoneNumber(request.get("phoneNumber"));
            if (request.containsKey("dateOfBirth")) user.setDateOfBirth(request.get("dateOfBirth"));
            if (request.containsKey("licensePhotoFront")) user.setLicensePhotoFront(request.get("licensePhotoFront"));
            if (request.containsKey("licensePhotoBack")) user.setLicensePhotoBack(request.get("licensePhotoBack"));
            if (request.containsKey("profilePhoto")) user.setProfilePhoto(request.get("profilePhoto"));
            if (request.containsKey("city")) user.setCity(request.get("city"));
            if (request.containsKey("address")) user.setAddress(request.get("address"));
            
            userService.saveUser(user);
            
            Map<String, String> response = new HashMap<>();
            response.put("message", "Profile updated successfully");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Error updating profile: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @GetMapping("/profile/{userId}")
    public ResponseEntity<?> getProfile(@PathVariable Long userId) {
        try {
            User user = userService.getUserById(userId);
            if (user == null) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "User not found");
                return ResponseEntity.badRequest().body(error);
            }
            
            return ResponseEntity.ok(user);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Error fetching profile: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    private LoginResponse createLoginResponse(User user, String message) {
        return LoginResponse.builder()
                .id(user.getId())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .email(user.getEmail())
                .phoneNumber(user.getPhoneNumber())
                .role(user.getRole().toString())
                .city(user.getCity())
                .active(user.isActive())
                .dateOfBirth(user.getDateOfBirth())
                .profilePhoto(user.getProfilePhoto())
                .licensePhotoFront(user.getLicensePhotoFront())
                .licensePhotoBack(user.getLicensePhotoBack())
                .address(user.getAddress())
                .token("dummy-jwt-token-" + user.getId())
                .message(message)
                .build();
    }
}
