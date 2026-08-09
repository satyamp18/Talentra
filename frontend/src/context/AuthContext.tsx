import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, StudentProfile } from '../types';
import { userAPI, authAPI } from '../services/api';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, pass: string) => Promise<void>;
  register: (name: string, email: string, pass: string) => Promise<void>;
  logout: () => void;
  updateProfile: (profile: Partial<StudentProfile>) => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchUser = async () => {
    const token = localStorage.getItem('talentra_token');
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const res = await userAPI.getCurrentUser();
      setUser(res.data);
    } catch (err) {
      console.error('Failed to fetch user:', err);
      localStorage.removeItem('talentra_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  const login = async (email: string, pass: string) => {
    const res = await authAPI.login({ email, password: pass });
    localStorage.setItem('talentra_token', res.data.access_token);
    setUser(res.data.user);
  };

  const register = async (name: string, email: string, pass: string) => {
    await authAPI.register({ full_name: name, email, password: pass });
    await login(email, pass);
  };

  const logout = () => {
    localStorage.removeItem('talentra_token');
    setUser(null);
  };

  const updateProfile = async (profile: Partial<StudentProfile>) => {
    const res = await userAPI.updateProfile(profile);
    if (user) {
      setUser({ ...user, profile: res.data });
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateProfile, refreshUser: fetchUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
