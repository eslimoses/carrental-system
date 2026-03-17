import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '@/api/auth';
import { User } from '@/types';

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(authAPI.getCurrentUser());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const login = useCallback(async (email: string, password: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await authAPI.login(email, password);
      // Backend returns user data directly with token as a field
      const userData = response.data;
      const { token, ...userWithoutToken } = userData;
      
      authAPI.setAuthToken(token);
      
      // Store a "lite" version of user to prevent QuotaExceededError (caused by base64 photos)
      const liteUser = { ...userWithoutToken };
      const largeFields = ['licensePhotoFront', 'licensePhotoBack', 'profilePhoto'];
      
      try {
        localStorage.setItem('user', JSON.stringify(liteUser));
      } catch (e) {
        // If still fails, strip the large fields and try again
        largeFields.forEach(field => delete (liteUser as any)[field]);
        try {
          localStorage.setItem('user', JSON.stringify(liteUser));
        } catch (innerE) {
          console.error('Failed to save user even after stripping photos', innerE);
        }
      }
      
      // Remove the redundant 'currentUser' key that was causing double storage
      localStorage.removeItem('currentUser');
      
      setUser(userData);
      
      const from = (window.history.state as any)?.usr?.from || (userData.role === 'CUSTOMER' ? '/dashboard' : '/admin');
      navigate(from);
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  const logout = useCallback(() => {
    authAPI.logout();
    setUser(null);
    navigate('/login');
  }, [navigate]);

  const registerCustomer = useCallback(async (userData: Partial<User> & { password: string }) => {
    setLoading(true);
    setError(null);
    try {
      await authAPI.registerCustomer(userData);
      navigate('/login');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  const registerAdmin = useCallback(async (userData: Partial<User> & { password: string }) => {
    setLoading(true);
    setError(null);
    try {
      await authAPI.registerAdmin(userData);
      navigate('/login');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  const updateUserProfile = useCallback((updatedUserData: Partial<User>) => {
    const updatedUser = { ...user, ...updatedUserData } as User;
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
  }, [user]);

  return {
    user,
    loading,
    error,
    login,
    logout,
    registerCustomer,
    registerAdmin,
    updateUserProfile,
    isAuthenticated: !!user,
  };
};
