import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { authenticateSocket } from '../services/socket';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    const token = sessionStorage.getItem('cc_token') || localStorage.getItem('cc_token');
    if (!token) {
      setUser(null);
      setProfile(null);
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
      setProfile(data.profile || null);
      authenticateSocket(data.user.id, data.user.role);
    } catch {
      sessionStorage.removeItem('cc_token');
      localStorage.removeItem('cc_token');
      setUser(null);
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const login = async (email, password, remember = true) => {
    const { data } = await api.post('/auth/login', { email, password });
    if (remember) {
      localStorage.setItem('cc_token', data.token);
    } else {
      sessionStorage.setItem('cc_token', data.token);
    }
    setUser(data.user);
    setProfile(data.profile || null);
    authenticateSocket(data.user.id, data.user.role);
    return data;
  };

  const registerStudent = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    localStorage.setItem('cc_token', data.token);
    setUser(data.user);
    setProfile(data.profile || null);
    authenticateSocket(data.user.id, data.user.role);
    return data;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // ignore network errors on logout
    }
    sessionStorage.removeItem('cc_token');
    localStorage.removeItem('cc_token');
    setUser(null);
    setProfile(null);
  };

  const getDashboardPath = (role = user?.role) => {
    switch (role) {
      case 'student':
        return '/student/dashboard';
      case 'faculty':
        return '/faculty/dashboard';
      case 'coordinator':
        return '/coordinator/dashboard';
      case 'admin':
        return '/admin/dashboard';
      case 'director':
        return '/director/dashboard';
      default:
        return '/';
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        isAuthenticated: Boolean(user),
        login,
        registerStudent,
        logout,
        refreshUser: loadUser,
        getDashboardPath,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
