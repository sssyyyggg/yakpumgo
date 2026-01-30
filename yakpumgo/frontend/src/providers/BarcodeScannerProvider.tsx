import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

type ScanStatus = "IDLE" | "RUNNING";

type BarcodeScannerContextValue = {
  isConnected: boolean;
  scanStatus: ScanStatus;
  codes: string[];
  error: string | null;
  wsUrl: string;
  connect: () => void;
  disconnect: () => void;
  startScan: () => void;
  stopScan: () => void;
  forgetCode: (code: string) => void;
  clearCodes: () => void;
};

const BarcodeScannerContext = createContext<BarcodeScannerContextValue | null>(
  null
);

const resolveWsUrl = () => {
  const envUrl = import.meta.env.VITE_BARCODE_WS_URL as string | undefined;
  return envUrl ?? "";
};

const parseScanCodes = (payload: unknown) => {
  if (!Array.isArray(payload)) return [];
  return payload.filter((code): code is string => typeof code === "string");
};

export function BarcodeScannerProvider({ children }: { children: ReactNode }) {
  const wsUrl = resolveWsUrl();
  const wsRef = useRef<WebSocket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [scanStatus, setScanStatus] = useState<ScanStatus>("IDLE");
  const [codes, setCodes] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const appendCodes = useCallback((incoming: string[]) => {
    if (incoming.length === 0) return;
    setCodes((prev) => {
      const seen = new Set(prev);
      const next = [...prev];
      incoming.forEach((code) => {
        if (!seen.has(code)) {
          next.unshift(code);
          seen.add(code);
        }
      });
      return next;
    });
  }, []);

  const handleMessage = useCallback(
    (raw: string) => {
      try {
        const parsed = JSON.parse(raw) as { type?: string; data?: unknown };
        switch (parsed.type) {
          case "STATUS_CHANGE":
            setScanStatus(parsed.data === "started" ? "RUNNING" : "IDLE");
            return;
          case "SCAN_RESULT":
            appendCodes(parseScanCodes(parsed.data));
            return;
          case "ERROR":
            setError(typeof parsed.data === "string" ? parsed.data : "서버 오류");
            return;
          default:
            setError("알 수 없는 메시지 형식입니다.");
        }
      } catch {
        setError("메시지 파싱에 실패했습니다.");
      }
    },
    [appendCodes]
  );

  const disconnect = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
  }, []);

  const connect = useCallback(() => {
    if (!wsUrl) {
      setError("웹소켓 주소가 설정되지 않았습니다.");
      return;
    }
    if (wsRef.current && wsRef.current.readyState !== WebSocket.CLOSED) {
      return;
    }
    setError(null);
    const socket = new WebSocket(wsUrl);
    wsRef.current = socket;

    socket.onopen = () => {
      setIsConnected(true);
      setError(null);
    };

    socket.onclose = () => {
      setIsConnected(false);
      setScanStatus("IDLE");
    };

    socket.onerror = () => {
      setError("소켓 에러가 발생했습니다.");
    };

    socket.onmessage = (event) => {
      handleMessage(event.data);
    };
  }, [handleMessage, wsUrl]);

  const sendAction = useCallback((action: string, data?: string) => {
    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
      setError("서버와 연결되어 있지 않습니다.");
      return;
    }
    const payload = JSON.stringify(
      data ? { action, data } : { action }
    );
    wsRef.current.send(payload);
  }, []);

  const startScan = useCallback(() => sendAction("START"), [sendAction]);
  const stopScan = useCallback(() => sendAction("STOP"), [sendAction]);

  const forgetCode = useCallback(
    (code: string) => {
      setCodes((prev) => prev.filter((item) => item !== code));
      sendAction("FORGET", code);
    },
    [sendAction]
  );

  const clearCodes = useCallback(() => {
    setCodes([]);
  }, []);

  useEffect(() => {
    return () => {
      disconnect();
    };
  }, [disconnect]);

  const value = useMemo(
    () => ({
      isConnected,
      scanStatus,
      codes,
      error,
      wsUrl,
      connect,
      disconnect,
      startScan,
      stopScan,
      forgetCode,
      clearCodes,
    }),
    [
      isConnected,
      scanStatus,
      codes,
      error,
      wsUrl,
      connect,
      disconnect,
      startScan,
      stopScan,
      forgetCode,
      clearCodes,
    ]
  );

  return (
    <BarcodeScannerContext.Provider value={value}>
      {children}
    </BarcodeScannerContext.Provider>
  );
}

export function useBarcodeScanner() {
  const context = useContext(BarcodeScannerContext);
  if (!context) {
    throw new Error("useBarcodeScanner must be used within BarcodeScannerProvider");
  }
  return context;
}
