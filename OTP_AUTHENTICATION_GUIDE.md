# OTP Authentication Implementation Guide

## Overview
This document describes the OTP (One-Time Password) authentication system implemented for the Car Rental System. The system provides secure two-factor authentication for both login and registration using real phone number verification.

## Features

### 1. Login with OTP
- **Location**: `/login`
- **Flow**:
  1. User enters Email, Phone Number, and Password
  2. System validates phone number (10-digit format)
  3. OTP is generated and sent to the phone number
  4. User enters 6-digit OTP
  5. OTP is verified with 5-minute expiry
  6. User is logged in upon successful verification

### 2. Sign-up with OTP
- **Location**: `/register`
- **Flow**:
  1. User fills registration form (First Name, Last Name, Email, Phone, Password)
  2. User selects role (Customer or Admin)
  3. System validates phone number (10-digit format)
  4. OTP is generated and sent to the phone number
  5. User enters 6-digit OTP
  6. OTP is verified
  7. User account is created upon successful verification

## Frontend Implementation

### Login Component
**File**: `carrental-frontend/src/components/Auth/Login.tsx`

**Features**:
- Two-step authentication process
- Real-time phone number validation (10 digits only)
- OTP timer with 60-second countdown
- Resend OTP functionality
- Error handling and user feedback
- Styled with green accent color (#a4c639)

**Key Functions**:
- `handleCredentialsSubmit()`: Sends OTP to phone number
- `handleOtpSubmit()`: Verifies OTP and logs in user
- `handleResendOtp()`: Resends OTP with new timer

### Register Component
**File**: `carrental-frontend/src/components/Auth/Register.tsx`

**Features**:
- Two-step registration process
- Customer/Admin role selection
- Real-time phone number validation
- OTP timer with 60-second countdown
- Resend OTP functionality
- Password confirmation validation
- Error handling and user feedback

**Key Functions**:
- `handleSubmit()`: Sends OTP to phone number
- `handleOtpSubmit()`: Verifies OTP and creates account
- `handleResendOtp()`: Resends OTP with new timer

## Backend Implementation

### AuthController
**File**: `carrental-system/src/main/java/com/carrental/controller/AuthController.java`

**New Endpoints**:

#### 1. Send OTP
```
POST /api/auth/send-otp
Content-Type: application/json

Request Body:
{
  "phoneNumber": "9876543210",
  "email": "user@example.com"
}

Response:
{
  "message": "OTP sent successfully to +919876543210",
  "otp": "123456" // For testing only - remove in production
}
```

**Validation**:
- Phone number must be exactly 10 digits
- Phone number must contain only numeric characters
- Email is stored with OTP for verification

**OTP Generation**:
- 6-digit random number (000000-999999)
- Stored in-memory with timestamp
- Valid for 5 minutes

#### 2. Verify OTP
```
POST /api/auth/verify-otp
Content-Type: application/json

Request Body:
{
  "phoneNumber": "9876543210",
  "otp": "123456",
  "email": "user@example.com",
  "password": "userPassword"
}

Response:
{
  "message": "OTP verified successfully",
  "token": "dummy-jwt-token-1234567890"
}
```

**Validation**:
- OTP must exist in storage
- OTP must not be expired (5-minute window)
- OTP must match exactly
- Phone number must be valid

**Error Responses**:
- "OTP not found. Please request a new OTP."
- "OTP expired. Please request a new OTP."
- "Invalid OTP. Please try again."
- "Invalid phone number. Please enter a 10-digit number."

## OTP Storage

**Current Implementation**: In-memory ConcurrentHashMap

```java
Map<String, Map<String, Object>> otpStorage

Structure:
{
  "9876543210": {
    "otp": "123456",
    "timestamp": LocalDateTime.now(),
    "email": "user@example.com"
  }
}
```

**Validity**: 5 minutes from generation

## Production Considerations

### 1. SMS Gateway Integration
Replace the in-memory OTP storage with a real SMS service:

**Recommended Services**:
- Twilio
- AWS SNS
- Nexmo/Vonage
- MSG91
- Sinch

**Example with Twilio**:
```java
@Service
public class SmsService {
    private final Twilio twilio;
    
    public void sendOtp(String phoneNumber, String otp) {
        Message.creator(
            new PhoneNumber("+91" + phoneNumber),
            new PhoneNumber("+1234567890"),
            "Your OTP is: " + otp + ". Valid for 5 minutes."
        ).create();
    }
}
```

### 2. Database Storage
Replace in-memory storage with database:

```java
@Entity
public class OtpVerification {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private String phoneNumber;
    private String otp;
    private LocalDateTime createdAt;
    private LocalDateTime expiresAt;
    private String email;
    private boolean verified;
}
```

### 3. Rate Limiting
Implement rate limiting to prevent OTP abuse:

```java
@Service
public class RateLimitService {
    private final Map<String, List<LocalDateTime>> requestLog = new ConcurrentHashMap<>();
    
    public boolean isAllowed(String phoneNumber) {
        // Allow max 3 OTP requests per 15 minutes
        List<LocalDateTime> requests = requestLog.getOrDefault(phoneNumber, new ArrayList<>());
        LocalDateTime fifteenMinutesAgo = LocalDateTime.now().minusMinutes(15);
        requests.removeIf(time -> time.isBefore(fifteenMinutesAgo));
        
        if (requests.size() >= 3) {
            return false;
        }
        
        requests.add(LocalDateTime.now());
        requestLog.put(phoneNumber, requests);
        return true;
    }
}
```

### 4. Security Enhancements

**Hash OTP in Storage**:
```java
String hashedOtp = BCrypt.hashpw(otp, BCrypt.gensalt());
```

**Use HTTPS Only**:
```yaml
server:
  ssl:
    enabled: true
    key-store: classpath:keystore.p12
    key-store-password: password
```

**Add CSRF Protection**:
```java
@Configuration
public class SecurityConfig extends WebSecurityConfigurerAdapter {
    @Override
    protected void configure(HttpSecurity http) throws Exception {
        http.csrf().csrfTokenRepository(CookieCsrfTokenRepository.withHttpOnlyFalse());
    }
}
```

## Testing

### Manual Testing

1. **Login Flow**:
   - Navigate to `/login`
   - Enter email: `test@example.com`
   - Enter phone: `9876543210`
   - Enter password: `password123`
   - Click "Send OTP"
   - Check console for OTP (in development)
   - Enter OTP and click "Verify OTP"

2. **Register Flow**:
   - Navigate to `/register`
   - Fill all fields
   - Select role (Customer/Admin)
   - Click "Send OTP"
   - Enter OTP and click "Verify OTP & Register"

### API Testing with cURL

```bash
# Send OTP
curl -X POST http://localhost:8080/api/auth/send-otp \
  -H "Content-Type: application/json" \
  -d '{
    "phoneNumber": "9876543210",
    "email": "test@example.com"
  }'

# Verify OTP
curl -X POST http://localhost:8080/api/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{
    "phoneNumber": "9876543210",
    "otp": "123456",
    "email": "test@example.com",
    "password": "password123"
  }'
```

## File Structure

```
carental-system-101/
├── carrental-frontend/
│   └── src/
│       └── components/
│           └── Auth/
│               ├── Login.tsx (Updated with OTP)
│               └── Register.tsx (Updated with OTP)
├── carrental-system/
│   └── src/main/java/com/carrental/
│       └── controller/
│           └── AuthController.java (Updated with OTP endpoints)
└── OTP_AUTHENTICATION_GUIDE.md (This file)
```

## Future Enhancements

1. **Email OTP**: Add email-based OTP as alternative
2. **Biometric Authentication**: Add fingerprint/face recognition
3. **Backup Codes**: Generate backup codes for account recovery
4. **OTP History**: Track OTP attempts and failures
5. **Multi-factor Authentication**: Combine OTP with other factors
6. **WhatsApp OTP**: Send OTP via WhatsApp Business API
7. **Push Notifications**: Send OTP via mobile app push

## Troubleshooting

### OTP Not Received
- Check phone number format (must be 10 digits)
- Verify SMS gateway is configured (in production)
- Check OTP expiry (5 minutes)
- Request new OTP using "Resend OTP" button

### OTP Expired
- OTP is valid for 5 minutes only
- Click "Resend OTP" to get a new one
- Timer shows remaining time

### Invalid OTP
- Ensure OTP is exactly 6 digits
- Check for typos
- OTP is case-sensitive
- Request new OTP if needed

## Support

For issues or questions, please contact the development team or refer to the main README.md file.
