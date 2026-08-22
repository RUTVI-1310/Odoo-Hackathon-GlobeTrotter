import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('globetrotter_token'));
  const [user, setUser] = useState(null);
  useEffect(() => {
    if (token) api.profile().then(setUser).catch(() => setUser(null));
    else setUser(null);
  }, [token]);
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
    setToken(null); setUser(null);
  };
  const value = useMemo(() => ({ token, user, signIn, signUp, signOut }), [token, user]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
