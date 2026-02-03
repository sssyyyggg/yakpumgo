import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery } from "@tanstack/react-query";

import { useAuth, type User } from "@/providers/AuthProvider";
import { getCurrentResponsible } from "@/api/user";
import { useHandoverStore } from "@/store/handoverStore";
import { useSessionStore } from "@/store/sessionStore";

import {
  Users,
  CreditCard,
  Mic,
  MicOff,
  ClipboardCheck,
  CheckCircle,
  AlertTriangle,
  Package,
  Shield,
  ArrowLeft,
  QrCode,
  XCircle,
  Calendar,
} from "lucide-react";
import { motion } from "motion/react";

import {
  validateHandoverScan,
  type HandoverScanValidateOut,
} from "@/api/handover";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/common/ui/alert-dialog";

import beepSound from "@/assets/sound/short-beep.mp3";

const WS_ENV_URL =
  (import.meta.env.VITE_JETSON_WS_URL as string | undefined) ||
  (import.meta.env.VITE_BARCODE_WS_URL as string | undefined) ||
  "";

type ScreenState = "setup" | "audit" | "handover-tag" | "complete";

type AuditItem = {
  barcode_id: string; // raw 전체 바코드
  item_id: number;
  item_name: string;
  instance_id: number;
  unit: string;

  expires_at: string | null;
  is_opened: boolean;
  opened_at: string | null;

  remaining_value: number; 
  note: string | null;

  is_controlled: boolean;
  method: string;

  is_expired: boolean;
  is_expiring: boolean;
  is_disposal_pending: boolean;
};

export function HandoverChangeScreen() {
  const navigate = useNavigate();

  const { isTagged, currentUser, logout } = useAuth();
  const userId = currentUser?.id ?? null;

  const sessionId = useSessionStore((s) => s.sessionId);
  const startSession = useSessionStore((s) => s.start);
  const forceFinish = useSessionStore((s) => s.forceFinish);
  const clearSession = useSessionStore((s) => s.clear);

  const finishedRef = useRef(false);

  const [screenState, setScreenState] = useState<ScreenState>("setup");

  const [newWorker, setNewWorker] = useState<User | null>(null);
  const [changeReason, setChangeReason] = useState("");
  const [memoText, setMemoText] = useState("");

  // STT
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const recordingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const recognitionRef = useRef<any | null>(null);
  const finalTranscriptRef = useRef<string>("");
  const [sttSupported, setSttSupported] = useState(true);

  // Tagging overlay
  const consumeMarkRef = useRef<number | null>(null);
  const [isTagging, setIsTagging] = useState(false);

  const [auditItems, setAuditItems] = useState<AuditItem[]>([]);
  const [auditTotalCount, setAuditTotalCount] = useState<number>(0);

  // 최근 알림
  const [alerts, setAlerts] = useState<string[]>([]);
  const pushAlert = useCallback((msg: string) => {
    setAlerts((prev) => [msg, ...prev].slice(0, 20));
  }, []);
  const clearAlerts = useCallback(() => setAlerts([]), []);

  // edit modal
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<{ remaining_value: number }>({
    remaining_value: 100,
  });

  // Beep
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playBeep = useCallback(async () => {
    try {
      if (!audioRef.current) {
        const audio = new Audio(beepSound);
        audio.preload = "auto";
        audioRef.current = audio;
      }
      audioRef.current.currentTime = 0;
      await audioRef.current.play();
    } catch {
      // ignore
    }
  }, []);

  // WebSocket for scanning
  const wsRef = useRef<WebSocket | null>(null);

  const parseBarcodePayload = useCallback((data: string) => {
    const trimmed = data.trim();
    if (!trimmed) return null;
    if (trimmed.startsWith("{")) {
      try {
        const parsed = JSON.parse(trimmed) as { barcode?: string };
        if (parsed?.barcode) return parsed.barcode;
      } catch {
        // fallthrough
      }
    }
    return trimmed;
  }, []);

  const auditStartRequestedRef = useRef(false);
  const auditSessionStartedRef = useRef(false);

  // 현재 담당자(responsible) 조회
  const { data: responsibleData } = useQuery({
    queryKey: ["responsible"],
    queryFn: getCurrentResponsible,
    staleTime: 1000 * 60 * 5,
  });
  const responsibleUser = responsibleData?.responsible?.user ?? null;

  const reasons = ["교대 근무", "휴가/외출", "긴급 상황", "업무 조정"];

  const handover = useHandoverStore();
  const { step, fromUser, toUser, lastError, lastConsumedAt, start, reset } = handover;

  const isHandoverTagged = step !== "TAG_FROM";
  const canTakeover = step === "TAG_TO";
  const isDone = step === "DONE";

  const validateMutation = useMutation({ mutationFn: validateHandoverScan });

  const scannedBarcodeIds = useMemo(() => auditItems.map((x) => x.barcode_id), [auditItems]);

  const scannedIdsRef = useRef<string[]>([]);
  useEffect(() => {
    scannedIdsRef.current = scannedBarcodeIds;
  }, [scannedBarcodeIds]);

  const recentScanRef = useRef<Map<string, number>>(new Map());
  const inflightRef = useRef<Set<string>>(new Set());

  const openTaggingOverlay = () => {
    consumeMarkRef.current = lastConsumedAt;
    setIsTagging(true);
  };

  useEffect(() => {
    if (!isTagging) return;
    if (lastConsumedAt && lastConsumedAt !== consumeMarkRef.current) {
      setIsTagging(false);
    }
  }, [lastConsumedAt, isTagging]);

  useEffect(() => {
    if (screenState === "handover-tag" && isDone) {
      if (toUser) setNewWorker({ id: toUser.id, name: toUser.name, role: toUser.role } as User);
      setScreenState("complete");
    }
  }, [screenState, isDone, toUser]);

  // STT init
  useEffect(() => {
    const Ctor = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!Ctor) {
      setSttSupported(false);
      return;
    }

    const recognition = new Ctor();
    recognition.lang = "ko-KR";
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (event: any) => {
      let interim = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i];
        const text = res[0]?.transcript ?? "";

        if (res.isFinal) finalTranscriptRef.current += text;
        else interim += text;
      }

      setMemoText((finalTranscriptRef.current + interim).trim());
    };

    recognition.onerror = (e: any) => {
      setIsRecording(false);

      const err = e?.error;
      if (err === "network") alert("음성 인식 서버 연결에 실패했습니다. 네트워크를 확인해주세요.");
      else if (err === "not-allowed" || err === "service-not-allowed")
        alert("마이크 권한이 필요합니다. 브라우저에서 마이크를 허용해주세요.");
      else if (err === "audio-capture") alert("마이크 장치를 찾을 수 없습니다.");
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    recognitionRef.current = recognition;

    return () => {
      try {
        recognition.stop();
      } catch {}
      recognitionRef.current = null;
    };
  }, []);

  // 녹음 타이머
  useEffect(() => {
    if (isRecording) {
      recordingIntervalRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    } else {
      if (recordingIntervalRef.current) clearInterval(recordingIntervalRef.current);
    }
    return () => {
      if (recordingIntervalRef.current) clearInterval(recordingIntervalRef.current);
    };
  }, [isRecording]);

  // unload cleanup
  useEffect(() => {
    return () => {
      if (finishedRef.current) return;
      if (!sessionId) return;
      forceFinish();
    };
  }, [forceFinish, sessionId]);

  useEffect(() => {
    if (screenState !== "audit") return;
    if (!auditStartRequestedRef.current) return;
    if (auditSessionStartedRef.current) return;
    if (!userId) return;
    if (!isTagged) return;

    auditSessionStartedRef.current = true;

    startSession(userId, "MANAGE").catch((e) => {
      console.error(e);

      auditSessionStartedRef.current = false;
      auditStartRequestedRef.current = false;

      alert("세션 시작에 실패했습니다.");
      setScreenState("setup");
    });
  }, [screenState, userId, isTagged, startSession]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const handleStartRecording = () => {
    const rec = recognitionRef.current;

    if (!rec) {
      alert("STT를 사용할 수 없습니다. (Chrome 권장)");
      return;
    }

    finalTranscriptRef.current = "";
    setMemoText("");

    setIsRecording(true);
    setRecordingTime(0);

    try {
      rec.start();
    } catch {
      setIsRecording(false);
      alert("STT 시작에 실패했습니다. 이미 실행 중일 수 있습니다.");
    }
  };

  const handleStopRecording = () => {
    const rec = recognitionRef.current;
    setIsRecording(false);
    try {
      rec?.stop();
    } catch {}
  };

  const canGoAudit = Boolean(changeReason);

  const handleGoAudit = () => {
    if (!changeReason) return alert("변경 사유를 선택해주세요.");
    if (!userId) return alert("현재 사용자 정보가 없습니다. (로그인/태깅 필요)");
    if (!isTagged) return alert("RFID 태깅 후 진행하세요.");

    auditStartRequestedRef.current = true;
    setScreenState("audit");
  };

  const upsertAuditItem = useCallback((res: HandoverScanValidateOut) => {
    if (res.status !== "OK") return;

    setAuditTotalCount(res.total_count);

    setAuditItems((prev) => {
      const idx = prev.findIndex((x) => x.barcode_id === res.barcode_id);

      const next: AuditItem = {
        barcode_id: res.barcode_id,
        item_id: res.item_id,
        item_name: res.item_name,
        instance_id: res.instance_id,
        unit: res.unit,
        expires_at: res.expires_at,
        is_opened: res.is_opened,
        opened_at: res.opened_at,
        remaining_value: Number(res.remaining_value ?? 0),
        note: res.note ?? null,
        is_controlled: res.is_controlled,
        method: res.method,
        is_expired: res.is_expired,
        is_expiring: res.is_expiring,
        is_disposal_pending: res.is_disposal_pending,
      };

      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = next;
        return copy;
      }
      return [...prev, next];
    });
  }, []);

  const handleAuditBarcodeStable = useCallback(
    async (rawBarcode: string) => {
      const cleaned = rawBarcode.trim();
      if (!cleaned) return;

      const now = Date.now();

      // TTL 디듀프(짧게) - 스캐너가 같은 값 연속 송신하는 경우 차단
      const lastTs = recentScanRef.current.get(cleaned) ?? 0;
      if (now - lastTs < 800) return;
      recentScanRef.current.set(cleaned, now);

      // map이 너무 커지지 않게 대충 정리(선택)
      if (recentScanRef.current.size > 500) {
        // 오래된 것부터 대충 지우기
        for (const [k, ts] of recentScanRef.current) {
          if (now - ts > 10_000) recentScanRef.current.delete(k);
          if (recentScanRef.current.size <= 400) break;
        }
      }

      if (inflightRef.current.has(cleaned)) return;

      // 최신 스캔 목록 기준 중복 방지
      if (scannedIdsRef.current.includes(cleaned)) {
        pushAlert(`이미 스캔됨: ${cleaned}`);
        return;
      }

      inflightRef.current.add(cleaned);
      try {
        const res = await validateMutation.mutateAsync({
          barcode_id: cleaned,
          scanned_barcode_ids: scannedIdsRef.current,
        });

        if (res.status !== "OK") {
          pushAlert(res.message ? `검증 실패: ${res.message}` : `검증 실패: ${cleaned}`);
          return;
        }

        upsertAuditItem(res);
        await playBeep();
      } catch (e: any) {
        console.error(e);
        pushAlert(`검증 오류: ${e?.message ?? cleaned}`);
      } finally {
        inflightRef.current.delete(cleaned);
      }
    },
    [playBeep, pushAlert, upsertAuditItem, validateMutation]
  );

  const barcodeHandlerRef = useRef<(code: string) => void>(() => {});
  useEffect(() => {
    barcodeHandlerRef.current = (code: string) => {
      void handleAuditBarcodeStable(code);
    };
  }, [handleAuditBarcodeStable]);

  const connectSocketOnce = useCallback(() => {
    if (!WS_ENV_URL) {
      pushAlert("스캐너 WS URL이 설정되지 않았습니다. (.env 확인)");
      return;
    }

    if (wsRef.current?.readyState === WebSocket.OPEN) return;
    if (wsRef.current?.readyState === WebSocket.CONNECTING) return;

    const ws = new WebSocket(WS_ENV_URL);
    wsRef.current = ws;

    ws.onopen = () => {
      try {
        ws.send(JSON.stringify({ action: "START" }));
      } catch {}
    };

    ws.onmessage = (event) => {
      const raw = String(event.data ?? "");
      if (!raw) return;

      // JSON 메시지면 SCAN_RESULT 처리
      if (raw.trim().startsWith("{")) {
        try {
          const message = JSON.parse(raw) as { type?: string; data?: any };
          if (message.type === "SCAN_RESULT") {
            const codes = message.data;
            if (Array.isArray(codes)) {
              for (const code of codes) {
                if (typeof code === "string") barcodeHandlerRef.current(code);
              }
            } else if (typeof codes === "string") {
              barcodeHandlerRef.current(codes);
            }
          }
          return;
        } catch {
          return;
        }
      }

      // 일반 텍스트 바코드
      const barcode = parseBarcodePayload(raw);
      if (barcode) barcodeHandlerRef.current(barcode);
    };

    ws.onerror = () => {
      pushAlert("스캐너 WS 오류가 발생했습니다.");
    };

    ws.onclose = () => {
      // 자동 재연결은 폭주 원인이 될 수 있어 일단 비활성 권장
    };
  }, [pushAlert, parseBarcodePayload]);

  const cleanupSocket = useCallback(() => {
    const ws = wsRef.current;
    if (!ws) return;

    try {
      ws.onopen = null;
      ws.onmessage = null;
      ws.onerror = null;
      ws.onclose = null;
      ws.close();
    } catch {
      // ignore
    } finally {
      wsRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (screenState !== "audit") return;
    connectSocketOnce();
    return () => cleanupSocket();
  }, [screenState, connectSocketOnce, cleanupSocket]);

  const handleAuditComplete = async () => {
    if (auditTotalCount > 0 && auditItems.length < auditTotalCount) {
      alert("모든 약품을 스캔해야 합니다.");
      return;
    }
    if (!responsibleUser) {
      alert("현재 담당자 정보가 없습니다. 담당자 지정 후 진행하세요.");
      return;
    }
    if (!userId) {
      alert("현재 사용자 정보가 없습니다. (로그인/태깅 필요)");
      return;
    }
    if (!isTagged) {
      alert("RFID 태깅 후 진행하세요.");
      return;
    }
    if (!sessionId) {
      alert("세션이 시작되지 않았습니다. 다시 시도해주세요.");
      return;
    }

    start({
      fromUser: {
        id: responsibleUser.user_id,
        name: responsibleUser.user_name,
        role: responsibleUser.role,
      },
      reason: changeReason,
      memoText,

      totalCount: auditTotalCount || auditItems.length,
      controlledCount: auditItems.filter((x) => x.is_controlled).length,

      scannedBarcodeIds: auditItems.map((x) => x.barcode_id),
      remainingUpdates: auditItems.map((x) => ({
        barcode_id: x.barcode_id,
        remaining_percent: Math.max(0, Math.min(100, Math.round(Number(x.remaining_value ?? 0)))),
      })),
    });

    setScreenState("handover-tag");
  };

  const handleHandoverTag = () => openTaggingOverlay();
  const handleTakeoverTag = () => openTaggingOverlay();

  const goPrevStep = () => {
    if (screenState === "audit") {
      // audit -> setup
      cleanupSocket();
      if (sessionId) {
        forceFinish();
        clearSession();
      }

      auditSessionStartedRef.current = false;
      auditStartRequestedRef.current = false;

      setAuditItems([]);
      setAuditTotalCount(0);
      setAlerts([]);
      setScreenState("setup");
      return;
    }

    if (screenState === "handover-tag") {
      setIsTagging(false);
      consumeMarkRef.current = null;

      reset();
      if (sessionId) {
        forceFinish();
        clearSession();
      }

      auditSessionStartedRef.current = false;
      auditStartRequestedRef.current = false;

      setScreenState("audit");
      return;
    }

    if (screenState === "complete") {
      setNewWorker(null);
      setIsTagging(false);
      consumeMarkRef.current = null;

      reset();
      setScreenState("handover-tag");
      return;
    }

    navigate(-1);
  };

  const handleFinish = async () => {
    finishedRef.current = true;

    reset();
    clearSession();

    auditSessionStartedRef.current = false;
    auditStartRequestedRef.current = false;

    navigate("/", { replace: true });
  };

  const FullWidth = ({ children }: { children: React.ReactNode }) => (
    <div className="w-full -mx-6">
      <div className="px-6">{children}</div>
    </div>
  );

  const RecentAlerts = () => {
    const [open, setOpen] = useState(false);
    if (alerts.length === 0) return null;

    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-3">
        <div className="flex items-center justify-between gap-3">
          <button
            className="flex items-center gap-2 text-sm font-semibold text-yellow-900"
            onClick={() => setOpen((v) => !v)}
          >
            <AlertTriangle className="w-4 h-4 text-yellow-700" />
            최근 알림 {alerts.length}건
          </button>

          <button onClick={clearAlerts} className="text-xs font-semibold text-yellow-800 hover:underline">
            모두 지우기
          </button>
        </div>

        {open && (
          <ul className="mt-2 space-y-1 text-xs text-yellow-800">
            {alerts.slice(0, 5).map((a, i) => (
              <li key={i} className="break-all">
                • {a}
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  };

  // ✅ 카드 렌더: 위치 제거, 잔량 % 강조, 터치하면 잔량 수정 모달
  const renderAuditCard = (item: AuditItem, index: number) => {
    const isExpired = item.is_expired;
    const isDisposalPending = item.is_disposal_pending;

    return (
      <div
        key={item.barcode_id}
        onClick={() => {
          setEditingIndex(index);
          setEditForm({
            remaining_value: Math.max(0, Math.min(100, Number(item.remaining_value ?? 0))),
          });
        }}
        className={`relative bg-white border-2 rounded-lg p-3 flex flex-col justify-between shadow-md hover:shadow-lg transition-all min-h-[12rem] cursor-pointer ${
          isExpired ? "border-red-400 bg-red-50" : "border-gray-200"
        }`}
      >
        <div>
          <div className="relative mb-2 pr-2">
            <div className="flex items-start justify-between gap-2">
              <h4 className="font-bold text-lg line-clamp-2">{item.item_name}</h4>

              <div className="text-right shrink-0">
                <div className="text-[11px] text-gray-500">잔량</div>
                <div className="text-xl font-extrabold text-blue-600">
                  {Math.round(Number(item.remaining_value ?? 0))}%
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-1 text-sm">
            <div className="flex items-center gap-1">
              <Calendar className="w-3 h-3 text-gray-500" />
              <span className="text-gray-600">유효기한:</span>
              <span className={`font-semibold ${isExpired ? "text-red-600" : ""}`}>
                {item.expires_at ? new Date(item.expires_at).toLocaleString("ko-KR") : "-"}
              </span>
            </div>

            <div className="text-gray-600">
              바코드: <span className="font-semibold text-xs break-all">{item.barcode_id}</span>
            </div>

            {item.note && (
              <div className="text-gray-600">
                메모: <span className="font-semibold">{item.note}</span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-1 mt-2">
            {item.is_controlled && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-red-600 text-white text-xs font-bold rounded">
                <Shield className="w-2.5 h-2.5" />
                향정
              </span>
            )}
            {isExpired && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-red-600 text-white text-xs font-bold rounded">
                <XCircle className="w-2.5 h-2.5" />
                경과
              </span>
            )}
            {isDisposalPending && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-gray-800 text-white text-xs font-bold rounded">
                <AlertTriangle className="w-2.5 h-2.5" />
                폐기대기
              </span>
            )}
          </div>
        </div>
      </div>
    );
  };

  const handleSaveEdit = () => {
    if (editingIndex === null) return;

    setAuditItems((prev) => {
      const copy = [...prev];
      const it = copy[editingIndex];
      if (!it) return prev;

      copy[editingIndex] = {
        ...it,
        remaining_value: Math.max(0, Math.min(100, Number(editForm.remaining_value ?? 0))),
      };
      return copy;
    });

    setEditingIndex(null);

    useHandoverStore.getState().setAuditResult({
      scannedBarcodeIds: auditItems.map((x) => x.barcode_id),
      remainingUpdates: auditItems.map((x) => ({
        barcode_id: x.barcode_id,
        remaining_percent: Math.max(0, Math.min(100, Math.round(Number(x.remaining_value ?? 0)))),
      })),
    });
  };

  // STEP: setup
  if (screenState === "setup") {
    return (
      <FullWidth>
        <div className="flex flex-col h-[calc(100vh-180px)]">
          <div className="bg-gray-50 border-2 border-gray-200 rounded-lg p-4 mb-6">
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate(-1)}
                className="p-2 bg-white border-2 border-gray-300 rounded-lg hover:bg-gray-100 hover:border-gray-400 transition-colors"
              >
                <ArrowLeft className="w-6 h-6 text-gray-700" />
              </button>

              <div className="p-2 bg-purple-100 rounded-lg">
                <Users className="w-8 h-8 text-purple-600" />
              </div>

              <div>
                <h2 className="font-bold text-xl mb-1">담당자 변경</h2>
                <p className="text-sm text-gray-600">교대 근무 또는 담당자 변경 시 인수인계를 진행합니다.</p>
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-hidden">
            <div className="h-full grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="h-full overflow-y-auto pr-1">
                <div className="space-y-4">
                  <div className="bg-white border border-gray-200 rounded-lg p-4">
                    <h3 className="font-bold text-base mb-2">현재 담당자 (인계자)</h3>
                    <div className="inline-block px-3 py-2 bg-blue-100 border border-blue-300 rounded-md">
                      <span className="text-sm font-bold text-blue-800">
                        {responsibleUser?.user_name ?? "담당자 없음"}
                      </span>
                    </div>
                  </div>

                  <div className="bg-white border border-gray-200 rounded-lg p-4">
                    <h3 className="font-bold text-base mb-3">변경 사유 *</h3>
                    <div className="grid grid-cols-2 gap-2">
                      {reasons.map((reason) => (
                        <button
                          key={reason}
                          onClick={() => setChangeReason(reason)}
                          className={`px-4 py-3 rounded-md font-semibold text-sm border shadow-sm hover:shadow transition-all ${
                            changeReason === reason
                              ? "bg-purple-600 text-white border-purple-600"
                              : "bg-white text-gray-700 border-gray-200 hover:border-purple-300"
                          }`}
                        >
                          {reason}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-yellow-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold text-yellow-800 text-sm mb-1">담당자 변경 절차</p>
                        <ul className="text-xs text-yellow-700 list-disc list-inside space-y-1">
                          <li>음성 메모 입력</li>
                          <li>전수조사</li>
                          <li>인계자 카드 태깅</li>
                          <li>인수자 카드 태깅</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="h-full overflow-hidden pl-1">
                <div className="bg-white border border-gray-200 rounded-lg p-4 h-full flex flex-col overflow-hidden">
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div>
                      <div className="text-xs text-gray-600 mb-1">담당자 변경 진행</div>
                      <h3 className="font-bold text-lg leading-tight">
                        {responsibleUser?.user_name ?? "담당자"} → 신규 담당자
                      </h3>
                    </div>
                    <div className="text-right">
                      <div className="text-[11px] text-gray-600">1/4 단계</div>
                      <div className="text-xs font-semibold">음성 메모 입력</div>
                    </div>
                  </div>

                  <div className="flex items-stretch gap-3 mb-3">
                    <div className="flex-1 h-[52px] border border-dashed border-gray-200 rounded-lg px-4 flex items-center gap-3 min-w-0">
                      {isRecording ? (
                        <motion.div
                          animate={{ scale: [1, 1.06, 1] }}
                          transition={{ duration: 1, repeat: Infinity }}
                          className="shrink-0 p-2 bg-red-100 rounded-full"
                        >
                          <Mic className="w-5 h-5 text-red-600" />
                        </motion.div>
                      ) : (
                        <div className="shrink-0 p-2 bg-gray-100 rounded-full">
                          <MicOff className="w-5 h-5 text-gray-600" />
                        </div>
                      )}

                      <div className="min-w-0">
                        {isRecording ? (
                          <>
                            <p className="text-sm font-bold text-red-600 leading-none">녹음 중...</p>
                            <p className="text-sm font-semibold text-gray-800 leading-none">{formatTime(recordingTime)}</p>
                          </>
                        ) : (
                          <p className="text-sm text-gray-600 leading-tight truncate">버튼을 눌러 음성 메모를 입력하세요</p>
                        )}
                      </div>
                    </div>

                    {!isRecording ? (
                      <button
                        onClick={handleStartRecording}
                        disabled={!sttSupported}
                        className="shrink-0 h-[52px] min-w-[120px] inline-flex items-center justify-center gap-2 px-4 bg-red-600 text-white rounded-md font-bold text-sm hover:bg-red-700 leading-none whitespace-nowrap"
                      >
                        <Mic className="w-4 h-4" />
                        녹음 시작
                      </button>
                    ) : (
                      <button
                        onClick={handleStopRecording}
                        className="shrink-0 h-[52px] min-w-[120px] inline-flex items-center justify-center gap-2 px-4 bg-gray-700 text-white rounded-md font-bold text-sm hover:bg-gray-800 leading-none whitespace-nowrap"
                      >
                        <MicOff className="w-4 h-4" />
                        중지
                      </button>
                    )}
                  </div>

                  <textarea
                    value={memoText}
                    onChange={(e) => setMemoText(e.target.value)}
                    placeholder="음성 인식된 텍스트가 여기에 표시됩니다. 직접 입력도 가능합니다."
                    className="w-full flex-1 min-h-0 p-3 border border-gray-200 rounded-md text-sm resize-none"
                  />

                  <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="text-xs text-blue-800">
                      <strong>안내:</strong> 특이사항/미완료 업무/주의사항 등을 입력하세요.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4">
            <button
              onClick={handleGoAudit}
              disabled={!canGoAudit}
              className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-purple-600 text-white rounded-lg font-bold text-base hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              <Users className="w-5 h-5" /> 다음: 전수조사
            </button>
          </div>
        </div>
      </FullWidth>
    );
  }

  // STEP: audit
  if (screenState === "audit") {
    const scannedCount = auditItems.length;
    const totalCount = auditTotalCount || 0;

    return (
      <FullWidth>
        <div className="flex flex-col h-[calc(100vh-180px)]">
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 mb-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-gray-600 mb-1">담당자 변경 진행 중</div>
                <h2 className="font-bold text-lg">{responsibleUser?.user_name ?? "담당자"} → 신규 담당자</h2>
              </div>

              <div className="flex items-center gap-5">
                <div className="text-center">
                  <div className="text-xl font-bold text-purple-600">{scannedCount}</div>
                  <div className="text-[11px] text-gray-600">스캔 완료</div>
                </div>
                {totalCount ? (
                  <>
                    <div className="h-9 w-px bg-gray-300" />
                    <div className="text-center">
                      <div className="text-xl font-bold text-gray-600">{totalCount}</div>
                      <div className="text-[11px] text-gray-600">전체 약품</div>
                    </div>
                  </>
                ) : null}
              </div>
            </div>
          </div>

          <RecentAlerts />

          <div className="bg-white border border-gray-200 rounded-lg p-4 mb-4">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gray-100 rounded-lg">
                <Package className="w-8 h-8 text-gray-600" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-bold text-base">약품을 스캔하세요</div>
                <div className="text-sm text-gray-600">스캔할 때마다 자동으로 검증됩니다. (2/4 단계)</div>
              </div>
              <div className="text-xs text-gray-500">{validateMutation.isPending ? "검증 중..." : "대기"}</div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto mb-4">
            {auditItems.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center text-gray-400 py-12">
                <QrCode className="w-16 h-16 mb-4" />
                <p className="text-lg font-semibold">바코드 스캐너를 사용하여 약품을 스캔하세요.</p>
                <p className="text-sm">스캔된 약품 목록이 여기에 표시됩니다.</p>
              </div>
            ) : (
              <>
                <h3 className="text-lg font-bold mb-3">스캔 리스트 ({auditItems.length}건)</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {auditItems.map((item, index) => renderAuditCard(item, index))}
                </div>
              </>
            )}
          </div>

          <div className="bg-white border-t border-gray-200 pt-3 grid grid-cols-2 gap-3">
            <button
              onClick={goPrevStep}
              className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-white border border-gray-300 text-gray-700 rounded-lg font-bold text-base hover:bg-gray-50"
            >
              <ArrowLeft className="w-5 h-5" />
              이전: 메모 입력
            </button>

            <button
              onClick={handleAuditComplete}
              disabled={totalCount ? scannedCount < totalCount : scannedCount === 0}
              className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-purple-600 text-white rounded-lg font-bold text-base hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              <ClipboardCheck className="w-5 h-5" />
              다음: 카드 태깅
            </button>
          </div>

          <AlertDialog
            open={editingIndex !== null}
            onOpenChange={(open) => {
              if (!open) setEditingIndex(null);
            }}
          >
            <AlertDialogContent className="max-w-md">
              <AlertDialogHeader>
                <AlertDialogTitle>잔량 수정</AlertDialogTitle>
                <AlertDialogDescription>터치로 잔량(퍼센트)을 조절하세요.</AlertDialogDescription>
              </AlertDialogHeader>

              <div className="space-y-4 my-4">
                <div>
                  <label className="block text-sm font-semibold mb-2">잔량 ({Math.round(editForm.remaining_value)}%)</label>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      className="px-3 py-2 rounded-lg border bg-white font-bold"
                      onClick={() =>
                        setEditForm((s) => ({
                          ...s,
                          remaining_value: Math.max(0, (s.remaining_value ?? 0) - 5),
                        }))
                      }
                    >
                      -5
                    </button>

                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={1}
                      value={editForm.remaining_value}
                      onChange={(e) => setEditForm({ ...editForm, remaining_value: Number(e.target.value) })}
                      className="w-full h-3"
                    />

                    <button
                      type="button"
                      className="px-3 py-2 rounded-lg border bg-white font-bold"
                      onClick={() =>
                        setEditForm((s) => ({
                          ...s,
                          remaining_value: Math.min(100, (s.remaining_value ?? 0) + 5),
                        }))
                      }
                    >
                      +5
                    </button>
                  </div>

                  <div className="grid grid-cols-5 gap-2 mt-3">
                    {[0, 25, 50, 75, 100].map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setEditForm({ ...editForm, remaining_value: v })}
                        className={`py-2 rounded-lg border font-bold ${
                          Math.round(editForm.remaining_value) === v ? "bg-blue-600 text-white border-blue-600" : "bg-white"
                        }`}
                      >
                        {v}%
                      </button>
                    ))}
                  </div>

                  <p className="text-xs text-gray-500 mt-2">* 잔량은 0~100% 기준으로 저장됩니다.</p>
                </div>
              </div>

              <AlertDialogFooter className="mt-6 gap-3">
                <AlertDialogCancel className="px-6 py-2">취소</AlertDialogCancel>
                <AlertDialogAction
                  onClick={(e) => {
                    e.preventDefault();
                    handleSaveEdit();
                  }}
                  className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white"
                >
                  저장
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </FullWidth>
    );
  }

  // STEP: handover-tag (기존 유지)
  if (screenState === "handover-tag") {
    return (
      <FullWidth>
        <div className="flex flex-col h-[calc(100vh-180px)]">
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 mb-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-gray-600 mb-1">담당자 변경 진행 중</div>
                <h2 className="font-bold text-lg">{fromUser?.name ?? responsibleUser?.user_name ?? "담당자"} → 신규 담당자</h2>
              </div>
              <div className="text-right">
                <div className="text-[11px] text-gray-600">3/4 ~ 4/4 단계</div>
                <div className="text-xs font-semibold">카드 태깅</div>
              </div>
            </div>
          </div>

          {isTagging && (
            <div className="fixed inset-0 bg-white bg-opacity-90 flex items-center justify-center z-50">
              <div className="text-center">
                <CreditCard className="w-14 h-14 mx-auto mb-3 text-purple-600 animate-pulse" />
                <p className="text-xl font-bold mb-1">카드 인식 대기...</p>
                <p className="text-gray-600 text-sm">RFID 카드를 태깅하고 있습니다</p>
                {lastError && <p className="mt-3 text-sm font-semibold text-red-600">{lastError}</p>}
              </div>
            </div>
          )}

          <div className="flex-1 overflow-hidden">
            <div className="h-full grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="h-full overflow-y-auto pr-1">
                <div className="bg-white border border-gray-200 rounded-lg p-6 h-full flex flex-col">
                  <div className="text-center mb-5">
                    <div className="inline-block p-3 bg-purple-100 rounded-lg mb-3">
                      <CreditCard className="w-12 h-12 text-purple-600" />
                    </div>
                    <h3 className="text-xl font-bold mb-1">인계자 카드를 태깅하세요</h3>
                    <p className="text-gray-600 text-sm">
                      인수인계 확정을 위해 인계자(담당자: {fromUser?.name ?? "미지정"})의 RFID 카드를 태깅합니다
                    </p>
                  </div>

                  <div className="mb-4">
                    {isHandoverTagged ? (
                      <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                        <div className="flex items-center gap-2 text-sm font-semibold text-green-700">
                          <CheckCircle className="w-5 h-5" />
                          인계자 태깅 완료
                        </div>
                      </div>
                    ) : (
                      <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                        <div className="flex items-center gap-2 text-sm font-semibold text-yellow-800">
                          <AlertTriangle className="w-5 h-5" />
                          인계자 태깅 대기
                        </div>
                      </div>
                    )}
                  </div>

                  {lastError && (
                    <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700 font-semibold">
                      {lastError}
                    </div>
                  )}

                  <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg mb-5">
                    <h4 className="font-bold text-blue-800 text-sm mb-2">완료된 절차</h4>
                    <div className="space-y-2 text-xs text-blue-700">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        <span>메모 입력 완료</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        <span>전수조사 완료 ({auditItems.length}개 약품 스캔)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        <span>세션 시작: {sessionId ? "OK" : "대기"}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={handleHandoverTag}
                    disabled={isTagging || isHandoverTagged}
                    className="mt-auto w-full flex items-center justify-center gap-2 px-6 py-4 bg-purple-600 text-white rounded-lg font-bold text-base hover:bg-purple-700 disabled:bg-gray-300"
                  >
                    <CreditCard className="w-6 h-6" />
                    {isHandoverTagged ? "인계자 태깅 완료" : "인계자 카드 태깅"}
                  </button>
                </div>
              </div>

              <div className="h-full overflow-y-auto pl-1">
                <div className={`bg-white border border-gray-200 rounded-lg p-6 h-full flex flex-col ${canTakeover ? "" : "opacity-60"}`}>
                  <div className="text-center mb-5">
                    <div className="inline-block p-3 bg-blue-100 rounded-lg mb-3">
                      <Users className="w-12 h-12 text-blue-600" />
                    </div>
                    <h3 className="text-xl font-bold mb-1">인수자 카드를 태깅하세요</h3>
                    <p className="text-gray-600 text-sm">인수인계 확정 및 신규 담당자 매핑을 위해 인수자의 RFID 카드를 태깅합니다</p>
                  </div>

                  <div className="mb-4">
                    {canTakeover ? (
                      <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                        <div className="flex items-center gap-2 text-sm font-semibold text-blue-800">
                          <CheckCircle className="w-5 h-5 text-blue-600" />
                          인수자 태깅 대기
                        </div>
                      </div>
                    ) : (
                      <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg">
                        <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                          <AlertTriangle className="w-5 h-5" />
                          인계자 태깅 완료 후 진행 가능
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="p-3 bg-purple-50 border border-purple-200 rounded-lg mb-5">
                    <h4 className="font-bold text-purple-800 text-sm mb-2">인수인계 내용 요약</h4>
                    <div className="grid grid-cols-2 gap-3 text-xs text-purple-700">
                      <div>
                        <span className="text-gray-600">인계자:</span>
                        <span className="font-semibold ml-1">{fromUser?.name ?? "담당자"}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">인수자:</span>
                        <span className="font-semibold ml-1 text-blue-600">카드 태깅 시 매핑</span>
                      </div>
                      <div>
                        <span className="text-gray-600">변경 사유:</span>
                        <span className="font-semibold ml-1">{changeReason}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">총 스캔:</span>
                        <span className="font-semibold ml-1">{auditItems.length}개</span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={handleTakeoverTag}
                    disabled={isTagging || !canTakeover}
                    className="mt-auto w-full flex items-center justify-center gap-2 px-6 py-4 bg-blue-600 text-white rounded-lg font-bold text-base hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
                  >
                    <CreditCard className="w-6 h-6" />
                    인수자 카드 태깅
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4">
            <button
              onClick={goPrevStep}
              disabled={isTagging}
              className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-white border border-gray-300 text-gray-700 rounded-lg font-bold text-base hover:bg-gray-50 disabled:opacity-60"
            >
              <ArrowLeft className="w-5 h-5" />
              이전: 전수조사
            </button>
          </div>
        </div>
      </FullWidth>
    );
  }

  // STEP: complete
  return (
    <FullWidth>
      <div className="flex flex-col h-[calc(100vh-180px)]">
        <div className="bg-green-50 border border-green-200 rounded-lg p-5 mb-4">
          <div className="flex items-center gap-3">
            <CheckCircle className="w-9 h-9 text-green-600" />
            <div>
              <h2 className="font-bold text-xl mb-0.5">담당자 변경 완료</h2>
              <p className="text-gray-600 text-sm">인수인계가 완료되었습니다</p>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="bg-white border border-gray-200 rounded-lg p-6 mb-4">
            <div className="text-center mb-5">
              <CheckCircle className="w-14 h-14 mx-auto mb-3 text-green-600" />
              <h3 className="text-xl font-bold mb-1">인수인계가 완료되었습니다</h3>
              <p className="text-gray-600 text-sm">{newWorker?.name ?? toUser?.name ?? "인수자"}님이 담당자로 지정됩니다</p>
            </div>

            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-4">
              <h4 className="font-bold text-sm mb-3">인수인계 요약</h4>

              <div className="grid grid-cols-2 gap-3 text-xs mb-3">
                <div>
                  <span className="text-gray-600">인계자:</span>
                  <span className="font-semibold ml-1">{fromUser?.name ?? responsibleUser?.user_name ?? "-"}</span>
                </div>
                <div>
                  <span className="text-gray-600">인수자:</span>
                  <span className="font-semibold ml-1">{newWorker?.name ?? toUser?.name ?? "-"}</span>
                </div>
                <div>
                  <span className="text-gray-600">변경 사유:</span>
                  <span className="font-semibold ml-1">{changeReason}</span>
                </div>
                <div>
                  <span className="text-gray-600">인계 시간:</span>
                  <span className="font-semibold ml-1">{new Date().toLocaleString("ko-KR")}</span>
                </div>
                <div>
                  <span className="text-gray-600">스캔:</span>
                  <span className="font-semibold ml-1">{auditItems.length}개</span>
                </div>
                <div>
                  <span className="text-gray-600">향정:</span>
                  <span className="font-semibold ml-1 text-red-600">{auditItems.filter((x) => x.is_controlled).length}개</span>
                </div>
              </div>

              {memoText && (
                <div className="pt-3 border-t border-gray-200">
                  <div className="text-gray-600 text-xs mb-1">특이사항:</div>
                  <div className="text-xs italic text-gray-700">"{memoText}"</div>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={goPrevStep}
              className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-white border border-gray-300 text-gray-700 rounded-lg font-bold text-base hover:bg-gray-50"
            >
              <ArrowLeft className="w-5 h-5" />
              이전
            </button>

            <button
              onClick={handleFinish}
              className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-purple-600 text-white rounded-lg font-bold text-base hover:bg-purple-700"
            >
              완료 - 홈으로
            </button>
          </div>
        </div>
      </div>
    </FullWidth>
  );
}
