import React, { ReactNode, useCallback } from "react";
import { useMutation } from "@tanstack/react-query";
import { post } from "@/api/client";
import { useAuthStore, type User } from "@/store/authStore";

interface AuthContextType {
  isTagged: boolean;
  currentUser: User | null;
  justLoggedOut: boolean;
  setJustLoggedOut: (value: boolean) => void;
  login: (user: User) => void;
  resetAuth: () => void;
  logout: () => Promise<void>;
}

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  return <>{children}</>;
};

export const useAuth = (): AuthContextType => {
  const { isTagged, currentUser, justLoggedOut, setJustLoggedOut, login, resetAuth, logout } =
    useAuthStore();

  const logoutMutation = useMutation({
    mutationFn: async () => {
      if (!currentUser) return;
      await post<void>("/user/untag", { user_id: currentUser.id });
    },
    onError: (error) => {
      console.error("Untag API call failed:", error);
    },
  });

  const handleLogout = useCallback(async () => {
    if (!currentUser) {
      resetAuth();
      setJustLoggedOut(true);
      return;
    }

    try {
      await logoutMutation.mutateAsync();
    } finally {
      logout();
    }
  }, [currentUser, logout, logoutMutation, resetAuth, setJustLoggedOut]);

  return {
    isTagged,
    currentUser,
    justLoggedOut,
    setJustLoggedOut,
    login,
    resetAuth,
    logout: handleLogout,
  };
};

export type { User };
