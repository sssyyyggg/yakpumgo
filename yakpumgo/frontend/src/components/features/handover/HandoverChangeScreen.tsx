// src/components/features/handover/HandoverChangeScreen.tsx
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
  CheckCircle,
  AlertTriangle,
  Package,
  Trash2,
  Shield,
  ArrowLeft,
  QrCode,
  XCircle,
  Calendar,
  Plus,
  Minus,
  CircleHelp,
  Wrench,
} from "lucide-react";
import { motion } from "motion/react";

import {
  validateHandoverScan,
  reconcileHandoverAudit,
  type HandoverScanValidateOut,
  type HandoverReconcileOut,
} from "@/api/handover";

import beepSound from "@/assets/sound/short-beep.mp3";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/common/ui/alert-dialog';

const WS_ENV_URL =
  (import.meta.env.VITE_JETSON_WS_URL as string | undefined) ||
  (import.meta.env.VITE_BARCODE_WS_URL as string | undefined) ||
  "";

type ScreenState = "setup" | "audit" | "reconcile" | "handover-tag" | "complete";

type AuditItem = {
  barcode_id: string;
  status: "OK" | "NOT_FOUND" | "UNKNOWN" | "DUPLICATE";

  instance_id: number | null;

  item_id: number | null;
  item_name: string | null;
  unit: string | null;

  expires_at: string | null;
  parsed_expires_at: string | null;

  is_opened: boolean | null;
  opened_at: string | null;

  remaining_value: number;
  note: string | null;

  is_controlled: boolean;
  method: string | null;

  is_expired: boolean;
  is_expiring: boolean;
  is_disposal_pending: boolean;

  gtin: string | null;
  lot: string | null;
  serial: string | null;
};

type DisposalCandidate = {
  instance_id: number;
  item_name: string;
  barcode_id: string;
  expires_at: string | null;
  is_controlled: boolean;
};

function FullWidth({ children }: { children: React.ReactNode }) {
  return (
    <div className="w-full -mx-6">
      <div className="px-6">{children}</div>
    </div>
  );
}

function TabButton({
  active,
  label,
  onClick,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`h-11 px-4 rounded-lg border font-extrabold text-sm transition-colors ${
        active
          ? "bg-purple-600 text-white border-purple-600 shadow"
          : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
      }`}
    >
      {label}
    </button>
  );
}

function ScanStyleCard({
  title,
  barcode,
  expiresAt,
  unit,
  remainingPercent,
  isControlled,
  isExpired,
  isExpiring,
  badgeText,
  footer,
}: {
  title: string;
  barcode: string;
  expiresAt?: string | null;
  unit?: string | null;
  remainingPercent: number;
  isControlled?: boolean;
  isExpired?: boolean;
  isExpiring?: boolean;
  badgeText?: string | null;
  footer?: React.ReactNode;
}) {
  const remain = clampPercent(remainingPercent);

  const borderTone = isExpired ? "border-red-400 bg-red-50" : "border-gray-200 bg-white";
  const expireTone = isExpired ? "text-red-600" : "text-gray-900";

  return (
    <div className={`relative border-2 rounded-lg p-3 shadow-md transition-all min-h-[10.5rem] ${borderTone}`}>
      <div className="h-full flex flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="font-bold text-base leading-tight line-clamp-2">{title}</div>
            <div className="text-[11px] text-gray-500 mt-0.5 break-all">{barcode}</div>

            <div className="mt-2 space-y-1 text-xs">
              <div className="flex items-center gap-1">
                <Calendar className="w-3 h-3 text-gray-500" />
                <span className="text-gray-600">유효기한:</span>
                <span className={`font-semibold ${expireTone}`}>{fmtDateKR(expiresAt) ?? "-"}</span>
              </div>

              <div className="text-gray-600">
                단위: <span className="font-semibold text-gray-900">{unit ?? "-"}</span>
              </div>
            </div>
          </div>

          <div className="text-right shrink-0">
            <div className="text-[11px] text-gray-500">잔량</div>
            <div className="text-xl font-extrabold text-blue-600">{remain}%</div>
          </div>
        </div>

        <div className="flex-1" />

        <div className="mt-2">
          <div className="flex flex-wrap gap-1">
            {isControlled ? (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-red-600 text-white text-xs font-bold rounded">
                <Shield className="w-2.5 h-2.5" />
                향정
              </span>
            ) : null}

            {isExpired ? (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-red-600 text-white text-xs font-bold rounded">
                <XCircle className="w-2.5 h-2.5" />
                경과
              </span>
            ) : isExpiring ? (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-orange-600 text-white text-xs font-bold rounded">
                <AlertTriangle className="w-2.5 h-2.5" />
                임박
              </span>
            ) : null}

            {badgeText ? (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-purple-600 text-white text-xs font-bold rounded">
                {badgeText}
              </span>
            ) : null}
          </div>

          {footer ? <div className="mt-3 border-t pt-3">{footer}</div> : null}
        </div>
      </div>
    </div>
  );
}

function RemainingControl({
  barcodeId,
  value,
  onDelta,
  onPreset,
}: {
  barcodeId: string;
  value: number;
  onDelta: (barcodeId: string, delta: number) => void;
  onPreset: (barcodeId: string, value: number) => void;
}) {
  const remaining = clampPercent(value);

  return (
    <div className="rounded-lg bg-gray-50 border border-gray-200 p-3">
      <div className="flex items-center justify-between gap-2">
        <div className="text-xs font-extrabold text-gray-700">잔량 조절</div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onDelta(barcodeId, -5)}
            className="h-9 w-9 inline-flex items-center justify-center rounded-full border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 active:scale-[0.98] transition"
            aria-label="minus 5"
          >
            <Minus className="w-4 h-4" />
          </button>

          <div className="min-w-[56px] text-center">
            <div className="text-[11px] text-gray-500 leading-none">현재</div>
            <div className="text-base font-extrabold text-blue-700 leading-tight">{remaining}%</div>
          </div>

          <button
            type="button"
            onClick={() => onDelta(barcodeId, +5)}
            className="h-9 w-9 inline-flex items-center justify-center rounded-full border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 active:scale-[0.98] transition"
            aria-label="plus 5"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-5 gap-2 mt-3">
        {[0, 25, 50, 75, 100].map((v) => {
          const active = remaining === v;
          return (
            <button
              key={v}
              type="button"
              onClick={() => onPreset(barcodeId, v)}
              className={`h-9 rounded-md border text-xs font-extrabold transition ${
                active
                  ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                  : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
              }`}
            >
              {v}%
            </button>
          );
        })}
      </div>

      <div className="mt-2 text-[11px] text-gray-500">* 잔량은 0~100% 기준으로 저장됩니다.</div>
    </div>
  );
}

export function HandoverChangeScreen() {
  const navigate = useNavigate();

  const { isTagged, currentUser } = useAuth();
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
  const [modalAlert, setModalAlert] = useState<string | null>(null);

  // STT
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const recordingIntervalRef = useRef<number | null>(null);
  const recognitionRef = useRef<any | null>(null);
  const finalTranscriptRef = useRef<string>("");
  const [sttSupported, setSttSupported] = useState(true);

  // Tagging overlay
  const consumeMarkRef = useRef<number | null>(null);
  const [isTagging, setIsTagging] = useState(false);

  // audit scan list
  const [auditItems, setAuditItems] = useState<AuditItem[]>([]);
  const [auditTotalCount, setAuditTotalCount] = useState<number>(0);

  // reconcile result
  const [reconcile, setReconcile] = useState<HandoverReconcileOut | null>(null);
  const [reconcileLoading, setReconcileLoading] = useState(false);

  // alerts
  const [alerts, setAlerts] = useState<string[]>([]);
  const pushAlert = useCallback((msg: string) => {
    setAlerts((prev) => [msg, ...prev].slice(0, 30));
  }, []);
  const clearAlerts = useCallback(() => setAlerts([]), []);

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

  // disposal selection
  const [reconcileTab, setReconcileTab] = useState<"INBOUND" | "REMAINING" | "OUT_DISPOSAL">("INBOUND");

  // WebSocket
  const wsRef = useRef<WebSocket | null>(null);

  const sendForget = useCallback((rawBarcode: string | string[]) => {
    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;

    try {
      const barcodes = Array.isArray(rawBarcode) ? rawBarcode : [rawBarcode];
      barcodes.forEach((barcode) => {
        const payload = JSON.stringify({ action: "FORGET", data: barcode });
        wsRef.current?.send(payload);
      });
    } catch (err) {
      console.error("[audit-FORGET] ❌ 전송 실패:", err);
    }
  }, []);

  const removeAuditItem = useCallback(
    (barcodeId: string) => {
      sendForget(barcodeId);
      setAuditItems((prev) => prev.filter((x) => x.barcode_id !== barcodeId));

      recentScanRef.current.delete(barcodeId);
      inflightRef.current.delete(barcodeId);

      pushAlert(`삭제됨: ${barcodeId}`);
    },
    [sendForget, pushAlert]
  );


  const parseBarcodePayload = useCallback((data: string) => {
    const trimmed = data.trim();
    if (!trimmed) return null;
    if (trimmed.startsWith("{")) {
      try {
        const parsed = JSON.parse(trimmed) as { barcode?: string };
        if (parsed?.barcode) return parsed.barcode;
      } catch {
        // ignore
      }
    }
    return trimmed;
  }, []);

  const [isBackConfirmModalOpen, setIsBackConfirmModalOpen] = useState(false);

  const handleResetAndForget = useCallback(() => {
    const ids = auditItems.map((x) => x.barcode_id);
    if (ids.length > 0) sendForget(ids);

    setAuditItems([]);
    setAuditTotalCount(0);
    setAlerts([]);
    setReconcile(null);

    recentScanRef.current.clear();
    inflightRef.current.clear();

    auditSessionStartedRef.current = false;
    auditStartRequestedRef.current = false;
  }, [auditItems, sendForget]);

  const auditStartRequestedRef = useRef(false);
  const auditSessionStartedRef = useRef(false);

  // current responsible
  const { data: responsibleData } = useQuery({
    queryKey: ["responsible"],
    queryFn: getCurrentResponsible,
    staleTime: 1000 * 60 * 5,
  });
  const responsibleUser = responsibleData?.responsible?.user ?? null;

  const reasons = ["교대 근무", "휴가/외출", "긴급 상황", "업무 조정"];

  // store
  const handover = useHandoverStore();
  const { step, fromUser, toUser, lastError, lastConsumedAt, start, reset } = handover;

  const isHandoverTagged = step !== "TAG_FROM";
  const canTakeover = step === "TAG_TO";
  const isDone = step === "DONE";

  const validateMutation = useMutation({ mutationFn: validateHandoverScan });

  // scanned ids ref (dedupe)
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
    if (lastConsumedAt && lastConsumedAt !== consumeMarkRef.current) setIsTagging(false);
  }, [lastConsumedAt, isTagging]);

  useEffect(() => {
    if (screenState === "handover-tag" && isDone) {
      if (toUser) setNewWorker({ id: toUser.id, name: toUser.name, role: toUser.role } as User);
      setScreenState("complete");
    }
  }, [screenState, isDone, toUser]);

  // expired disposal candidates from scanned OK items
  const expiredDisposalCandidates: DisposalCandidate[] = useMemo(() => {
    return auditItems
      .filter((x) => x.status === "OK" && x.is_expired && (x.instance_id ?? 0) > 0)
      .map((x) => ({
        instance_id: x.instance_id as number,
        item_name: x.item_name ?? "알 수 없는 약품",
        barcode_id: x.barcode_id,
        expires_at: x.expires_at ?? x.parsed_expires_at ?? null,
        is_controlled: Boolean(x.is_controlled),
      }));
  }, [auditItems]);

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
      if (err === "network") setModalAlert("음성 인식 서버 연결에 실패했습니다. 네트워크를 확인해주세요.");
      else if (err === "not-allowed" || err === "service-not-allowed")
        setModalAlert("마이크 권한이 필요합니다. 브라우저에서 마이크를 허용해주세요.");
      else if (err === "audio-capture") setModalAlert("마이크 장치를 찾을 수 없습니다.");
    };

    recognition.onend = () => setIsRecording(false);

    recognitionRef.current = recognition;
    return () => {
      try {
        recognition.stop();
      } catch {}
      recognitionRef.current = null;
    };
  }, []);

  // recording timer
  useEffect(() => {
    if (isRecording) {
      const id = window.setInterval(() => setRecordingTime((prev) => prev + 1), 1000);
      recordingIntervalRef.current = id;
    } else {
      if (recordingIntervalRef.current) window.clearInterval(recordingIntervalRef.current);
      recordingIntervalRef.current = null;
    }
    return () => {
      if (recordingIntervalRef.current) window.clearInterval(recordingIntervalRef.current);
      recordingIntervalRef.current = null;
    };
  }, [isRecording]);

  // unload cleanup
  useEffect(() => {
    return () => {
      if (finishedRef.current) return;
      if (!sessionId) return;
      if (!userId) return;
      try {
        (forceFinish as any)(userId);
      } catch {
        // ignore
      } finally {
        clearSession();
      }
    };
  }, [forceFinish, clearSession, sessionId, userId]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const handleStartRecording = () => {
    const rec = recognitionRef.current;
    if (!rec) return setModalAlert("음성인식(STT)을 사용할 수 없습니다. (Chrome 브라우저 권장)");

    finalTranscriptRef.current = "";
    setMemoText("");
    setIsRecording(true);
    setRecordingTime(0);

    try {
      rec.start();
    } catch {
      setIsRecording(false);
      setModalAlert("음성인식(STT) 시작에 실패했습니다. 이미 실행 중일 수 있습니다.");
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
    if (!changeReason) return setModalAlert("변경 사유를 선택해주세요.");
    if (!userId) return setModalAlert("현재 사용자 정보가 없습니다. (로그인/태깅 필요)");
    if (!isTagged) return setModalAlert("RFID 태깅 후 진행하세요.");

    auditStartRequestedRef.current = true;
    setScreenState("audit");
  };

  // audit enter → start session once
  useEffect(() => {
    if (screenState !== "audit") return;
    if (!auditStartRequestedRef.current) return;
    if (auditSessionStartedRef.current) return;
    if (!userId) return;
    if (!isTagged) return;

    auditSessionStartedRef.current = true;

    if (sessionId) {
      try { (forceFinish as any)(userId); } catch {}
      clearSession();
    }

    startSession(userId, "MANAGE").catch((e) => {
      console.error(e);
      auditSessionStartedRef.current = false;
      auditStartRequestedRef.current = false;
      setModalAlert("세션 시작에 실패했습니다.");
      setScreenState("setup");
    });
  }, [screenState, userId, isTagged, sessionId, startSession, forceFinish, clearSession]);

  // remaining adjust helpers
  const adjustRemainingQuick = useCallback((barcodeId: string, delta: number) => {
    setAuditItems((prev) =>
      prev.map((it) => {
        if (it.barcode_id !== barcodeId) return it;
        const nextVal = clampPercent((it.remaining_value ?? 0) + delta);
        return { ...it, remaining_value: nextVal };
      })
    );
  }, []);

  const setRemainingPreset = useCallback((barcodeId: string, value: number) => {
    setAuditItems((prev) =>
      prev.map((it) => {
        if (it.barcode_id !== barcodeId) return it;
        return { ...it, remaining_value: clampPercent(value) };
      })
    );
  }, []);

  const upsertAuditItem = useCallback((res: HandoverScanValidateOut) => {
    const nextTotal = Number(res.total_count ?? 0);
    if (nextTotal >= 0) setAuditTotalCount(nextTotal);

    setAuditItems((prev) => {
      const idx = prev.findIndex((x) => x.barcode_id === res.barcode_id);
      const keepRemaining = idx >= 0 ? prev[idx].remaining_value : Math.round(Number(res.remaining_value ?? 100));

      const next: AuditItem = {
        barcode_id: res.barcode_id,
        status: res.status,

        instance_id: res.instance_id ?? null,

        item_id: res.item_id ?? null,
        item_name: res.item_name ?? null,
        unit: res.unit ?? null,

        expires_at: (res.expires_at as any) ?? null,
        parsed_expires_at: (res.parsed_expires_at as any) ?? null,

        is_opened: res.is_opened ?? null,
        opened_at: (res.opened_at as any) ?? null,

        remaining_value: clampPercent(keepRemaining ?? 100),
        note: (res.note as any) ?? null,

        is_controlled: Boolean(res.is_controlled),
        method: (res.method as any) ?? null,

        is_expired: Boolean(res.is_expired),
        is_expiring: Boolean(res.is_expiring),
        is_disposal_pending: Boolean(res.is_disposal_pending),

        gtin: (res.gtin as any) ?? null,
        lot: (res.lot as any) ?? null,
        serial: (res.serial as any) ?? null,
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
      const lastTs = recentScanRef.current.get(cleaned) ?? 0;
      if (now - lastTs < 800) return;
      recentScanRef.current.set(cleaned, now);

      if (inflightRef.current.has(cleaned)) return;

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

        if (res.status === "DUPLICATE") {
          pushAlert(res.message ?? "중복 스캔");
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
    barcodeHandlerRef.current = (code: string) => void handleAuditBarcodeStable(code);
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

      if (raw.trim().startsWith("{")) {
        try {
          const message = JSON.parse(raw) as { type?: string; data?: any };
          if (message.type === "SCAN_RESULT") {
            const codes = message.data;
            if (Array.isArray(codes)) {
              for (const code of codes) if (typeof code === "string") barcodeHandlerRef.current(code);
            } else if (typeof codes === "string") {
              barcodeHandlerRef.current(codes);
            }
          }
          return;
        } catch {
          return;
        }
      }

      const barcode = parseBarcodePayload(raw);
      if (barcode) barcodeHandlerRef.current(barcode);
    };

    ws.onerror = () => pushAlert("스캐너 WS 오류가 발생했습니다.");
    ws.onclose = () => {};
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

  const buildRemainingUpdates = useCallback((items: AuditItem[]) => {
    return items
      .filter((x) => x.status === "OK" && (x.instance_id ?? 0) > 0 && !x.is_expired)
      .map((x) => ({
        barcode_id: x.barcode_id,
        remaining_percent: clampPercent(Number(x.remaining_value ?? 0)),
      }));
  }, []);

  // audit → reconcile
  const handleAuditToReconcile = async () => {
    if (!responsibleUser) return setModalAlert("현재 담당자 정보가 없습니다. 담당자 지정 후 진행하세요.");
    if (!userId) return setModalAlert("현재 사용자 정보가 없습니다. (로그인/태깅 필요)");
    if (!isTagged) return setModalAlert("RFID 태깅 후 진행하세요.");
    if (!sessionId) return setModalAlert("세션이 시작되지 않았습니다. 다시 시도해주세요.");
    if (auditItems.length === 0) return setModalAlert("최소 1개 이상 스캔해야 합니다.");

    const remainingUpdates = buildRemainingUpdates(auditItems);

    useHandoverStore.getState().setAuditResult({
      scannedBarcodeIds: auditItems.map((x) => x.barcode_id),
      remainingUpdates,
    });

    setReconcileLoading(true);
    try {
      const out = await reconcileHandoverAudit({
        session_id: sessionId,
        actor_user_id: userId,
        scanned_barcode_ids: auditItems.map((x) => x.barcode_id),
      });
      setReconcile(out);

      const adjustInboundDraft =
        (out.not_found ?? [])
          .filter((x) => (x.item_id ?? 0) > 0)
          .map((x) => ({
            barcode_id: x.barcode_id,
            item_id: x.item_id!,
            expires_at: (x.parsed_expires_at as any) ?? null,
            remaining_percent: 100,
            note: null as string | null,
            enabled: true,
          })) ?? [];

      const adjustOutboundDraft =
        (out.missing ?? []).map((x) => ({
          instance_id: x.instance_id,
          quantity: 1,
          note: null as string | null,
          enabled: true,
        })) ?? [];

      useHandoverStore.getState().setReconcileResult({
        adjustInbound: adjustInboundDraft,
        adjustOutbound: adjustOutboundDraft,
        adjustDisposal: [],
      });

      setScreenState("reconcile");
    } catch (e: any) {
      console.error(e);
      setModalAlert("재고 조정 목록(reconcile) 조회에 실패했습니다.");
    } finally {
      setReconcileLoading(false);
    }
  };

  const handleReconcileComplete = () => {
    if (!responsibleUser) return setModalAlert("현재 담당자 정보가 없습니다.");
    if (!sessionId) return setModalAlert("세션이 없습니다.");

    const storeNow = useHandoverStore.getState();

    // ✅ 여기서 adjustInboundNow / adjustOutboundNow 를 "store에서" 꺼내므로 미정의 에러가 절대 안남
    const adjustInboundNow = storeNow.adjustInbound ?? [];
    const adjustOutboundNow = storeNow.adjustOutbound ?? [];

    const scanned = storeNow.scannedBarcodeIds ?? auditItems.map((x) => x.barcode_id);
    const remainingUpdatesNow = buildRemainingUpdates(auditItems);

    storeNow.setAuditResult({
      scannedBarcodeIds: scanned,
      remainingUpdates: remainingUpdatesNow,
    });

    // ✅ 폐기 후보: (1) 스캔 OK 중 만료 + (2) reconcile missing 중 만료
    const missingExpiredFromReconcile: DisposalCandidate[] = ((reconcile as any)?.missing ?? [])
      .map((m: any) => {
        const expIso = (m.expires_at as any) ?? null;
        return {
          instance_id: m.instance_id,
          item_name: m.item_name ?? `instance ${m.instance_id}`,
          barcode_id: m.barcode_id ?? "-",
          expires_at: expIso,
          is_controlled: Boolean(m.is_controlled),
          is_expired: isExpired(expIso),
        };
      })
      .filter((x: any) => x.is_expired)
      .map((x: any) => ({
        instance_id: x.instance_id,
        item_name: x.item_name,
        barcode_id: x.barcode_id,
        expires_at: x.expires_at,
        is_controlled: Boolean(x.is_controlled),
      }));

    const disposalCandidatesForCommit = dedupeByInstanceId([
      ...expiredDisposalCandidates,
      ...missingExpiredFromReconcile,
    ]);

    const adjustDisposalNow = disposalCandidatesForCommit.map((d) => ({
      instance_id: d.instance_id,
      note: "유효기간 경과",
      enabled: true,
    }));

    storeNow.setReconcileResult({
      adjustInbound: adjustInboundNow,
      adjustOutbound: adjustOutboundNow,
      adjustDisposal: adjustDisposalNow,
    });

    start({
      fromUser: { id: responsibleUser.user_id, name: responsibleUser.user_name, role: responsibleUser.role },
      reason: changeReason,
      memoText,

      totalCount: (reconcile as any)?.system_total_count ?? auditTotalCount ?? scanned.length,
      controlledCount: auditItems.filter((x) => x.is_controlled).length,

      scannedBarcodeIds: scanned,
      remainingUpdates: remainingUpdatesNow,
      adjustInbound: adjustInboundNow,
      adjustOutbound: adjustOutboundNow,
      adjustDisposal: adjustDisposalNow,
    });

    setScreenState("handover-tag");
  };

  const handleHandoverTag = () => openTaggingOverlay();
  const handleTakeoverTag = () => openTaggingOverlay();

  const goPrevStep = () => {
    if (screenState === "audit") {
      cleanupSocket();
      if (sessionId && userId) {
        try {
          (forceFinish as any)(userId);
        } catch {}
        clearSession();
      }
      auditSessionStartedRef.current = false;
      auditStartRequestedRef.current = false;
      setAuditItems([]);
      setAuditTotalCount(0);
      setAlerts([]);
      setReconcile(null);
      setScreenState("setup");
      return;
    }

    if (screenState === "reconcile") {
      setScreenState("audit");
      return;
    }

    if (screenState === "handover-tag") {
      setIsTagging(false);
      consumeMarkRef.current = null;

      setScreenState("reconcile");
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
  
  // ... (rest of component, renderAuditCard, etc)

  // Add the AlertDialog at the end
  return (
    <>
      {/* ... The entire component's JSX based on screenState ... */}
      <AlertDialog open={!!modalAlert} onOpenChange={() => setModalAlert(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>알림</AlertDialogTitle>
            <AlertDialogDescription>{modalAlert}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={() => setModalAlert(null)}>확인</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

// ===== helpers =====
// ...
