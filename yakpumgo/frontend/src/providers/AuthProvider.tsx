import React, { ReactNode, useCallback } from "react";
import { useMutation } from "@tanstack/react-query";
import { post } from "@/api/client";
import { useAuthStore, type User } from "@/store/authStore";

const UNTAG_HTTP_HOST = (import.meta.env.VITE_UNTAG_HTTP_HOST as string | undefined) || "localhost";
const UNTAG_HTTP_PORT = (import.meta.env.VITE_UNTAG_HTTP_PORT as string | undefined) || "8091";
const UNTAG_HTTP_BASE = `http://${UNTAG_HTTP_HOST}:${UNTAG_HTTP_PORT}`;

const postUntagToRpi = async (userId: number): Promise<void> => {
  const res = await fetch(`${UNTAG_HTTP_BASE}/user/untag`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ user_id: userId }),
  });

  if (!res.ok) {
    throw new Error(`UNTAG HTTP error! status: ${res.status}`);
  }
};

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
      await postUntagToRpi(currentUser.id);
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
