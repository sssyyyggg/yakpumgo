import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/providers/AuthProvider";

export function CardTaggingScreen() {
  const navigate = useNavigate();
  const { isTagged, currentWorker, login } = useAuth();
  const esRef = useRef<EventSource | null>(null);

  // /login 화면에서만 SSE 연결
  useEffect(() => {
    const es = new EventSource(import.meta.env.VITE_SSE_URL);
    esRef.current = es;

    es.addEventListener("USER_TAGGED", (e: MessageEvent) => {
      try {
        const payload = JSON.parse(e.data);

        const name =
          payload?.user?.name ??
          payload?.name ??
          payload?.user_name ??
          null;

        if (!name) return;

        // 실제 로그인 여부 판단/차단은 AuthProvider.login()이 책임짐
        login(name);
      } catch {
        // ignore
      }
    });

    return () => {
      es.close();
      esRef.current = null;
    };
  }, [login]);

  // 로그인되면 홈으로 이동 (이동하면서 SSE는 언마운트로 자동 close)
  useEffect(() => {
    if (isTagged) navigate("/", { replace: true });
  }, [isTagged, navigate]);

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        padding: 24,
      }}
    >
      <div style={{ maxWidth: 520, width: "100%" }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 12 }}>
          카드 태깅 대기
        </h1>

        <div
          style={{
            border: "1px solid #e5e7eb",
            borderRadius: 12,
            padding: 16,
          }}
        >
          <div
            style={{
              marginTop: 14,
              padding: 12,
              borderRadius: 10,
              background: "#f9fafb",
            }}
          >
            <div style={{ fontSize: 13, opacity: 0.8 }}>현재 상태</div>
            <div style={{ marginTop: 6, fontSize: 16, fontWeight: 600 }}>
              {currentWorker
                ? `${currentWorker} 태깅 감지됨`
                : "태깅 대기 중..."}
            </div>
            <div style={{ marginTop: 6, fontSize: 13, opacity: 0.7 }}>
              {currentWorker
                ? "잠시 후 자동으로 이동합니다."
                : "카드를 리더기에 태깅해 주세요."}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
