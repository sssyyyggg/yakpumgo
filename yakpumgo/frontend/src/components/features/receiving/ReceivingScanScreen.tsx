import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { CheckCircle, RefreshCw, Volume2, QrCode, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { useAuth } from "@/providers/AuthProvider";
import { useReceivingStore } from "@/store/receivingStore";
import { validateInbound, commitInbound, type InboundCommitOut } from "@/api/inbound";
import { startSession, finishSession } from "@/api/sessions";
import { fetchMediItemByBarcode } from "@/api/medi";
import { Input } from "@/components/common/ui/input";
import { Button } from "@/components/common/ui/button";
import beepSound from "@/assets/sound/short-beep.mp3";

const WS_ENV_URL = (import.meta.env.VITE_JETSON_WS_URL as string | undefined) ||
  (import.meta.env.VITE_BARCODE_WS_URL as string | undefined) ||
  "";

const RECONNECT_DELAYS = [3000, 5000, 10000];

type LineErrorMap = Record<number, string>;

type WsStatus = "idle" | "connecting" | "connected" | "disconnected" | "failed";

type ScanStatus = "IDLE" | "RUNNING";

type ScanEvent = {
  code: string;
  time: string;
};

type ParsedBarcode = {
  gtin: string;
  expiryDate: string | null;
  lot: string | null;
  serial: string | null;
  raw: string;
};

const parseGs1Barcode = (raw: string): ParsedBarcode => {
  const trimmed = raw.trim();
  const matches = [...trimmed.matchAll(/\((\d{2})\)([^()]+)/g)];
  const data: Record<string, string> = {};

  for (const match of matches) {
    const key = match[1];
    const value = match[2];
    if (key && value) {
      data[key] = value;
    }
  }

  const gtin = data["01"] ?? trimmed;
  const expiryRaw = data["17"] ?? null;
  let expiryDate: string | null = null;
  if (expiryRaw && /^\d{6}$/.test(expiryRaw)) {
    const year = Number(expiryRaw.slice(0, 2));
    const month = expiryRaw.slice(2, 4);
    const day = expiryRaw.slice(4, 6);
    const fullYear = 2000 + year;
    expiryDate = `${fullYear}-${month}-${day}`;
  }

  return {
    gtin,
    expiryDate,
    lot: data["10"] ?? null,
    serial: data["21"] ?? null,
    raw: trimmed,
  };
};

export function ReceivingScanScreen() {
  const { currentUser } = useAuth();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const scannedItems = useReceivingStore((state) => state.scannedItems);
  const setScannedItems = useReceivingStore((state) => state.setScannedItems);
  const sessionId = useReceivingStore((state) => state.sessionId);
  const sessionStartedAt = useReceivingStore((state) => state.sessionStartedAt);
  const setSessionId = useReceivingStore((state) => state.setSessionId);
  const setSessionStartedAt = useReceivingStore((state) => state.setSessionStartedAt);
  const resetSession = useReceivingStore((state) => state.resetSession);

  const [warnings, setWarnings] = useState<string[]>([]);
  const [lineErrors, setLineErrors] = useState<LineErrorMap>({});
  const [commitError, setCommitError] = useState<string | null>(null);
  const [finishError, setFinishError] = useState<string | null>(null);
  const [finishSuccess, setFinishSuccess] = useState(false);
  const [commitResult, setCommitResult] = useState<InboundCommitOut | null>(null);
  const [startError, setStartError] = useState<string | null>(null);

  const [wsStatus, setWsStatus] = useState<WsStatus>("idle");
  const [scanStatus, setScanStatus] = useState<ScanStatus>("IDLE");
  const [showReconnect, setShowReconnect] = useState(false);
  const [scanEvents, setScanEvents] = useState<ScanEvent[]>([]);

  const [soundError, setSoundError] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const retryRef = useRef(0);
  const reconnectTimerRef = useRef<number | null>(null);
  const manualDisconnectRef = useRef(false);

  const itemsForCommit = useMemo(
    () =>
      scannedItems.map((item) => ({
        barcode: item.barcode,
        expiry_date: item.expiryDate,
        quantity: item.quantity,
        note: item.note ?? null,
      })),
    [scannedItems]
  );

  const startMutation = useMutation({
    mutationFn: startSession,
  });

  const validateMutation = useMutation({
    mutationFn: validateInbound,
    onSuccess: (result: ValidationResult) => {
        const itemsToValidate = receivingItems.filter((item: ScannedItem) => item.isTemporary || item.hasError);
        setScannedItems(prevScannedItems => 
            prevScannedItems.map((item: ScannedItem) => {
                const updatedItem = { ...item, hasError: false, errorMessage: undefined, isExpiryWarning: false };
                const error = result.errors.find(err => itemsToValidate[err.index]?.barcode === item.barcode);
                if (error) {
                    updatedItem.hasError = true;
                    updatedItem.errorMessage = error.message;
                    updatedItem.isTemporary = true;
                }
                const warning = result.warnings.find(warn => warn.code === 'EXPIRY_WARNING' && itemsToValidate[warn.index]?.barcode === item.barcode);
                if (warning) {
                    updatedItem.isExpiryWarning = true;
                }
                if (!updatedItem.hasError && updatedItem.isTemporary) {
                    updatedItem.isTemporary = false;
                    updatedItem.medicineName = item.medicineName.startsWith('수동입력-') ? `API검증-${item.barcode}` : item.medicineName;
                }
                return updatedItem;
            })
        );
        if (result.ok) {
            alert('모든 항목이 성공적으로 검증되었습니다.');
        } else if (result.errors.length > 0) {
            alert(translateMessage('Validation Failed') + '\n일부 항목에서 오류가 발견되었습니다. 내용을 확인해주세요.');
        }
    },
    onError: (error) => {
        console.error('Failed to validate inbound items:', error);
        alert(translateMessage('Unknown error occurred') + '\n입고 품목 검증 중 오류가 발생했습니다.');
    }
  });

  const commitMutation = useMutation({
    mutationFn: commitInbound,
  });

  const finishMutation = useMutation({
    mutationFn: ({ sessionId, userId }: { sessionId: string; userId: number }) =>
      finishSession(sessionId, { user_id: userId }),
  });

  const devLog = useCallback((...args: unknown[]) => {
    if (import.meta.env.DEV) {
      console.debug("[Inbound]", ...args);
    }
  }, []);

  const addScanEvent = useCallback((code: string) => {
    const time = new Date().toLocaleTimeString();
    setScanEvents((prev) => [{ code, time }, ...prev].slice(0, 50));
  }, []);

  const unlockSound = useCallback(async () => {
    try {
      if (!audioRef.current) {
        audioRef.current = new Audio(beepSound);
        audioRef.current.preload = "auto";
      }
      audioRef.current.volume = 0;
      await audioRef.current.play();
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current.volume = 1;
      setSoundError(false);
      devLog("sound unlocked");
    } catch (err) {
      setSoundError(true);
      devLog("sound unlock failed", err);
    }
  }, [devLog]);

  const playBeep = useCallback(async () => {
    try {
      if (!audioRef.current) {
        await unlockSound();
      }
      if (!audioRef.current) return;
      audioRef.current.currentTime = 0;
      await audioRef.current.play();
      setSoundError(false);
    } catch (err) {
      setSoundError(true);
      devLog("beep failed", err);
    }
  }, [devLog, unlockSound]);

  const applyLineError = useCallback((index: number, message: string) => {
    setLineErrors((prev) => ({ ...prev, [index]: message }));
  }, []);

  const fetchMasterInfo = useCallback(
    async (barcode: string) => {
      try {
        const data = await queryClient.fetchQuery({
          queryKey: ["medi", barcode],
          queryFn: () => fetchMediItemByBarcode(barcode),
          staleTime: 1000 * 60 * 5,
        });
        setScannedItems((prev) =>
          prev.map((item) =>
            item.barcode === barcode
              ? {
                  ...item,
                  name: data.item_name,
                  unit: data.unit,
                  capacity: typeof data.capacity === "number" ? data.capacity : Number(data.capacity),
                  methods: Array.isArray(data.method) ? data.method.map((method) => String(method)) : [],
                  isControlled: data.is_controlled,
                  masterStatus: "found",
                  quantity:
                    item.masterStatus === "loading" &&
                    item.quantity === 1 &&
                    data.unit === "ML" &&
                    Number(data.capacity) > 0
                      ? Number(data.capacity)
                      : item.quantity,
                }
              : item
          )
        );
      } catch (err) {
        devLog("master fetch failed", err);
        setScannedItems((prev) =>
          prev.map((item) =>
            item.barcode === barcode
              ? {
                  ...item,
                  name: item.name || "(unregistered/unavailable)",
                  masterStatus: "missing",
                  warningMessage: "Master data not found",
                }
              : item
          )
        );
      }
    },
    [devLog, queryClient, setScannedItems]
  );

  const handleBarcode = useCallback(
    async (barcode: string) => {
      const cleaned = barcode.trim();
      if (!cleaned) return;

      const parsed = parseGs1Barcode(cleaned);
      const gtin = parsed.gtin;
      const expiryDate = parsed.expiryDate ?? format(new Date(), "yyyy-MM-dd");

      addScanEvent(parsed.raw);
      await playBeep();

      let shouldFetchMaster = false;
      setScannedItems((prev) => {
        const index = prev.findIndex((item) => item.rawBarcode === parsed.raw);
        if (index >= 0) {
          const next = [...prev];
          next[index] = {
            ...next[index],
            quantity: next[index].quantity + 1,
            rawBarcode: parsed.raw,
          };
          return next;
        }

        shouldFetchMaster = true;
        return [
          ...prev,
          {
            id: parsed.raw,
            barcode: gtin,
            rawBarcode: parsed.raw,
            name: "Loading...",
            expiryDate,
            quantity: 1,
            note: null,
            masterStatus: "loading",
          },
        ];
      });

      if (shouldFetchMaster) {
        await fetchMasterInfo(gtin);
      }
    },
    [addScanEvent, fetchMasterInfo, playBeep, setScannedItems]
  );

  const parseBarcodePayload = (data: string) => {
    const trimmed = data.trim();
    if (!trimmed) return null;
    if (trimmed.startsWith("{")) {
      try {
        const parsed = JSON.parse(trimmed) as { barcode?: string };
        if (parsed?.barcode) return parsed.barcode;
      } catch {
        return trimmed;
      }
    }
    return trimmed;
  };

  const cleanupSocket = useCallback(() => {
    if (reconnectTimerRef.current) {
      window.clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
  }, []);

  const scheduleReconnect = useCallback(() => {
    if (manualDisconnectRef.current) {
      return;
    }
    if (retryRef.current >= RECONNECT_DELAYS.length) {
      setShowReconnect(true);
      setWsStatus("failed");
      return;
    }
    const delay = RECONNECT_DELAYS[retryRef.current];
    retryRef.current += 1;
    setWsStatus("disconnected");
    reconnectTimerRef.current = window.setTimeout(() => {
      connectSocket();
    }, delay);
  }, []);

  const connectSocket = useCallback(() => {
    if (!WS_ENV_URL) {
      setWsStatus("failed");
      return;
    }

    manualDisconnectRef.current = false;
    cleanupSocket();
    setShowReconnect(false);
    setWsStatus("connecting");

    const ws = new WebSocket(WS_ENV_URL);
    wsRef.current = ws;

    ws.onopen = () => {
      devLog("WS connected");
      retryRef.current = 0;
      setWsStatus("connected");
      try {
        const payload = JSON.stringify({ action: "START" });
        ws.send(payload);
        setScanStatus("RUNNING");
      } catch {
        // ignore send errors
      }
    };

    ws.onmessage = async (event) => {
      const raw = String(event.data ?? "");

      if (raw.trim().startsWith("{")) {
        try {
          const message = JSON.parse(raw) as { type?: string; data?: unknown };
          switch (message.type) {
            case "STATUS_CHANGE": {
              const statusValue = String(message.data ?? "").toLowerCase();
              setScanStatus(statusValue === "started" ? "RUNNING" : "IDLE");
              return;
            }
            case "SCAN_RESULT": {
              const codes = message.data;
              if (Array.isArray(codes)) {
                for (const code of codes) {
                  if (typeof code === "string") {
                    await handleBarcode(code);
                  } else if (code && typeof (code as { code?: unknown }).code === "string") {
                    await handleBarcode((code as { code: string }).code);
                  }
                }
              } else if (typeof codes === "string") {
                await handleBarcode(codes);
              }
              return;
            }
            case "ERROR": {
              return;
            }
            default: {
              break;
            }
          }
        } catch {
          // ignore JSON parse errors
        }
      }

      const barcode = parseBarcodePayload(raw);
      if (barcode) {
        await handleBarcode(barcode);
      }
    };

    ws.onerror = (err) => {
      devLog("WS error", err);
      ws.close();
    };

    ws.onclose = () => {
      devLog("WS closed");
      if (manualDisconnectRef.current) {
        setWsStatus("idle");
        setScanStatus("IDLE");
        return;
      }
      scheduleReconnect();
    };
  }, [cleanupSocket, devLog, handleBarcode, scheduleReconnect]);

  useEffect(() => {
    if (!sessionId) {
      manualDisconnectRef.current = true;
      cleanupSocket();
      setWsStatus("idle");
      setScanStatus("IDLE");
      setShowReconnect(false);
      setScanEvents([]);
      return;
    }

    connectSocket();

    return () => {
      manualDisconnectRef.current = true;
      cleanupSocket();
    };
  }, [sessionId, cleanupSocket, connectSocket]);

  const handleStartSession = async () => {
    setStartError(null);
    setFinishError(null);
    setFinishSuccess(false);
    setCommitError(null);
    setWarnings([]);
    setLineErrors({});
    setCommitResult(null);

    if (!currentUser?.id) {
      setStartError("User not found. Please tag a card.");
      return;
    }

    await unlockSound();

    try {
      const response = await startMutation.mutateAsync({
        user_id: currentUser.id,
        mode: "INBOUND",
      });
      setSessionId(response.session_id);
      setSessionStartedAt(response.started_at);
    } catch (err) {
      const error = err as { status?: number; data?: unknown; message?: string };
      if (error.status === 409) {
        const detail = (error.data as { detail?: { active_session?: { session_id?: string; started_at?: string } } })
          ?.detail;
        const active = detail?.active_session;
        if (active?.session_id) {
          setSessionId(active.session_id);
          setSessionStartedAt(active.started_at ?? null);
          setStartError("Active session exists. Continuing with existing session.");
          return;
        }
      }
      setStartError(error.message ?? "Please try again.");
    }
  };

  const handleValidate = async () => {
    setWarnings([]);
    setLineErrors({});
    setCommitError(null);

    if (itemsForCommit.length === 0) {
      setCommitError("No items to validate.");
      return null;
    }

    try {
      const result = await validateMutation.mutateAsync({ items: itemsForCommit });
      if (result.warnings?.length) {
        setWarnings(result.warnings.map((w) => `${w.code}: ${w.message}`));
      }
      if (result.errors?.length) {
        result.errors.forEach((error) => {
          applyLineError(error.index, error.message);
        });
        return null;
      }
      return result;
    } catch (err) {
      const error = err as { status?: number; data?: unknown; message?: string };
      if (error.status === 422) {
        setCommitError("Validation failed. Please check inputs.");
        return null;
      }
      setCommitError(error.message ?? "Please try again.");
      return null;
    }
  };

  const handleCommit = async () => {
    setCommitError(null);
    setFinishError(null);
    setFinishSuccess(false);

    if (!sessionId || !currentUser?.id) {
      setCommitError("Session not ready.");
      return;
    }

    const validated = await handleValidate();
    if (!validated) return;

    try {
      const result = await commitMutation.mutateAsync({
        session_id: sessionId,
        user_id: currentUser.id,
        items: itemsForCommit,
      });
      setCommitResult(result);

      try {
        await finishMutation.mutateAsync({ sessionId, userId: currentUser.id });
        setFinishSuccess(true);
        resetSession();
        navigate("/", { replace: true });
      } catch (err) {
        const finishErr = err as { message?: string };
        setFinishError(finishErr.message ?? "Please try again.");
      }

      if (import.meta.env.DEV) {
        console.debug("commit result", result);
      }
    } catch (err) {
      const error = err as { message?: string };
      setCommitError(error.message ?? "Please try again.");
    }
  };

  const handleRetryFinish = async () => {
    if (!sessionId || !currentUser?.id) return;
    try {
      await finishMutation.mutateAsync({ sessionId, userId: currentUser.id });
      setFinishSuccess(true);
      setFinishError(null);
      resetSession();
      navigate("/", { replace: true });
    } catch (err) {
      const error = err as { message?: string };
      setFinishError(error.message ?? "Finish failed. Try again.");
    }
  };

  const handleLineChange = (index: number, field: "expiryDate" | "quantity" | "note", value: string) => {
    setScannedItems((prev) => {
      const next = [...prev];
      const target = next[index];
      if (!target) return prev;
      if (field === "quantity") {
        const quantity = Math.max(1, Number(value) || 1);
        next[index] = { ...target, quantity };
      } else if (field === "expiryDate") {
        next[index] = { ...target, expiryDate: value };
      } else {
        next[index] = { ...target, note: value };
      }
      return next;
    });
  };

  const sendForget = useCallback((rawBarcode: string) => {
    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;
    try {
      const payload = JSON.stringify({
        action: "FORGET",
        data: rawBarcode,
      });
      wsRef.current.send(payload);
    } catch {
      // ignore send errors
    }
  }, []);

  const handleRemoveLine = (index: number) => {
    setScannedItems((prev) => {
      const target = prev[index];
      if (target) {
        sendForget(target.rawBarcode ?? target.barcode);
      }
      const next = prev.filter((_, idx) => idx !== index);
      return next;
    });
  };

  const handleReconnect = () => {
    retryRef.current = 0;
    setShowReconnect(false);
    connectSocket();
  };

  const statusBanner = () => {
    if (!sessionId) return null;
    if (wsStatus === "connected") return null;
    const text = wsStatus === "failed" ? "Scanner disconnected" : "Connecting to scanner...";
    return (
      <div className="bg-yellow-50 border-2 border-yellow-300 text-yellow-800 px-4 py-2 rounded-lg flex items-center justify-between mb-4">
        <span>{text}</span>
        {showReconnect && (
          <Button onClick={handleReconnect} className="h-8 px-4 text-sm">
            Reconnect
          </Button>
        )}
      </div>
    );
  };

  if (!sessionId) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-180px)] gap-6">
        <h2 className="text-2xl font-bold">Start inbound</h2>
        <p className="text-gray-600">Start after card tagging.</p>
        {startError && (
          <div className="bg-yellow-50 border-2 border-yellow-300 text-yellow-800 px-4 py-3 rounded-lg">
            {startError}
          </div>
        )}
        <Button
          onClick={handleStartSession}
          className="h-12 px-8 text-lg font-bold bg-blue-600 hover:bg-blue-700"
          disabled={startMutation.isLoading}
        >
          Start
        </Button>
        {soundError && (
          <div className="bg-red-50 border-2 border-red-300 text-red-700 px-4 py-3 rounded-lg flex items-center gap-3">
            <Volume2 className="w-5 h-5" />
            <span>Sound permission required</span>
            <Button onClick={unlockSound} className="h-8 px-3 text-sm">Sound test</Button>
          </div>
        )}
      </div>
    );
  }

  const isConnected = wsStatus === "connected";
  const connectionLabel = isConnected ? "Connected" : wsStatus === "connecting" ? "Connecting" : "Disconnected";
  const connectionClass = isConnected
    ? "bg-green-600"
    : wsStatus === "connecting"
      ? "bg-yellow-400 text-gray-900"
      : "bg-gray-300 text-gray-700";
  const scanLabel = scanStatus === "RUNNING" ? "SCANNING..." : "IDLE";
  const scanClass = scanStatus === "RUNNING" ? "bg-yellow-400 text-gray-900" : "bg-gray-300 text-gray-700";

  return (
    <div className="flex flex-col h-[calc(100vh-180px)]">
      {statusBanner()}

      <div className="bg-white border-2 border-gray-200 rounded-lg p-4 mb-4">
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-gray-600 mb-1">Inbound session</div>
              <div className="font-bold text-lg">{sessionId}</div>
              <div className="text-xs text-gray-500">Started at: {sessionStartedAt ?? "-"}</div>
            </div>
            <div className="text-right">
              <div className="text-sm text-gray-600">Items</div>
              <div className="text-2xl font-bold text-blue-600">{scannedItems.length} items</div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
              <div className="flex items-center justify-between">
                <div className="text-sm">
                  Server: <span className={`px-2 py-1 rounded text-xs font-bold ${connectionClass}`}>{connectionLabel}</span>
                </div>
                <div className="text-sm">
                  Scan: <span className={`px-2 py-1 rounded text-xs font-bold ${scanClass}`}>{scanLabel}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white border-2 border-gray-200 rounded-lg p-4 mb-4">
        <div className="text-base font-semibold mb-3">Scanned barcodes (latest first)</div>
        {scanEvents.length === 0 ? (
          <div className="text-sm text-gray-400">No scans yet.</div>
        ) : (
          <div className="space-y-2">
            {scanEvents.map((scan, index) => (
              <div key={`${scan.code}-${scan.time}-${index}`} className="flex justify-between text-sm border-b border-gray-100 pb-2">
                <span className="font-medium">{scan.code}</span>
                <span className="text-gray-500 text-xs">{scan.time}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {warnings.length > 0 && (
        <div className="bg-yellow-50 border-2 border-yellow-300 text-yellow-800 px-4 py-3 rounded-lg mb-4">
          <div className="font-semibold mb-1">Validation warnings</div>
          <ul className="list-disc list-inside text-sm">
            {warnings.map((warning) => (
              <li key={warning}>{warning}</li>
            ))}
          </ul>
        </div>
      )}

      {commitError && (
        <div className="bg-red-50 border-2 border-red-300 text-red-700 px-4 py-3 rounded-lg mb-4">
          {commitError}
        </div>
      )}

      <div className="flex-1 overflow-y-auto mb-4 space-y-4">
        {scannedItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center text-gray-400 py-12">
            <QrCode className="w-16 h-16 mb-4" />
            <p className="text-lg font-semibold">Waiting for barcode scans</p>
            <p className="text-sm">Check scanner connection</p>
          </div>
        ) : (
          scannedItems.map((item, index) => (
            <div key={item.id} className="bg-white border-2 border-gray-200 rounded-lg p-4">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="font-bold text-lg">{item.name}</div>
                    {item.masterStatus === "loading" && (
                      <span className="flex items-center gap-1 text-xs text-blue-600">
                        <Loader2 className="w-3 h-3 animate-spin" /> Loading
                      </span>
                    )}
                    {item.masterStatus === "missing" && (
                      <span className="text-xs text-red-600">(unregistered)</span>
                    )}
                    {item.unit && (
                      <span className="text-xs font-semibold bg-blue-100 text-blue-700 px-2 py-0.5 rounded">
                        {item.unit}
                      </span>
                    )}
                    {item.isControlled && (
                      <span className="text-xs font-semibold bg-red-100 text-red-700 px-2 py-0.5 rounded">
                        Controlled
                      </span>
                    )}
                    {item.methods?.map((method) => (
                      <span
                        key={`${item.id}-${method}`}
                        className="text-xs font-semibold bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded"
                      >
                        {method}
                      </span>
                    ))}
                  </div>
                  <div className="text-sm text-gray-600">Barcode: {item.rawBarcode ?? item.barcode}</div>
                  {lineErrors[index] && (
                    <div className="text-xs text-red-600 mt-1">{lineErrors[index]}</div>
                  )}
                </div>
                <button
                  onClick={() => handleRemoveLine(index)}
                  className="text-sm text-red-600 hover:text-red-700"
                >
                  Remove
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-4">
                <div>
                  <label className="text-xs text-gray-600">Expiry date</label>
                  <Input
                    type="date"
                    value={item.expiryDate}
                    onChange={(e) => handleLineChange(index, "expiryDate", e.target.value)}
                    className="h-10"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-600">
                    Quantity
                    {item.unit === "ML" && " (mL)"}
                    {item.unit === "TABLET" && " (tablet)"}
                    {item.unit === "EACH" && " (each)"}
                  </label>
                  <Input
                    type="number"
                    min={1}
                    value={item.quantity}
                    onChange={(e) => handleLineChange(index, "quantity", e.target.value)}
                    className="h-10"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-600">Note</label>
                  <Input
                    value={item.note ?? ""}
                    onChange={(e) => handleLineChange(index, "note", e.target.value)}
                    className="h-10"
                  />
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="bg-white border-t-2 border-gray-200 pt-4 flex flex-col gap-3">
        {soundError && (
          <div className="bg-red-50 border-2 border-red-300 text-red-700 px-4 py-2 rounded-lg flex items-center justify-between">
            <span>Sound permission required</span>
            <Button onClick={unlockSound} className="h-8 px-3 text-sm">Sound test</Button>
          </div>
        )}
        <div className="flex gap-4">
          <Button
            onClick={handleValidate}
            className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold"
          >
            <RefreshCw className="w-5 h-5" />
            Validate
          </Button>
          <Button
            onClick={handleCommit}
            disabled={scannedItems.length === 0 || commitMutation.isLoading || !!commitResult}
            className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold"
          >
            <CheckCircle className="w-5 h-5" />
            Commit
          </Button>
        </div>
      </div>

      {(commitResult || finishError || finishSuccess) && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-xl font-bold mb-2">Inbound complete</h3>
            <p className="text-gray-600 mb-4">
              Inbound completed. Created count: {commitResult?.created_count ?? 0}
            </p>
            {finishError && (
              <div className="bg-red-50 border-2 border-red-300 text-red-700 px-4 py-2 rounded-lg mb-4">
                {finishError}
              </div>
            )}
            {finishSuccess && (
              <div className="bg-green-50 border-2 border-green-300 text-green-700 px-4 py-2 rounded-lg mb-4">
                Session finished
              </div>
            )}
            <div className="flex justify-end gap-2">
              {finishError && (
                <Button onClick={handleRetryFinish} className="h-10 px-4">
                  Retry finish
                </Button>
              )}
              <Button
                onClick={() => {
                  setCommitResult(null);
                  setFinishError(null);
                  setFinishSuccess(false);
                }}
                className="h-10 px-4 bg-blue-600 hover:bg-blue-700 text-white"
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
