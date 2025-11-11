import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { User } from '../types';
import { apiLogin, getMockUsers } from '../services/api';

interface AuthContextType {
  user: User | null;
  login: (username: string, pass: string) => Promise<User | null>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const storedUser = localStorage.getItem('user');
    return storedUser ? JSON.parse(storedUser) : null;
  });

  useEffect(() => {
    // This is to ensure mock users exist on first load.
    getMockUsers();
  }, []);

  const login = async (username: string, pass: string): Promise<User | null> => {
    const loggedInUser = await apiLogin(username, pass);
    if (loggedInUser) {
      setUser(loggedInUser);
      localStorage.setItem('user', JSON.stringify(loggedInUser));
      return loggedInUser;
    }
    return null;
  };

  const logout = () => {
    // The previous implementation used window.location.reload(), which is often
    // blocked in sandboxed environments.
    // This new approach simply clears the storage and then updates the React state.
    // Since App.tsx conditionally renders the LoginPage when user is null,
    // this correctly switches to the login screen without any blocked navigation calls.
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};