import React, { createContext, useContext, useState, ReactNode } from "react";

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

  // SSE에서 USER_UNTAGGED 받았을 때: 서버 호출 없이 프론트 상태만 초기화
  resetAuth: () => void;

  // 버튼/UX에서 태깅 해제: 백엔드 untag 호출 포함
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isTagged, setIsTagged] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [justLoggedOut, setJustLoggedOut] = useState(false);

  const login = (user: User) => {
    console.log("[AuthProvider] login function called with user:", user); // 디버깅용 로그 추가
    // 로그인 성공 시 stale 방지 플래그는 해제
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
      const response = await fetch(
        `${import.meta.env.VITE_BACKEND_BASE}/user/untag`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ user_id: currentUser.id }),
        }
      );

      if (!response.ok) {
        // TODO: 필요하면 toast 등으로 실패 알림
      }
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
