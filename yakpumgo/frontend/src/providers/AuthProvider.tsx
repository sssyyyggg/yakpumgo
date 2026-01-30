import React, { createContext, useContext, useState, ReactNode } from "react";
import { untagUser } from "@/api/auth";

export interface User {
  id: number;
  name: string;
  role: string;
}

interface AuthContextType {
  isTagged: boolean;
  currentUser: User | null;
  justLoggedOut: boolean;
  setJustLoggedOut: React.Dispatch<React.SetStateAction<boolean>>;

  login: (user: User) => void;

  resetAuth: () => void;

  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isTagged, setIsTagged] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [justLoggedOut, setJustLoggedOut] = useState(false);

  const login = (user: User) => {
    setJustLoggedOut(false);
    setIsTagged(true);
    setCurrentUser(user);
  };

  const resetAuth = () => {
    setIsTagged(false);
    setCurrentUser(null);
  };

  const logout = async () => {
    if (!currentUser) {
      resetAuth();
      return;
    }

    try {
      await untagUser({ user_id: currentUser.id });
    } catch (error) {
      console.error("Untag API call failed:", error);
    } finally {
      resetAuth();
      setJustLoggedOut(true);
    }
  };

  const value: AuthContextType = {
    isTagged,
    currentUser,
    justLoggedOut,
    setJustLoggedOut,
    login,
    resetAuth,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};
