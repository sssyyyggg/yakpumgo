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
  currentUser: User | null; // currentWorker 대신 currentUser 사용
  login: (user: User) => void; // string 대신 User 객체를 받음

  // SSE 등 "서버 호출 없이" 프론트 상태만 초기화할 때 사용
  resetAuth: () => void;

  // 버튼/UX에서 태깅 해제할 때 사용 (백엔드 untag 호출 포함)
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isTagged, setIsTagged] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null); // state 변경

  const login = (user: User) => {
    setIsTagged(true);
    setCurrentUser(user); // user 객체 전체를 저장
  };

  // SSE 등에서 USER_UNTAGGED 이벤트를 받았을 때는
  // 백엔드를 다시 호출하면 중복 요청이 될 수 있으므로 상태만 초기화한다.
  const resetAuth = () => {
    setIsTagged(false);
    setCurrentUser(null);
  };

  const logout = async () => {
    if (!currentUser) {
      // 이미 로그아웃 상태이거나 유저 정보가 없는 경우 즉시 종료
      setIsTagged(false);
      setCurrentUser(null);
      return;
    }

    try {
      // 백엔드의 untag 엔드포인트 호출
      const response = await fetch(`${import.meta.env.VITE_BACKEND_BASE_URL}/user/untag`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ user_id: currentUser.id }),
      });

      if (!response.ok) {
        // API 호출이 실패한 경우
        // 필요하다면 사용자에게 에러를 알리는 로직을 추가할 수 있습니다.
      }
    } catch (error) {
      // untag API 호출 중 에러 발생
    } finally {
      // API 호출 성공 여부와 관계없이 프론트엔드에서는 로그아웃 처리
      setIsTagged(false);
      setCurrentUser(null);
    }
  };

  const value = { isTagged, currentUser, login, resetAuth, logout }; // provider value 변경

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
