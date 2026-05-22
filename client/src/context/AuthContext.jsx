import React, { createContext, useState, useEffect } from 'react';
import api from '../utils/api.js';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const checkAuth = async () => {
    const token = localStorage.getItem('glass_lux_token');
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const data = await api.get('/auth/profile');
      setUser(data);
    } catch (err) {
      console.warn('Auth validation failed, clearing token.');
      localStorage.removeItem('glass_lux_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  const loginUser = async (email, password) => {
    const data = await api.post('/auth/login', { email, password });
    localStorage.setItem('glass_lux_token', data.token);
    setUser(data.user);
    return data.user;
  };

  const registerUser = async (name, email, password) => {
    const data = await api.post('/auth/register', { name, email, password });
    localStorage.setItem('glass_lux_token', data.token);
    setUser(data.user);
    return data.user;
  };

  const logoutUser = () => {
    localStorage.removeItem('glass_lux_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, loginUser, registerUser, logoutUser, checkAuth }}>
      {children}
    </AuthContext.Provider>
  );
};
