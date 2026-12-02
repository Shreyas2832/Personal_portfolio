import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [hasAdmin, setHasAdmin] = useState(true);
  const [isLoading, setIsLoading] = useState(true);

  const checkAuth = useCallback(async () => {
    try {
      setIsLoading(true);
      // Check setup status
      const statusRes = await api.getAuthStatus().catch(() => ({ hasAdmin: true }));
      setHasAdmin(statusRes.hasAdmin);

      // Check current session
      const meRes = await api.getMe();
      if (meRes.authenticated && meRes.user) {
        setUser(meRes.user);
        setIsAuthenticated(true);
      } else {
        setUser(null);
        setIsAuthenticated(false);
      }
    } catch {
      setUser(null);
      setIsAuthenticated(false);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const login = async (email, password) => {
    const res = await api.login(email, password);
    if (res.user) {
      setUser(res.user);
      setIsAuthenticated(true);
    }
    return res;
  };

  const setup = async (email, password) => {
    const res = await api.setup(email, password);
    if (res.user) {
      setUser(res.user);
      setIsAuthenticated(true);
      setHasAdmin(true);
    }
    return res;
  };

  const logout = async () => {
    try {
      await api.logout();
    } finally {
      setUser(null);
      setIsAuthenticated(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        hasAdmin,
        isLoading,
        login,
        setup,
        logout,
        refreshAuth: checkAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

