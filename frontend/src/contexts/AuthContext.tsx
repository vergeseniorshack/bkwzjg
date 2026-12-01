// free signals: https://194-242-56-10.sslip.io/m/gh
'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../lib/api';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, pass: string) => Promise<void>;
  register: (name: string, email: string, pass: string, role?: string) => Promise<void>;
  logout: () => void;
  loginAsDemoTrader: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedToken = localStorage.getItem('inv_token');
    const savedUser = localStorage.getItem('inv_user');
    if (savedToken && savedUser) {
      setToken(savedToken);
      try {
        setUser(JSON.parse(savedUser));
      } catch (e) {
        console.error(e);
      }
    } else {
      // Default demo user session so user can explore instantly
      const defaultDemoUser = {
        id: 1,
        email: 'ahmed@invledger.com',
        name: 'Ahmed (Wholesale Trader)',
        role: 'ADMIN',
      };
      setUser(defaultDemoUser);
    }
    setLoading(false);
  }, []);

  const login = async (email: string, pass: string) => {
    try {
      const res: any = await api.post('/auth/login', { email, password: pass });
      const authToken = res.accessToken;
      const authUser = res.user;
      localStorage.setItem('inv_token', authToken);
      localStorage.setItem('inv_user', JSON.stringify(authUser));
      setToken(authToken);
      setUser(authUser);
    } catch (err: any) {
      throw err;
    }
  };

  const register = async (name: string, email: string, pass: string, role = 'ADMIN') => {
    try {
      const res: any = await api.post('/auth/register', { name, email, password: pass, role });
      const authToken = res.accessToken;
      const authUser = res.user;
      localStorage.setItem('inv_token', authToken);
      localStorage.setItem('inv_user', JSON.stringify(authUser));
      setToken(authToken);
      setUser(authUser);
    } catch (err: any) {
      throw err;
    }
  };

  const loginAsDemoTrader = async () => {
    try {
      await login('ahmed@invledger.com', 'password123');
    } catch (e) {
      // Fallback offline mock if backend starting
      const demo = {
        id: 1,
        email: 'ahmed@invledger.com',
        name: 'Ahmed (Wholesale Trader)',
        role: 'ADMIN',
      };
      setUser(demo);
      localStorage.setItem('inv_user', JSON.stringify(demo));
    }
  };

  const logout = () => {
    localStorage.removeItem('inv_token');
    localStorage.removeItem('inv_user');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, loginAsDemoTrader }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
