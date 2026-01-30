import React, {
  createContext,
  useContext,
  useState,
  ReactNode,
} from "react";

// 백엔드에서 오는 사용자 정보 타입 정의
export interface User {
  id: number;
  name: string;
  role: string;
}

interface AuthContextType {
  isTagged: boolean;
  currentUser: User | null;
  justLoggedOut: boolean; // Add this
  setJustLoggedOut: React.Dispatch<React.SetStateAction<boolean>>; // Add this
  login: (user: User) => void;
  logout: () => Promise<void>; // Ensure it's async
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isTagged, setIsTagged] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [justLoggedOut, setJustLoggedOut] = useState(false); // Add this state

  const login = (user: User) => {
    setJustLoggedOut(false); // Reset flag on login
    setIsTagged(true);
    setCurrentUser(user);
  };

  const logout = async () => {
    if (!currentUser) {
      setIsTagged(false);
      setCurrentUser(null);
      return;
    }

    try {
      // 백엔드의 untag 엔드포인트 호출
      await fetch(`${import.meta.env.VITE_BACKEND_BASE}/user/untag`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ user_id: currentUser.id }),
      });
    } catch (error) {
      console.error("Untag API call failed:", error);
    } finally {
      // API 호출 성공 여부와 관계없이 프론트엔드에서는 로그아웃 처리
      setIsTagged(false);
      setCurrentUser(null);
      setJustLoggedOut(true); // Set flag on logout
    }
  };

  const value = { isTagged, currentUser, login, logout, justLoggedOut, setJustLoggedOut };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
