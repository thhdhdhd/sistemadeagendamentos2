import React, { createContext, useContext, useState, useEffect } from 'react';
import { db, User } from '../services/database';

interface AuthContextType {
  user: User | null;
  currentProfile: 'admin' | 'user' | 'viewer';
  setCurrentProfile: (profile: 'admin' | 'user' | 'viewer') => void;
  login: (username: string, password: string) => boolean;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [currentProfile, setCurrentProfile] = useState<'admin' | 'user' | 'viewer'>('user');

  useEffect(() => {
    // Inicializar banco de dados
    db.init();

    // Verificar se há sessão ativa
    const savedUser = localStorage.getItem('currentUser');
    const savedProfile = localStorage.getItem('currentProfile');
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      setUser(parsedUser);
      if (savedProfile && parsedUser.profiles?.includes(savedProfile)) {
        setCurrentProfile(savedProfile as 'admin' | 'user' | 'viewer');
      } else {
        setCurrentProfile(parsedUser.profiles?.[0] || 'user');
      }
    }
  }, []);

  const login = (username: string, password: string): boolean => {
    const users = db.read<User>('users');
    const foundUser = users.find(
      u => u.username.toLowerCase() === username.toLowerCase() && u.password === password
    );

    if (foundUser) {
      setUser(foundUser);
      const profile = foundUser.profiles?.[0] || 'user';
      setCurrentProfile(profile);
      localStorage.setItem('currentUser', JSON.stringify(foundUser));
      localStorage.setItem('currentProfile', profile);
      db.addLog(foundUser.id, foundUser.username, 'LOGIN', 'Usuário realizou login no sistema');
      return true;
    }

    return false;
  };

  const logout = () => {
    if (user) {
      db.addLog(user.id, user.username, 'LOGOUT', 'Usuário saiu do sistema');
    }
    setUser(null);
    localStorage.removeItem('currentUser');
    localStorage.removeItem('currentProfile');
  };

  const handleSetCurrentProfile = (profile: 'admin' | 'user' | 'viewer') => {
    setCurrentProfile(profile);
    localStorage.setItem('currentProfile', profile);
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      currentProfile, 
      setCurrentProfile: handleSetCurrentProfile, 
      login, 
      logout, 
      isAuthenticated: !!user 
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}