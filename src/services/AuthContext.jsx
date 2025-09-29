// src/services/AuthContext.jsx
import React, { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/axios'; // import statique
// ^ Assure-toi que axios.js exporte default et withCredentials:true

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false); // utile pour bloquer le rendu avant /auth/me

  useEffect(() => {
    let mounted = true;
    api
      .get('/auth/me')                      // nécessite cookie-parser + middleware JWT côté serveur
      .then((r) => { if (!mounted) return; setUser(r.data); setIsLoggedIn(true); })
      .catch(() => { if (!mounted) return; setUser(null); setIsLoggedIn(false); })
      .finally(() => { if (!mounted) return; setReady(true); });
    return () => { mounted = false; };
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password }); // cookies posés par le serveur
    setUser({ username: data.username, email: data.email });
    setIsLoggedIn(true);
  };

  const logout = async () => {
    await api.post('/auth/logout');   // clearCookie côté serveur
    setIsLoggedIn(false);
    setUser(null);
  };

  const value = { isLoggedIn, ready, user, setUser, login, logout };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
