import React, { createContext, useContext, useState, ReactNode } from 'react';

interface AuthContextType {
  isTagged: boolean;
  currentWorker: string | null;
  login: (worker: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isTagged, setIsTagged] = useState(false);
  const [currentWorker, setCurrentWorker] = useState<string | null>(null);

  const login = (worker: string) => {
    setIsTagged(true);
    setCurrentWorker(worker);
  };

  const logout = () => {
    setIsTagged(false);
    setCurrentWorker(null);
  };

  const value = { isTagged, currentWorker, login, logout };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
