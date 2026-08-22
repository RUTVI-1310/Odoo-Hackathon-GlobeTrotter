import { createContext, useContext, useMemo, useState } from 'react';
import { api } from '../lib/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('globetrotter_token'));
  const signIn = async (credentials) => {
    const result = await api.login(credentials);
    localStorage.setItem('globetrotter_token', result.token);
    setToken(result.token);
  };
  const signUp = async (details) => {
    const result = await api.register(details);
    localStorage.setItem('globetrotter_token', result.token);
    setToken(result.token);
  };
  const signOut = () => {
    localStorage.removeItem('globetrotter_token');
    setToken(null);
  };
  const value = useMemo(() => ({ token, signIn, signUp, signOut }), [token]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
