import React, { createContext, useContext, useState, ReactNode } from "react";

export interface User {
  id: number;
  name: string;
  role: string;
}

interface AuthContextType {
  isTagged: boolean;
  currentUser: User | null;

  // (옵션) 로그아웃 직후 stale USER_TAGGED 1회 무시용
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

  // stale 이벤트 방지용 플래그 (원래는 SseProvider로 옮기는 게 더 좋음)
  const [justLoggedOut, setJustLoggedOut] = useState(false);

  const login = (user: User) => {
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
        `${import.meta.env.VITE_BACKEND_BASE_URL}/user/untag`,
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
