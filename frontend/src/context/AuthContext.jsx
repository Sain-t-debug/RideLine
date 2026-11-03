/**
 * Authentication Context — Per-Tab Isolated Sessions
 * Manages user authentication state independently per browser tab using sessionStorage.
 * Allows multiple different users (Admin, Driver, Customer, Guest) to be logged in
 * simultaneously across separate tabs in the same browser without cross-tab session syncing.
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  // Initialize user from this tab's sessionStorage (immediate load without flicker on page refresh)
  const [user, setUser] = useState(() => {
    try {
      // Clean up any legacy shared localStorage tokens from previous builds
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');

      const cachedUser = sessionStorage.getItem('user');
      return cachedUser ? JSON.parse(cachedUser) : null;
    } catch (e) {
      return null;
    }
  });

  const [loading, setLoading] = useState(() => {
    // If this tab has a stored token, start in loading state to verify with backend
    return !!sessionStorage.getItem('accessToken');
  });

  const [error, setError] = useState(null);

  // Check if this specific tab has an active token, and verify it with /auth/me
  const checkAuth = async () => {
    const tabToken = sessionStorage.getItem('accessToken');

    // If this tab has no token, it is an independent guest tab — do NOT inherit cookies from other tabs
    if (!tabToken) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const res = await api.get('/auth/me');
      if (res.data?.success && res.data?.user) {
        setUser(res.data.user);
        sessionStorage.setItem('user', JSON.stringify(res.data.user));
      } else {
        setUser(null);
        sessionStorage.removeItem('accessToken');
        sessionStorage.removeItem('refreshToken');
        sessionStorage.removeItem('user');
      }
    } catch (err) {
      setUser(null);
      sessionStorage.removeItem('accessToken');
      sessionStorage.removeItem('refreshToken');
      sessionStorage.removeItem('user');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkAuth();

    const handleSessionExpired = () => {
      setUser(null);
      sessionStorage.removeItem('accessToken');
      sessionStorage.removeItem('refreshToken');
      sessionStorage.removeItem('user');
    };

    window.addEventListener('auth:session-expired', handleSessionExpired);
    return () => window.removeEventListener('auth:session-expired', handleSessionExpired);
  }, []);

  const login = async (email, password) => {
    setError(null);
    try {
      const res = await api.post('/auth/login', { email, password });
      if (res.data?.success && res.data?.user) {
        if (res.data.accessToken) {
          sessionStorage.setItem('accessToken', res.data.accessToken);
        }
        if (res.data.refreshToken) {
          sessionStorage.setItem('refreshToken', res.data.refreshToken);
        }
        sessionStorage.setItem('user', JSON.stringify(res.data.user));
        setUser(res.data.user);
        return res.data.user;
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed. Please check your credentials.';
      setError(msg);
      throw new Error(msg);
    }
  };

  const register = async ({ name, email, phone, password }) => {
    setError(null);
    try {
      const res = await api.post('/auth/register', { name, email, phone, password });
      if (res.data?.success && res.data?.user) {
        if (res.data.accessToken) {
          sessionStorage.setItem('accessToken', res.data.accessToken);
        }
        if (res.data.refreshToken) {
          sessionStorage.setItem('refreshToken', res.data.refreshToken);
        }
        sessionStorage.setItem('user', JSON.stringify(res.data.user));
        setUser(res.data.user);
        return res.data.user;
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed.';
      setError(msg);
      throw new Error(msg);
    }
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (err) {
      console.warn('Logout error ignored:', err.message);
    } finally {
      // Clear session strictly for this specific tab
      sessionStorage.removeItem('accessToken');
      sessionStorage.removeItem('refreshToken');
      sessionStorage.removeItem('user');
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, error, login, register, logout, checkAuth }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
