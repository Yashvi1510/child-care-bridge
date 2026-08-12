import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('childcare-user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('childcare-token') || '');

  useEffect(() => {
    if (user) {
      localStorage.setItem('childcare-user', JSON.stringify(user));
    } else {
      localStorage.removeItem('childcare-user');
    }
  }, [user]);

  useEffect(() => {
    if (token) {
      localStorage.setItem('childcare-token', token);
    } else {
      localStorage.removeItem('childcare-token');
    }
  }, [token]);

  const login = (userData, authToken = 'demo-token') => {
    setUser(userData);
    setToken(authToken);
  };

  const logout = () => {
    setUser(null);
    setToken('');
  };

  const value = useMemo(() => ({ user, token, login, logout, isAuthenticated: Boolean(user) }), [user, token]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
