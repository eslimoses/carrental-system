import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FiUser, FiMail, FiLock, FiEye, FiEyeOff } from 'react-icons/fi';

import { authAPI } from '@/api/auth';

const Register: React.FC = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    password: '',
    confirmPassword: '',
  });
  const [otp, setOtp] = useState('');
  const [showOtpField, setShowOtpField] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!showOtpField) {
      if (formData.password !== formData.confirmPassword) {
        setError('Passwords do not match');
        return;
      }
      
      if (formData.password.length < 6) {
        setError('Password must be at least 6 characters');
        return;
      }

      if (formData.phoneNumber.length !== 10) {
        setError('Please enter a valid 10-digit phone number');
        return;
      }
      
      setLoading(true);
      try {
        const is_admin = formData.email.includes('admin') || formData.email.includes('eslimoses2005@gmail.com');
        const registerData = {
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          phoneNumber: formData.phoneNumber,
          password: formData.password
        };
        
        if (is_admin) {
          const response = await authAPI.registerAdmin(registerData);
          const { token, ...user } = response.data;
          localStorage.setItem('token', token);
          localStorage.setItem('user', JSON.stringify(user));
          setSuccess(true);
          setTimeout(() => navigate('/admin'), 1500);
        } else {
          // Regular customer - trigger OTP
          await authAPI.registerCustomer(registerData);
          setShowOtpField(true);
        }
      } catch (err: any) {
        setError(err.response?.data?.message || 'Registration failed. Please try again.');
      } finally {
        setLoading(false);
      }
    } else {
      // Handle OTP verification
      if (otp.length !== 6) {
        setError('Please enter a 6-digit OTP');
        return;
      }

      setLoading(true);
      try {
        const response = await authAPI.verifyRegistration(formData.email, otp);
        const { token, ...userWithoutToken } = response.data;
        
        authAPI.setAuthToken(token);
        
        // Store a "lite" version of user to prevent QuotaExceededError
        const liteUser = { ...userWithoutToken };
        const largeFields = ['licensePhotoFront', 'licensePhotoBack', 'profilePhoto'];
        
        try {
          localStorage.setItem('user', JSON.stringify(liteUser));
        } catch (e) {
          largeFields.forEach(field => delete (liteUser as any)[field]);
          try {
            localStorage.setItem('user', JSON.stringify(liteUser));
          } catch (innerE) {
            console.error('Failed to save user in Register', innerE);
          }
        }
        
        localStorage.removeItem('currentUser');
        
        setSuccess(true);
        setTimeout(() => navigate('/dashboard'), 1500);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Invalid OTP. Please try again.');
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#1a1f3a' }}>
      {/* Sign Up Form */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px' }}>
        <div style={{ maxWidth: '500px', width: '100%', padding: '40px', backgroundColor: '#d4a574', borderRadius: '12px', boxShadow: '0 8px 24px rgba(0,0,0,0.2)' }}>
          <h2 style={{ textAlign: 'center', marginBottom: '30px', fontSize: '32px', fontWeight: 'bold', color: '#1a1f3a', letterSpacing: '2px' }}>SIGN UP</h2>
          
          {error && (
            <div style={{ backgroundColor: 'rgba(220, 53, 69, 0.2)', color: '#dc3545', padding: '12px', borderRadius: '8px', marginBottom: '16px', fontSize: '14px', border: '1px solid rgba(220, 53, 69, 0.3)' }}>
              {error}
            </div>
          )}
          
          {success && (
            <div style={{ backgroundColor: 'rgba(40, 167, 69, 0.2)', color: '#28a745', padding: '12px', borderRadius: '8px', marginBottom: '16px', fontSize: '14px', border: '1px solid rgba(40, 167, 69, 0.3)', textAlign: 'center' }}>
              ✅ Registration successful! Redirecting to dashboard...
            </div>
          )}
        
          <form onSubmit={handleSubmit}>
            {!showOtpField ? (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#1a1f3a' }}>First Name</label>
                    <div style={{ position: 'relative' }}>
                      <FiUser style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#666' }} />
                      <input
                        type="text"
                        name="firstName"
                        value={formData.firstName}
                        onChange={handleChange}
                        placeholder="John"
                        style={{ width: '100%', padding: '12px 12px 12px 40px', border: 'none', borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box', backgroundColor: 'white', color: '#333' }}
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#1a1f3a' }}>Last Name</label>
                    <div style={{ position: 'relative' }}>
                      <FiUser style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#666' }} />
                      <input
                        type="text"
                        name="lastName"
                        value={formData.lastName}
                        onChange={handleChange}
                        placeholder="Doe"
                        style={{ width: '100%', padding: '12px 12px 12px 40px', border: 'none', borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box', backgroundColor: 'white', color: '#333' }}
                        required
                      />
                    </div>
                  </div>
                </div>
                
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#1a1f3a' }}>Email Address</label>
                  <div style={{ position: 'relative' }}>
                    <FiMail style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#666' }} />
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="john@example.com"
                      style={{ width: '100%', padding: '12px 12px 12px 40px', border: 'none', borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box', backgroundColor: 'white', color: '#333' }}
                      required
                    />
                  </div>
                </div>

                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#1a1f3a' }}>Phone Number</label>
                  <div style={{ position: 'relative' }}>
                    <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#666', fontSize: '14px', fontWeight: 'bold' }}>+91</span>
                    <input
                      type="tel"
                      name="phoneNumber"
                      value={formData.phoneNumber}
                      onChange={handleChange}
                      placeholder="10-digit mobile number"
                      maxLength={10}
                      style={{ width: '100%', padding: '12px 12px 12px 45px', border: 'none', borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box', backgroundColor: 'white', color: '#333' }}
                      required
                    />
                  </div>
                </div>
                
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#1a1f3a' }}>Password</label>
                  <div style={{ position: 'relative' }}>
                    <FiLock style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#666' }} />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Min 6 characters"
                      style={{ width: '100%', padding: '12px 40px 12px 40px', border: 'none', borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box', backgroundColor: 'white', color: '#333' }}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#666' }}
                    >
                      {showPassword ? <FiEyeOff /> : <FiEye />}
                    </button>
                  </div>
                </div>
                
                <div style={{ marginBottom: '24px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#1a1f3a' }}>Confirm Password</label>
                  <div style={{ position: 'relative' }}>
                    <FiLock style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#666' }} />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      placeholder="Confirm your password"
                      style={{ width: '100%', padding: '12px 12px 12px 40px', border: 'none', borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box', backgroundColor: 'white', color: '#333' }}
                      required
                    />
                  </div>
                </div>
              </>
            ) : (
              <div style={{ marginBottom: '24px' }}>
                <p style={{ color: '#1a1f3a', marginBottom: '16px', textAlign: 'center', fontSize: '14px' }}>
                  An OTP has been sent to <strong>{formData.email}</strong> via Gmail.
                </p>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#1a1f3a' }}>Enter 6-Digit OTP</label>
                <input
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="000 000"
                  style={{ width: '100%', padding: '12px', border: 'none', borderRadius: '6px', fontSize: '24px', textAlign: 'center', letterSpacing: '8px', boxSizing: 'border-box', backgroundColor: 'white', color: '#333' }}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowOtpField(false)}
                  style={{ display: 'block', margin: '16px auto 0', background: 'none', border: 'none', color: '#1a1f3a', textDecoration: 'underline', cursor: 'pointer', fontSize: '13px' }}
                >
                  Edit phone number
                </button>
              </div>
            )}
            
            <button
              type="submit"
              disabled={loading || success}
              style={{ 
                width: '100%', 
                padding: '14px', 
                backgroundColor: '#1a1f3a', 
                color: 'white', 
                border: 'none', 
                borderRadius: '6px', 
                fontSize: '16px', 
                fontWeight: 'bold', 
                cursor: (loading || success) ? 'not-allowed' : 'pointer', 
                opacity: (loading || success) ? 0.6 : 1,
                transition: 'all 0.3s ease'
              }}
            >
              {loading ? (showOtpField ? 'Verifying...' : 'Sending OTP...') : success ? 'Success!' : showOtpField ? 'VERIFY & SIGN UP' : 'SIGN UP'}
            </button>
          </form>
          
          <p style={{ marginTop: '24px', textAlign: 'center', color: '#1a1f3a', fontSize: '14px' }}>
            Already have an account?{' '}
            <Link 
              to="/login" 
              style={{ color: '#1a1f3a', textDecoration: 'none', fontWeight: 'bold', borderBottom: '2px solid #1a1f3a' }}
            >
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
