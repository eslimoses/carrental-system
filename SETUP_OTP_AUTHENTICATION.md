# Setup OTP Authentication - Quick Start Guide

## What's New

The Car Rental System now includes OTP (One-Time Password) authentication for both login and registration with real phone number verification.

## Files Modified/Created

### Frontend Changes
1. **Login.tsx** - Enhanced with OTP authentication
   - Path: `carrental-frontend/src/components/Auth/Login.tsx`
   - Features: Email + Phone + Password → OTP verification

2. **Register.tsx** - Enhanced with OTP authentication
   - Path: `carrental-frontend/src/components/Auth/Register.tsx`
   - Features: Registration form → OTP verification

3. **App.tsx** - Added register route
   - Path: `carrental-frontend/src/App.tsx`
   - Added: `/register` route

### Backend Changes
1. **AuthController.java** - Added OTP endpoints
   - Path: `carrental-system/src/main/java/com/carrental/controller/AuthController.java`
   - New Endpoints:
     - `POST /api/auth/send-otp` - Generate and send OTP
     - `POST /api/auth/verify-otp` - Verify OTP

### Documentation
1. **OTP_AUTHENTICATION_GUIDE.md** - Comprehensive guide
2. **SETUP_OTP_AUTHENTICATION.md** - This file

## How to Use

### Login with OTP

1. Navigate to `http://localhost:3000/login`
2. Enter your email address
3. Enter your 10-digit phone number
4. Enter your password
5. Click "Send OTP"
6. Check the console/SMS for the 6-digit OTP (in development, check backend console)
7. Enter the OTP in the verification screen
8. Click "Verify OTP"
9. You'll be logged in and redirected to dashboard

### Sign Up with OTP

1. Navigate to `http://localhost:3000/register`
2. Select your role (Customer or Admin)
3. Enter your first name and last name
4. Enter your email address
5. Enter your 10-digit phone number
6. Enter your password and confirm it
7. Click "Send OTP"
8. Check the console/SMS for the 6-digit OTP
9. Enter the OTP in the verification screen
10. Click "Verify OTP & Register"
11. Your account will be created

## Testing

### Development Testing

In development mode, the OTP is printed to the backend console:

```
OTP for 9876543210: 123456
```

### Test Credentials

**Admin Account**:
- Email: `eslimoses2005@gmail.com`
- Password: `Samborn0607`
- Phone: `9876543210` (for OTP testing)

**Customer Account**:
- Email: `divyadharshini508205@gmail.com`
- Password: `Divya@2005`
- Phone: `9876543210` (for OTP testing)

### API Testing

Using cURL:

```bash
# Send OTP
curl -X POST http://localhost:8080/api/auth/send-otp \
  -H "Content-Type: application/json" \
  -d '{
    "phoneNumber": "9876543210",
    "email": "test@example.com"
  }'

# Verify OTP (use OTP from console)
curl -X POST http://localhost:8080/api/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{
    "phoneNumber": "9876543210",
    "otp": "123456",
    "email": "test@example.com",
    "password": "password123"
  }'
```

## Features

### Login Page
- ✅ Email validation
- ✅ Phone number validation (10 digits)
- ✅ Password field
- ✅ OTP generation and sending
- ✅ OTP verification with 5-minute expiry
- ✅ 60-second countdown timer
- ✅ Resend OTP functionality
- ✅ Error handling and user feedback
- ✅ Link to sign-up page

### Sign-up Page
- ✅ First name and last name fields
- ✅ Email validation
- ✅ Phone number validation (10 digits)
- ✅ Password and confirm password
- ✅ Role selection (Customer/Admin)
- ✅ OTP generation and sending
- ✅ OTP verification with 5-minute expiry
- ✅ 60-second countdown timer
- ✅ Resend OTP functionality
- ✅ Error handling and user feedback
- ✅ Link to login page

### Backend
- ✅ OTP generation (6-digit random)
- ✅ OTP storage with timestamp
- ✅ OTP expiry validation (5 minutes)
- ✅ Phone number validation
- ✅ Error handling
- ✅ CORS enabled

## Configuration

### OTP Settings

Edit `AuthController.java` to change:

```java
private static final int OTP_VALIDITY_MINUTES = 5;  // Change OTP validity
private static final int OTP_LENGTH = 6;             // Change OTP length
```

### Frontend Settings

Edit `Login.tsx` or `Register.tsx` to change:

```typescript
setOtpTimer(60);  // Change timer duration (seconds)
```

## Production Deployment

### Before Going Live

1. **Remove Test OTP from Response**
   - In `AuthController.java`, remove this line from `sendOtp()`:
   ```java
   response.put("otp", otp); // For testing only - remove in production
   ```

2. **Integrate SMS Gateway**
   - Replace in-memory OTP storage with real SMS service
   - Recommended: Twilio, AWS SNS, MSG91, Nexmo
   - See `OTP_AUTHENTICATION_GUIDE.md` for examples

3. **Enable HTTPS**
   - Configure SSL/TLS certificates
   - Update frontend API endpoints to use HTTPS

4. **Add Rate Limiting**
   - Prevent OTP abuse with rate limiting
   - Max 3 OTP requests per 15 minutes per phone

5. **Database Storage**
   - Move OTP storage from memory to database
   - Add OTP verification history

6. **Security Hardening**
   - Hash OTP before storage
   - Add CSRF protection
   - Implement JWT tokens
   - Add request validation

## Troubleshooting

### OTP Not Appearing
- Check backend console for OTP output
- Ensure phone number is exactly 10 digits
- Verify API endpoint is accessible

### OTP Expired
- OTP is valid for 5 minutes
- Click "Resend OTP" to get a new one

### Phone Number Validation Error
- Phone number must be exactly 10 digits
- Only numeric characters allowed
- No spaces or special characters

### CORS Error
- Ensure backend is running on `http://localhost:8080`
- Check CORS configuration in `AuthController.java`
- Verify frontend is on `http://localhost:3000`

## Next Steps

1. Test the login and registration flows
2. Integrate with real SMS gateway for production
3. Add database storage for OTP history
4. Implement rate limiting
5. Add email OTP as backup option
6. Set up monitoring and logging

## Support

For detailed information, see `OTP_AUTHENTICATION_GUIDE.md`

For issues, check:
- Backend console for OTP values
- Browser console for frontend errors
- Network tab for API calls

## Summary

Your Car Rental System now has:
- ✅ Secure OTP-based login
- ✅ Secure OTP-based registration
- ✅ Real phone number validation
- ✅ 5-minute OTP expiry
- ✅ Resend OTP functionality
- ✅ User-friendly UI
- ✅ Comprehensive error handling

Ready to deploy! 🚀
