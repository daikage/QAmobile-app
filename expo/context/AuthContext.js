import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import * as api from '../api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const restoreSession = useCallback(async () => {
    await api.loadStoredToken();
    try {
      const data = await api.me();
      setUser(data.user);
    } catch (e) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  const login = async (email, password) => {
    const data = await api.api.login({ email, password });
    await api.persistToken(data.token);
    setUser(data.user);
    return data;
  };

  const register = async (payload) => {
    const data = await api.api.register(payload);
    await api.persistToken(data.token);
    setUser(data.user);
    return data;
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
  };

  const logout = async () => {
    try {
      await api.api.logout();
    } catch (e) {
      // ignore network errors during logout
    }
    await api.clearToken();
    setUser(null);
  };

  const value = {
    user,
    loading,
    login,
    register,
    updateUser,
    logout,
    isAuthenticated: !!user,
    isAdmin: user && user.role === 'admin',
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
