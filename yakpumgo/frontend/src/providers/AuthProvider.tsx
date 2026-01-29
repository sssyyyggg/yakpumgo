import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  ReactNode,
  useCallback,
} from "react";

interface AuthContextType {
  isTagged: boolean;
  currentWorker: string | null;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isTagged, setIsTagged] = useState(false);
  const [currentWorker, setCurrentWorker] = useState<string | null>(null);

  // SSE 연결 객체를 AuthProvider가 소유 (어디서든 logout하면 끊을 수 있게)
  const esRef = useRef<EventSource | null>(null);

  // 로그아웃 상태에선 SSE 이벤트가 와도 무시하기 위한 플래그
  const isLoggedOutRef = useRef<boolean>(false);

  const stopSSE = useCallback(() => {
    if (esRef.current) {
      esRef.current.close();
      esRef.current = null;
    }
  }, []);

  const startSSE = useCallback(() => {
    // 이미 연결되어 있으면 중복 연결 방지
    if (esRef.current) return;

    const es = new EventSource(import.meta.env.VITE_SSE_URL);
    esRef.current = es;

    es.addEventListener("USER_TAGGED", (e: MessageEvent) => {
      // 로그아웃 직후(또는 로그아웃 상태) 이벤트 무시
      if (isLoggedOutRef.current) return;

      try {
        const payload = JSON.parse(e.data);
        const name =
          payload?.user?.name ??
          payload?.name ??
          payload?.user_name ??
          null;

        if (!name) return;

        setIsTagged(true);
        setCurrentWorker(name);

        // 로그인 완료되면 SSE는 끊어도 됨(태깅은 “로그인 순간”만 필요)
        stopSSE();
      } catch {
        // ignore
      }
    });

    es.onerror = () => {
      // 필요하면 로그만
      // console.log("SSE error");
    };
  }, [stopSSE]);

  // 앱 시작 시: 로그인 상태면 SSE 필요 없음 / 로그아웃 상태면 SSE 시작
  // 여기서는 "항상 태깅 대기" 컨셉으로: 기본은 로그아웃 상태 → SSE 켬
  useEffect(() => {
    isLoggedOutRef.current = false;
    if (!isTagged) startSSE();

    return () => stopSSE();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 로그아웃: SSE 끊고 상태 초기화 (완전한 로그아웃)
  const logout = useCallback(() => {
    isLoggedOutRef.current = true; // 이벤트 무시
    stopSSE();                     // SSE 즉시 끊기
    setIsTagged(false);            // 상태 초기화
    setCurrentWorker(null);
    isLoggedOutRef.current = false;

    // 로그아웃 후 다시 태깅 대기를 위해 SSE 다시 시작
    startSSE();
  }, [startSSE, stopSSE]);

  const value = { isTagged, currentWorker, logout };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
