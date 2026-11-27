import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../api/services';

const DEFAULT_ADMIN = {
  id: 1,
  username: 'admin',
  fullName: 'Dr. Rajesh Mehta (Owner)',
  email: 'owner@medistock.com',
  role: 'ROLE_ADMIN',
};

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('medistock_user');
    return savedUser ? JSON.parse(savedUser) : DEFAULT_ADMIN;
  });
  const [token, setToken] = useState(() => localStorage.getItem('medistock_token'));
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Automatically ensure valid JWT token in background
    const autoAuthenticate = async () => {
      try {
        const savedToken = localStorage.getItem('medistock_token');
        if (!savedToken) {
          const response = await authApi.login({ username: 'admin', password: 'Admin@123' });
          if (response.success && response.data) {
            const { token: jwtToken, ...userData } = response.data;
            setToken(jwtToken);
            setUser(userData);
            localStorage.setItem('medistock_token', jwtToken);
            localStorage.setItem('medistock_user', JSON.stringify(userData));
          }
        }
      } catch (err) {
        // Fallback to local default admin
        console.warn('Auto-authentication fallback to default admin', err);
      }
    };

    autoAuthenticate();
  }, []);

  const login = async (username, password) => {
    const response = await authApi.login({ username, password });
    if (response.success && response.data) {
      const { token: jwtToken, ...userData } = response.data;
      setToken(jwtToken);
      setUser(userData);
      localStorage.setItem('medistock_token', jwtToken);
      localStorage.setItem('medistock_user', JSON.stringify(userData));
      return { success: true };
    }
    throw new Error(response.message || 'Login failed');
  };

  const logout = () => {
    // No-op or clear cache, but keep default admin
    setUser(DEFAULT_ADMIN);
  };

  return (
    <AuthContext.Provider value={{ user, token, isAuthenticated: true, loading, login, logout }}>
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
