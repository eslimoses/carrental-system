import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiMail, FiLock, FiEye, FiEyeOff } from 'react-icons/fi';
const LOGO_URL = 'https://st3.depositphotos.com/22052918/32067/v/450/depositphotos_320674452-stock-illustration-letter-mg-slice-colorful-logo.jpg';

import { useAuth } from '../../hooks';

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const { login, loading, error: authError } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    await login(email, password);
  };
  
  const error = authError;

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#0f1629' }}>
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px' }}>
        <div style={{ maxWidth: '450px', width: '100%' }}>
          {/* Logo */}
          <div style={{ textAlign: 'center', marginBottom: '30px' }}>
            <img src={LOGO_URL} alt="MotoGlide" style={{ width: '80px', height: '80px', borderRadius: '15px', marginBottom: '15px' }} />
            <h1 style={{ color: '#d4a574', fontSize: '32px', fontWeight: 'bold', margin: 0 }}>MotoGlide</h1>
            <p style={{ color: '#b0b8c8', marginTop: '8px' }}>Premium Car Rentals</p>
          </div>
          
          <div style={{ padding: '40px', backgroundColor: '#1a1f3a', borderRadius: '16px', boxShadow: '0 8px 32px rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)' }}>
            <h2 style={{ textAlign: 'center', marginBottom: '30px', fontSize: '28px', fontWeight: 'bold', color: '#ffffff' }}>Welcome Back</h2>
            
            {error && (
              <div style={{ 
                backgroundColor: 'rgba(220, 53, 69, 0.2)', 
                color: '#ff6b6b', 
                padding: '12px', 
                borderRadius: '8px', 
                marginBottom: '20px', 
                fontSize: '14px', 
                border: '1px solid rgba(220, 53, 69, 0.3)',
                textAlign: 'center'
              }}>
                {error}
              </div>
            )}
            
            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#d4a574' }}>
                  Email Address
                </label>
                <div style={{ position: 'relative' }}>
                  <FiMail style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#666', fontSize: '18px' }} />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    style={{ 
                      width: '100%', 
                      padding: '14px 14px 14px 45px', 
                      border: '2px solid rgba(255,255,255,0.1)', 
                      borderRadius: '10px', 
                      fontSize: '15px', 
                      boxSizing: 'border-box', 
                      backgroundColor: '#0f1629', 
                      color: '#ffffff'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#d4a574'}
                    onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                    required
                  />
                </div>
              </div>
              
              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#d4a574' }}>
                  Password
                </label>
                <div style={{ position: 'relative' }}>
                  <FiLock style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#666', fontSize: '18px' }} />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    style={{ 
                      width: '100%', 
                      padding: '14px 45px 14px 45px', 
                      border: '2px solid rgba(255,255,255,0.1)', 
                      borderRadius: '10px', 
                      fontSize: '15px', 
                      boxSizing: 'border-box', 
                      backgroundColor: '#0f1629', 
                      color: '#ffffff'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#d4a574'}
                    onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#666', fontSize: '18px' }}
                  >
                    {showPassword ? <FiEyeOff /> : <FiEye />}
                  </button>
                </div>
              </div>
              
              <button
                type="submit"
                disabled={loading}
                style={{ 
                  width: '100%', 
                  padding: '16px', 
                  backgroundColor: '#d4a574', 
                  color: '#1a1f3a', 
                  border: 'none', 
                  borderRadius: '30px', 
                  fontSize: '18px', 
                  fontWeight: 'bold', 
                  cursor: loading ? 'not-allowed' : 'pointer',
                  opacity: loading ? 0.7 : 1,
                  boxShadow: '0 4px 15px rgba(212, 165, 116, 0.3)'
                }}
              >
                {loading ? 'SIGNING IN...' : 'SIGN IN'}
              </button>
            </form>
            
            <div style={{ textAlign: 'center', marginTop: '25px' }}>
              <p style={{ color: '#b0b8c8', fontSize: '15px' }}>
                Don't have an account?{' '}
                <Link to="/register" style={{ color: '#d4a574', textDecoration: 'none', fontWeight: '600' }}>
                  Sign Up
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
