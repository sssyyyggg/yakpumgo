// src/components/features/handover/HandoverChangeScreen.tsx
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery } from "@tanstack/react-query";

import { useAuth, type User } from "@/providers/AuthProvider";
import { getCurrentResponsible } from "@/api/user";
import { useHandoverStore } from "@/store/handoverStore";
import { useSessionStore } from "@/store/sessionStore";
import { Users,CreditCard, Mic, MicOff, CheckCircle, AlertTriangle, Package, Trash2, Shield, ArrowLeft, QrCode, XCircle, Calendar, Plus, Minus, CircleHelp, Wrench, ListChecks,} from "lucide-react";
import { motion } from "motion/react";
import { validateHandoverScan, reconcileHandoverAudit, type HandoverScanValidateOut, type HandoverReconcileOut,} from "@/api/handover";
import beepSound from "@/assets/sound/short-beep.mp3";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,} from "@/components/common/ui/alert-dialog";
import { VideoStreamPreview } from "@/components/common/ui/VideoStreamPreview";

const WS_ENV_URL =
  (import.meta.env.VITE_JETSON_WS_URL as string | undefined) ||
  (import.meta.env.VITE_BARCODE_WS_URL as string | undefined) ||
  "";

type ScreenState = "setup" | "audit" | "reconcile" | "summary" | "handover-tag" | "complete";

type AuditItem = {
  barcode_id: string;
  status: "OK" | "NOT_FOUND" | "UNKNOWN" | "DUPLICATE" | "LOADING";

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

type InboundCard = {
  barcode_id: string;
  item_id: number;
  item_name: string;
  expires_at: string | null;
};

type OutboundCard = {
  instance_id: number;
  barcode_id: string;
  item_name: string;
  expires_at: string | null;
  unit: string | null;
  is_controlled: boolean;
  is_expired: boolean;
  is_expiring: boolean;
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
          : "bg-white text-gray-700 border-gray-300 "
      }`}
    >
      {label}
    </button>
  );
}

function ActionToggle({
  enabled,
  onToggle,
  enabledText = "처리",
  disabledText = "제외",
}: {
  enabled: boolean;
  onToggle: () => void;
  enabledText?: string;
  disabledText?: string;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`w-full h-10 rounded-md border text-sm font-extrabold transition ${
        enabled
          ? "bg-emerald-600 text-white border-emerald-600"
          : "bg-white text-gray-700 border-gray-200 "
      }`}
    >
      {enabled ? enabledText : disabledText}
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

  const borderTone = isExpired ? "mac-border-red mac-tint-red" : "border-gray-200 bg-white";
  const expireTone = isExpired ? "mac-text-red" : "text-gray-900";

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
            <div className="text-xl font-extrabold mac-text-blue">{remain}%</div>
          </div>
        </div>

        <div className="flex-1" />

        <div className="mt-2">
          <div className="flex flex-wrap gap-1">
            {isControlled ? (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 mac-solid-red text-white text-xs font-bold rounded">
                <Shield className="w-2.5 h-2.5" />
                향정
              </span>
            ) : null}

            {isExpired ? (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 mac-solid-red text-white text-xs font-bold rounded">
                <XCircle className="w-2.5 h-2.5" />
                경과
              </span>
            ) : isExpiring ? (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 mac-solid-yellow text-xs font-bold rounded">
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

function RemainingControl({ barcodeId, value, onDelta, onPreset,}: {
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
            className="h-9 w-9 inline-flex items-center justify-center rounded-full border border-gray-200 bg-white text-gray-700  active:scale-[0.98] transition"
            aria-label="minus 5"
          >
            <Minus className="w-4 h-4" />
          </button>

          <div className="min-w-[56px] text-center">
            <div className="text-[11px] text-gray-500 leading-none">현재</div>
            <div className="text-base font-extrabold mac-text-blue leading-tight">{remaining}%</div>
          </div>

          <button
            type="button"
            onClick={() => onDelta(barcodeId, +5)}
            className="h-9 w-9 inline-flex items-center justify-center rounded-full border border-gray-200 bg-white text-gray-700  active:scale-[0.98] transition"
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
                active ? "mac-solid-blue text-white mac-border-blue shadow-sm" : "bg-white text-gray-700 border-gray-200 "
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

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const [sttUploading, setSttUploading] = useState(false);

  // Tagging overlay
  const consumeMarkRef = useRef<number | null>(null);
  const [isTagging, setIsTagging] = useState(false);

  // audit scan list
  const [auditItems, setAuditItems] = useState<AuditItem[]>([]);
  const [auditTotalCount, setAuditTotalCount] = useState<number>(0);

  // reconcile 선택 상태(입고/출고/폐기)
  const [enabledInbound, setEnabledInbound] = useState<Set<string>>(new Set());
  const [enabledOutbound, setEnabledOutbound] = useState<Set<number>>(new Set());
  const [enabledDisposal, setEnabledDisposal] = useState<Set<number>>(new Set());

  const [inboundRemaining, setInboundRemaining] = useState<Record<string, number>>({});
  const [summaryConfirmed, setSummaryConfirmed] = useState(false);

  const adjustInboundRemainingQuick = useCallback((barcodeId: string, delta: number) => {
    setInboundRemaining((prev) => {
      const cur = clampPercent(prev[barcodeId] ?? 100);
      const next = clampPercent(cur + delta);
      return { ...prev, [barcodeId]: next };
    });
  }, []);

  const setInboundRemainingPreset = useCallback((barcodeId: string, value: number) => {
    setInboundRemaining((prev) => ({ ...prev, [barcodeId]: clampPercent(value) }));
  }, []);

  const toggleInbound = useCallback((barcodeId: string) => {
    setEnabledInbound((prev) => {
      const next = new Set(prev);
      if (next.has(barcodeId)) next.delete(barcodeId);
      else next.add(barcodeId);
      return next;
    });
  }, []);

  const toggleOutbound = useCallback((instanceId: number) => {
    setEnabledOutbound((prev) => {
      const next = new Set(prev);
      if (next.has(instanceId)) next.delete(instanceId);
      else next.add(instanceId);
      return next;
    });
  }, []);

  const toggleDisposal = useCallback((instanceId: number) => {
    setEnabledDisposal((prev) => {
      const next = new Set(prev);
      if (next.has(instanceId)) next.delete(instanceId);
      else next.add(instanceId);
      return next;
    });
  }, []);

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

  // disposal selection tab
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

  const recentScanRef = useRef<Map<string, number>>(new Map());
  const inflightRef = useRef<Set<string>>(new Set());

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

  const warnDays = 30;

  const inboundCards = useMemo<InboundCard[]>(() => {
    const out = reconcile;
    if (!out) return [];

    return (out.not_found ?? [])
      .filter((x) => (x.item_id ?? 0) > 0)
      .map((x) => ({
        barcode_id: x.barcode_id,
        item_id: Number(x.item_id),
        item_name: x.item_name ?? `item_id ${x.item_id}`,
        expires_at: x.parsed_expires_at ?? null,
      }));
  }, [reconcile]);

  const missingAll = useMemo<OutboundCard[]>(() => {
    const out = reconcile;
    if (!out) return [];

    return (out.missing ?? []).map((m) => {
      const expIso = m.expires_at ?? null;
      const expired = isExpired(expIso);

      return {
        instance_id: Number(m.instance_id),
        barcode_id: m.barcode_id ?? "-",
        item_name: m.item_name ?? `instance ${m.instance_id}`,
        expires_at: expIso,
        unit: (m.unit ?? null) as string | null,
        is_controlled: Boolean(m.is_controlled),
        is_expired: expired,
        is_expiring: isExpiring(expIso, warnDays),
      };
    });
  }, [reconcile]);

  const outboundCards = useMemo<OutboundCard[]>(() => {
    return missingAll.filter((x) => !x.is_expired);
  }, [missingAll]);


  const missingExpiredDisposalCandidates: DisposalCandidate[] = useMemo(() => {
    return missingAll
      .filter((x) => x.is_expired)
      .map((x) => ({
        instance_id: x.instance_id,
        item_name: x.item_name,
        barcode_id: x.barcode_id,
        expires_at: x.expires_at ?? null,
        is_controlled: Boolean(x.is_controlled),
      }));
  }, [missingAll]);

  const disposalCandidates = useMemo(() => {
    return dedupeByInstanceId([...expiredDisposalCandidates, ...missingExpiredDisposalCandidates]);
  }, [expiredDisposalCandidates, missingExpiredDisposalCandidates]);

  const disposalInitDoneRef = useRef(false);
  
  useEffect(() => {
    if (screenState !== "reconcile") return;
    if (disposalInitDoneRef.current) return;

    disposalInitDoneRef.current = true;
    setEnabledDisposal(new Set(disposalCandidates.map((d) => d.instance_id)));
  }, [screenState, disposalCandidates]);

  useEffect(() => {
    if (screenState === "summary") {
      setSummaryConfirmed(false);
    }
  }, [screenState]);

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

  const STT_MEMO_URL =
    (import.meta.env.VITE_BACKEND_BASE
      ? `${import.meta.env.VITE_BACKEND_BASE}/stt/memo`
      : "/stt/memo");

  const handleStartRecording = async () => {
    if (isRecording) return;

    try {
      // 마이크 권한 필요 (HTTPS 또는 localhost 권장)
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      chunksRef.current = [];
      const recorder = new MediaRecorder(stream, { mimeType: "audio/webm" });
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        try {
          setSttUploading(true);

          const blob = new Blob(chunksRef.current, { type: "audio/webm" });
          const file = new File([blob], "memo.webm", { type: "audio/webm" });

          const fd = new FormData();
          fd.append("file", file);
          fd.append("language", "ko");
          if (sessionId) fd.append("session_id", String(sessionId));
          if (userId) fd.append("user_id", String(userId));

          // 업로드 → FastAPI가 whisper-1 호출 → {text} 반환
          const resp = await fetch(STT_MEMO_URL, {
            method: "POST",
            body: fd,
          });

          if (!resp.ok) {
            const t = await resp.text().catch(() => "");
            throw new Error(`STT 업로드 실패: ${resp.status} ${t}`);
          }

          const json = (await resp.json()) as { text?: string };
          const text = typeof json.text === "string" ? json.text : "";

          // 기존 UX 유지: 결과를 textarea에 채움
          setMemoText(text.trim());
        } catch (e: any) {
          console.error(e);
          alert(e?.message ?? "STT 변환에 실패했습니다.");
        } finally {
          setSttUploading(false);

          // 스트림 종료(마이크 반환)
          try {
            mediaStreamRef.current?.getTracks().forEach((t) => t.stop());
          } catch {}
          mediaStreamRef.current = null;
          mediaRecorderRef.current = null;
          chunksRef.current = [];
        }
      };

      setMemoText(""); // 새 녹음 시작 시 초기화(원하면 유지해도 됨)
      setIsRecording(true);
      setRecordingTime(0);

      recorder.start(); // timeslice 미지정: stop 시 한 번에 모임
    } catch (e: any) {
      console.error(e);
      alert(
        e?.name === "NotAllowedError"
          ? "마이크 권한이 필요합니다. 브라우저에서 마이크를 허용해주세요."
          : "녹음 시작에 실패했습니다."
      );
      setIsRecording(false);
    }
  };

  const handleStopRecording = () => {
    if (!isRecording) return;

    setIsRecording(false);

    try {
      const rec = mediaRecorderRef.current;
      if (rec && rec.state !== "inactive") rec.stop();
    } catch {
      // ignore
    }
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
      try {
        (forceFinish as any)(userId);
      } catch {}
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

  const addOptimisticAuditItem = useCallback((barcodeId: string) => {
    setAuditItems((prev) => {
      if (prev.some((x) => x.barcode_id === barcodeId)) return prev;
      const next: AuditItem = {
        barcode_id: barcodeId,
        status: "LOADING",
        instance_id: null,
        item_id: null,
        item_name: "\uC2A4\uCE94\uB428",
        unit: null,
        expires_at: null,
        parsed_expires_at: null,
        is_opened: null,
        opened_at: null,
        remaining_value: 100,
        note: null,
        is_controlled: false,
        method: null,
        is_expired: false,
        is_expiring: false,
        is_disposal_pending: false,
        gtin: null,
        lot: null,
        serial: null,
      };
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
      addOptimisticAuditItem(cleaned);
      try {
        const res = await validateMutation.mutateAsync({
          barcode_id: cleaned,
          scanned_barcode_ids: scannedIdsRef.current,
        });

        if (res.status === "DUPLICATE") {
          pushAlert(res.message ?? "\uC911\uBCF5 \uC2A4\uCE94");
          removeAuditItem(cleaned);
          return;
        }

        if (res.status === "UNKNOWN") {
          setModalAlert("\uC54C \uC218 \uC5C6\uB294 \uBC14\uCF54\uB4DC\uC785\uB2C8\uB2E4.");
          removeAuditItem(cleaned);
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
    [addOptimisticAuditItem, playBeep, pushAlert, removeAuditItem, setModalAlert, upsertAuditItem, validateMutation]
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

      const inboundInit = new Set<string>(
        (out.not_found ?? [])
          .filter((x) => typeof x.barcode_id === "string" && x.barcode_id.length > 0)
          .map((x) => x.barcode_id)
      );

      const outboundInit = new Set<number>(
        (out.missing ?? [])
          .map((x) => Number(x.instance_id))
          .filter((v) => Number.isFinite(v) && v > 0)
      );

      disposalInitDoneRef.current = false;

      setEnabledInbound(inboundInit);
      setEnabledOutbound(outboundInit);
      setEnabledDisposal(new Set());

      setInboundRemaining(() => {
        const next: Record<string, number> = {};
        for (const x of (out.not_found ?? [])) {
          if (typeof x.barcode_id === "string" && x.barcode_id.length > 0) {
            next[x.barcode_id] = 100;
          }
        }
        return next;
      });

      const adjustInboundDraft =
        ((out as any)?.not_found ?? [])
          .filter((x: any) => (x.item_id ?? 0) > 0)
          .map((x: any) => ({
            barcode_id: String(x.barcode_id),
            item_id: Number(x.item_id),
            expires_at: (x.parsed_expires_at as any) ?? null,
            remaining_percent: 100,
            note: null as string | null,
            enabled: true,
          })) ?? [];

      const adjustOutboundDraft =
        ((out as any)?.missing ?? []).map((x: any) => ({
          instance_id: Number(x.instance_id),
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

  // reconcile → summary (선택 반영)
  const handleReconcileComplete = () => {
    if (!responsibleUser) return setModalAlert("현재 담당자 정보가 없습니다.");
    if (!sessionId) return setModalAlert("세션이 없습니다.");

    // 여기서는 start() 하지 말고, summary에서 최종 확인 후 start()
    setScreenState("summary");
  };

  const handleSummaryConfirm = () => {
    if (!responsibleUser) return alert("현재 담당자 정보가 없습니다.");
    if (!sessionId) return alert("세션이 없습니다.");

    const storeNow = useHandoverStore.getState();

    const scanned = storeNow.scannedBarcodeIds ?? auditItems.map((x) => x.barcode_id);
    const remainingUpdatesNow = buildRemainingUpdates(auditItems);

    const adjustInboundNow = inboundCards
      .filter((x) => enabledInbound.has(x.barcode_id))
      .map((x) => ({
        barcode_id: x.barcode_id,
        item_id: x.item_id,
        expires_at: x.expires_at ?? null,
        remaining_percent: clampPercent(inboundRemaining[x.barcode_id] ?? 100),
        note: null as string | null,
        enabled: true,
      }));

    const adjustOutboundNow = outboundCards
      .filter((x) => enabledOutbound.has(x.instance_id))
      .map((x) => ({
        instance_id: x.instance_id,
        quantity: 1,
        note: null as string | null,
        enabled: true,
      }));

    const adjustDisposalNow = disposalCandidates
      .filter((d) => enabledDisposal.has(d.instance_id))
      .map((d) => ({
        instance_id: d.instance_id,
        note: "유효기간 경과",
        enabled: true,
      }));

    storeNow.setAuditResult({
      scannedBarcodeIds: scanned,
      remainingUpdates: remainingUpdatesNow,
    });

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
      controlledCount: auditItems.filter((x) => isPsychotropic(x.method)).length,

      scannedBarcodeIds: scanned,
      remainingUpdates: remainingUpdatesNow,
      adjustInbound: adjustInboundNow,
      adjustOutbound: adjustOutboundNow,
      adjustDisposal: adjustDisposalNow,
    });

    setScreenState("handover-tag");
  };

  const armTagging = useHandoverStore((s) => s.armTagging);
  const disarmTagging = useHandoverStore((s) => s.disarmTagging);

  const handleHandoverTag = () => {
    armTagging();
    openTaggingOverlay();
  };

  const handleTakeoverTag = () => {
    armTagging();
    openTaggingOverlay();
  };

  useEffect(() => {
    if (!isTagging) {
      disarmTagging();
    }
  }, [isTagging, disarmTagging]);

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

    if (screenState === "summary") {
      setScreenState("reconcile");
      return;
    }

    if (screenState === "handover-tag") {
      setIsTagging(false);
      consumeMarkRef.current = null;

      setScreenState("summary");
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

  const renderAuditCard = useCallback(
    (item: AuditItem) => {
      const remaining = clampPercent(Number(item.remaining_value ?? 0));
      const isExpired_ = item.is_expired;
      const isNotFound = item.status === "NOT_FOUND";
      const isUnknown = item.status === "UNKNOWN";
      const isLoading = item.status === "LOADING";

      return (
        <div
          key={item.barcode_id}
          className={`relative border-2 rounded-lg p-3 shadow-md transition-all min-h-[10.5rem] ${
            isExpired_ ? "mac-border-red mac-tint-red" : "border-gray-200 bg-white"
          }`}
        >
          <div className="h-full flex flex-col">
            <div>
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="min-w-0">
                  <h4 className="font-bold text-base leading-tight line-clamp-2">{isLoading ? "\uC870\uD68C \uC911..." : item.item_name ?? ""}</h4>
                  <div className="text-[11px] text-gray-500 mt-0.5 break-all">{item.barcode_id}</div>
                </div>

                <div className="text-right shrink-0">
                  <div className="text-[11px] text-gray-500">잔량</div>
                  <div className="text-xl font-extrabold mac-text-blue">{remaining}%</div>
                </div>
              </div>

              <div className="space-y-1 text-xs">
                <div className="flex items-center gap-1">
                  <Calendar className="w-3 h-3 text-gray-500" />
                  <span className="text-gray-600">유효기한:</span>
                  <span className={`font-semibold ${isExpired_ ? "mac-text-red" : "text-gray-900"}`}>
                    {fmtDateKR(item.expires_at ?? item.parsed_expires_at) ?? "-"}
                  </span>
                </div>

                {item.unit && (
                  <div className="text-gray-600">
                    단위: <span className="font-semibold text-gray-900">{item.unit}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="flex-1" />

            <div className="mt-2 flex flex-wrap gap-1 pr-10">
              {isPsychotropic(item.method) && (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 mac-solid-red text-white text-xs font-bold rounded">
                  <Shield className="w-2.5 h-2.5" />
                  향정
                </span>
              )}

              {isExpired_ && (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 mac-solid-red text-white text-xs font-bold rounded">
                  <XCircle className="w-2.5 h-2.5" />
                  경과
                </span>
              )}

              {isLoading && (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-gray-200 text-gray-700 text-xs font-bold rounded">
                  <CircleHelp className="w-2.5 h-2.5" />
                  검증 중...
                </span>
              )}

              {isNotFound && (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 mac-solid-yellow text-xs font-bold rounded">
                  <CircleHelp className="w-2.5 h-2.5" />
                  미등록(입고후보)
                </span>
              )}

              {isUnknown && (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-gray-800 text-white text-xs font-bold rounded">
                  <CircleHelp className="w-2.5 h-2.5" />
                  알수없음
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => removeAuditItem(item.barcode_id)}
              className="absolute right-2 bottom-2 h-9 w-9 inline-flex items-center justify-center rounded-full border border-gray-200 bg-white text-gray-600   active:scale-[0.98] transition"
              aria-label="remove scanned item"
              title="삭제"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      );
    },
    [removeAuditItem]
  );

  // ========= STEP: setup =========
  if (screenState === "setup") {
    return (
      <FullWidth>
        <div className="flex flex-col h-[calc(100vh-180px)]">
          <div className="bg-gray-50 border-2 border-gray-200 rounded-lg p-4 mb-6">
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate(-1)}
                className="p-2 bg-white border-2 border-gray-300 rounded-lg   transition-colors"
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
                    <div className="inline-block px-3 py-2 mac-tint-blue border mac-border-blue rounded-md">
                      <span className="text-sm font-bold text-blue-800">{responsibleUser?.user_name ?? "담당자 없음"}</span>
                    </div>
                  </div>

                  <div className="bg-white border border-gray-200 rounded-lg p-4">
                    <h3 className="font-bold text-base mb-3">변경 사유 *</h3>
                    <div className="grid grid-cols-2 gap-2">
                      {reasons.map((reason) => (
                        <button
                          key={reason}
                          onClick={() => setChangeReason(reason)}
                          className={`px-4 py-3 rounded-md font-semibold text-sm border shadow-sm  transition-all ${
                            changeReason === reason
                              ? "bg-purple-600 text-white border-purple-600"
                              : "bg-white text-gray-700 border-gray-200 "
                          }`}
                        >
                          {reason}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="p-3 mac-tint-yellow border mac-border-yellow rounded-lg">
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 mac-text-yellow flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold text-yellow-800 text-sm mb-1">담당자 변경 절차</p>
                        <ul className="text-xs mac-text-yellow list-disc list-inside space-y-1">
                          <li>음성 메모 입력</li>
                          <li>전수조사 및 재고조정</li>
                          <li>요약 확인</li>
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
                      <h3 className="font-bold text-lg leading-tight">{responsibleUser?.user_name ?? "담당자"} → 신규 담당자</h3>
                    </div>
                    <div className="text-right">
                      <div className="text-[11px] text-gray-600">1/6 단계</div>
                      <div className="text-xs font-semibold">음성 메모 입력</div>
                    </div>
                  </div>

                  <div className="flex items-stretch gap-3 mb-3">
                    <div className="flex-1 h-[52px] border border-dashed border-gray-200 rounded-lg px-4 flex items-center gap-3 min-w-0">
                      {isRecording ? (
                        <motion.div
                          animate={{ scale: [1, 1.06, 1] }}
                          transition={{ duration: 1, repeat: Infinity }}
                          className="shrink-0 p-2 mac-tint-red rounded-full"
                        >
                          <Mic className="w-5 h-5 mac-text-red" />
                        </motion.div>
                      ) : (
                        <div className="shrink-0 p-2 bg-gray-100 rounded-full">
                          <MicOff className="w-5 h-5 text-gray-600" />
                        </div>
                      )}

                      <div className="min-w-0">
                        {isRecording ? (
                          <>
                            <p className="text-sm font-bold mac-text-red leading-none">녹음 중...</p>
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
                        disabled={sttUploading}
                        className="shrink-0 h-[52px] min-w-[120px] inline-flex items-center justify-center gap-2 px-4 mac-solid-red text-white rounded-md font-bold text-sm  leading-none whitespace-nowrap disabled:bg-gray-300"
                      >
                        <Mic className="w-4 h-4" />
                        {sttUploading ? "변환 중..." : "녹음 시작"}
                      </button>
                    ) : (
                      <button
                        onClick={handleStopRecording}
                        className="shrink-0 h-[52px] min-w-[120px] inline-flex items-center justify-center gap-2 px-4 bg-gray-700 text-white rounded-md font-bold text-sm  leading-none whitespace-nowrap"
                      >
                        <MicOff className="w-4 h-4" />
                        {sttUploading ? "변환 중..." : "중지"}
                      </button>
                    )}
                  </div>

                  <textarea
                    value={memoText}
                    onChange={(e) => setMemoText(e.target.value)}
                    placeholder="음성 인식된 텍스트가 여기에 표시됩니다. 직접 입력도 가능합니다."
                    className="w-full flex-1 min-h-0 p-3 border border-gray-200 rounded-md text-sm resize-none"
                  />

                  <div className="mt-3 p-3 mac-tint-blue border mac-border-blue rounded-lg">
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
              className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-purple-600 text-white rounded-lg font-bold text-base  disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              <Users className="w-5 h-5" /> 다음: 전수조사(스캔)
            </button>
          </div>
        </div>
      </FullWidth>
    );
  }

  // ========= STEP: audit =========
  if (screenState === "audit") {
    const totalDb = auditTotalCount || 0;
    const okCount = auditItems.filter((x) => x.status === "OK").length;
    const notFoundCount = auditItems.filter((x) => x.status === "NOT_FOUND").length;
    const unknownCount = auditItems.filter((x) => x.status === "UNKNOWN").length;

    return (
      <FullWidth>
        <div className="flex h-[calc(100vh-180px)] gap-4">
          <div className="w-64 flex-shrink-0 flex flex-col gap-3 overflow-y-auto p-2">
            <button
              onClick={() => {
                if (auditItems.length > 0) setIsBackConfirmModalOpen(true);
                else goPrevStep();
              }}
              className="p-3 bg-white border-2 border-gray-300 rounded-lg hover:bg-gray-100 hover:border-gray-400 transition-colors self-start"
            >
              <ArrowLeft className="w-6 h-6 text-gray-700" />
            </button>
 
            <div className="bg-purple-50 border-2 border border-purple-200 rounded-lg p-3">
              <div className="text-xs text-gray-600 mb-1">담당자 변경 진행 중</div>
              <div className="font-bold text-sm text-gray-900">{responsibleUser?.user_name ?? "담당자"} → 신규 담당자</div>

              <div className="flex items-center gap-3 mt-3">
                <div className="flex-1 text-center">
                  <div className="text-lg font-bold text-blue-600">{okCount}</div>
                  <div className="text-xs text-gray-600">등록</div>
                </div>
                <div className="h-8 w-px bg-gray-300" />
                <div className="flex-1 text-center">
                  <div className="text-lg font-bold text-red-600">{notFoundCount}</div>
                  <div className="text-xs text-gray-600">미등록</div>
                </div>
                <div className="h-8 w-px bg-gray-300" />
                <div className="flex-1 text-center">
                  <div className="text-lg font-bold text-gray-700">{unknownCount}</div>
                  <div className="text-xs text-gray-600">알수없음</div>
                </div>
              </div>
              {totalDb ? (
                <div className="mt-2 text-center text-xs text-gray-600">
                  재고수량 <span className="font-semibold text-gray-700">{totalDb}</span>
                </div>
              ) : null}
            </div>

            <div className="flex justify-center flex-1 min-h-0">
              <div className="w-full">
                <VideoStreamPreview width={240} height={300} />
              </div>
            </div>
          </div>

          <div className="flex-1 flex flex-col gap-4">
          

          <RecentAlerts alerts={alerts} onClear={clearAlerts} />

          <div className="bg-white border border-gray-200 rounded-lg p-4 mb-3">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gray-100 rounded-lg">
                <Package className="w-8 h-8 text-gray-600" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-bold text-base">약품을 스캔하세요</div>
                <div className="text-sm text-gray-600">스캔할 때마다 검증됩니다. (2/6 단계)</div>
              </div>
              <div className="text-xs text-gray-500">{validateMutation.isPending ? "검증 중..." : "대기"}</div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto mb-4">
            {auditItems.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center text-gray-400 py-12">
                <QrCode className="w-16 h-16 mb-4" />
                <p className="text-lg font-semibold">바코드 스캐너로 약품을 스캔하세요.</p>
                <p className="text-sm">스캔된 목록이 여기에 표시됩니다.</p>
              </div>
            ) : (
              <>
                <h3 className="text-lg font-bold mb-3">스캔 리스트 ({auditItems.length}건)</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">{auditItems.map(renderAuditCard)}</div>
              </>
            )}
          </div>

          <div className="bg-white border-t border-gray-200 pt-3">
            <button
              onClick={handleAuditToReconcile}
              disabled={reconcileLoading || auditItems.length === 0}
              className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-purple-600 text-white rounded-lg font-bold text-base  disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              <Wrench className="w-5 h-5" />
              다음: 재고조정 목록
            </button>
          </div>
          </div>
        </div>

        <AlertDialog open={isBackConfirmModalOpen} onOpenChange={setIsBackConfirmModalOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 p-3 mac-tint-red rounded-full">
                  <AlertTriangle className="w-6 h-6 mac-text-red" />
                </div>
                <div className="flex-1">
                  <AlertDialogTitle className="text-xl font-bold">업무를 중단하시겠습니까?</AlertDialogTitle>
                  <AlertDialogDescription className="mt-2 text-base text-gray-600">
                    현재 스캔한 목록이 모두 삭제됩니다. 정말로 뒤로 가시겠습니까?
                  </AlertDialogDescription>
                </div>
              </div>
            </AlertDialogHeader>

            <AlertDialogFooter className="mt-6 sm:justify-end gap-3">
              <AlertDialogCancel className="w-full sm:w-auto px-8 py-3 text-lg">취소</AlertDialogCancel>

              <AlertDialogAction
                onClick={() => {
                  handleResetAndForget();
                  setIsBackConfirmModalOpen(false);
                  goPrevStep();
                }}
                className="w-full sm:w-auto px-8 py-3 text-lg bg-black text-white "
              >
                확인
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </FullWidth>
    );
  }

  // ========= STEP: reconcile =========
  if (screenState === "reconcile") {
    const remainingCards = auditItems.filter((x) => x.status === "OK" && (x.instance_id ?? 0) > 0 && !x.is_expired);

    return (
      <FullWidth>
        <div className="flex flex-col h-[calc(100vh-180px)]">
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 mb-3">
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="text-xs text-gray-600 mb-1">담당자 변경 진행 중</div>
                <h2 className="font-bold text-lg">재고 조정 대상 확인</h2>
              </div>

              <div className="text-right">
                <div className="text-[11px] text-gray-600">3/6 단계</div>
                <div className="text-xs font-semibold">입고 / 잔량 / 출고·폐기</div>
              </div>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg p-3 mb-3">
            <div className="grid grid-cols-3 gap-2">
              <TabButton
                active={reconcileTab === "INBOUND"}
                label={`입고 조정 (${inboundCards.length})`}
                onClick={() => setReconcileTab("INBOUND")}
              />
              <TabButton
                active={reconcileTab === "REMAINING"}
                label={`잔량 조정 (${remainingCards.length})`}
                onClick={() => setReconcileTab("REMAINING")}
              />
              <TabButton
                active={reconcileTab === "OUT_DISPOSAL"}
                label={`출고·폐기 (${outboundCards.length + disposalCandidates.length})`}
                onClick={() => setReconcileTab("OUT_DISPOSAL")}
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {reconcileTab === "INBOUND" && (
              <>
                {inboundCards.length === 0 ? (
                  <>
                    <div className="flex items-center justify-between mb-3">
                      <div className="font-bold text-base">입고 처리 대상</div>
                    </div>
                    <div className="text-sm text-gray-500 py-10 text-center">입고 조정 대상이 없습니다.</div>
                  </>
                ) : (
                  <>
                    <div className="flex items-center justify-between mb-3">
                      <div className="font-bold text-base">입고 처리 대상</div>
                      <div className="text-xs text-gray-500">
                        선택됨 {enabledInbound.size}/{inboundCards.length}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                      {inboundCards.map((x) => {
                        const enabled = enabledInbound.has(x.barcode_id);
                        const v = inboundRemaining[x.barcode_id] ?? 100;

                        return (
                          <ScanStyleCard
                            key={x.barcode_id}
                            title={x.item_name}
                            barcode={x.barcode_id}
                            expiresAt={x.expires_at}
                            unit={null}
                            remainingPercent={v}
                            badgeText="입고"
                            footer={
                              <div className="space-y-2">
                                <ActionToggle
                                  enabled={enabled}
                                  onToggle={() => toggleInbound(x.barcode_id)}
                                  enabledText="입고 처리"
                                  disabledText="입고 제외"
                                />

                                <div className={enabled ? "" : "opacity-50 pointer-events-none"}>
                                  <RemainingControl
                                    barcodeId={x.barcode_id}
                                    value={v}
                                    onDelta={adjustInboundRemainingQuick}
                                    onPreset={setInboundRemainingPreset}
                                  />
                                </div>
                              </div>
                            }
                          />
                        );
                      })}
                    </div>
                  </>
                )}
              </>
            )}

            {reconcileTab === "REMAINING" && (
              <>
                {remainingCards.length === 0 ? (
                  <>
                    <div className="flex items-center justify-between mb-3">
                      <div className="font-bold text-base">잔량 조정 대상</div>
                    </div>
                    <div className="text-sm text-gray-500 py-10 text-center">잔량 조정 대상이 없습니다.</div>
                  </>
                ) : (
                  <>
                    <div className="flex items-center justify-between mb-3">
                      <div className="font-bold text-base">잔량 조정 대상</div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                      {remainingCards.map((it) => (
                        <ScanStyleCard
                          key={it.barcode_id}
                          title={it.item_name ?? "알 수 없는 약품"}
                          barcode={it.barcode_id}
                          expiresAt={it.expires_at ?? it.parsed_expires_at}
                          unit={it.unit}
                          remainingPercent={Number(it.remaining_value ?? 100)}
                          isControlled={Boolean(it.method?.includes("PSYCHOTROPIC"))}
                          isExpired={Boolean(it.is_expired)}
                          isExpiring={Boolean(it.is_expiring)}
                          badgeText="잔량"
                          footer={
                            <RemainingControl
                              barcodeId={it.barcode_id}
                              value={Number(it.remaining_value ?? 100)}
                              onDelta={adjustRemainingQuick}
                              onPreset={setRemainingPreset}
                            />
                          }
                        />
                      ))}
                    </div>
                  </>
                )}
              </>
            )}

            {reconcileTab === "OUT_DISPOSAL" && (
              <div className="space-y-3">
                {outboundCards.length === 0 ? (
                  <>
                    <div className="flex items-center justify-between mb-3">
                      <div className="font-bold text-base">출고 조정 대상</div>
                    </div>
                    <div className="text-sm text-gray-500 py-10 text-center">출고 조정 대상이 없습니다.</div>
                  </>
                ) : (
                  <>
                    <div className="flex items-center justify-between mb-3">
                      <div className="font-bold text-base">출고 조정 대상</div>
                      <div className="text-xs text-gray-500">
                        선택됨 {enabledOutbound.size}/{outboundCards.length}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                      {outboundCards.map((x) => {
                        const enabled = enabledOutbound.has(x.instance_id);
                        return (
                          <ScanStyleCard
                            key={x.instance_id}
                            title={x.item_name}
                            barcode={x.barcode_id ?? "-"}
                            expiresAt={x.expires_at}
                            unit={x.unit}
                            remainingPercent={100}
                            isControlled={isPsychotropic(x.method)}
                            isExpired={x.is_expired}
                            isExpiring={x.is_expiring}
                            badgeText="출고"
                            footer={
                              <ActionToggle
                                enabled={enabled}
                                onToggle={() => toggleOutbound(x.instance_id)}
                                enabledText="출고 처리"
                                disabledText="출고 제외"
                              />
                            }
                          />
                        );
                      })}
                    </div>
                  </>
                )}

                {disposalCandidates.length === 0 ? (
                  <>
                    <div className="flex items-center justify-between mb-3">
                      <div className="font-bold text-base">폐기 처리 대상</div>
                    </div>
                    <div className="text-sm text-gray-500 py-10 text-center">폐기 대상이 없습니다.</div>
                  </>
                ) : (
                  <>
                    <div className="flex items-center justify-between mb-3">
                      <div className="font-bold text-base">폐기 처리 대상</div>
                      <div className="text-xs text-gray-500">
                        선택됨 {enabledDisposal.size}/{disposalCandidates.length}
                      </div>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                      {disposalCandidates.map((d) => {
                        const enabled = enabledDisposal.has(d.instance_id);
                        return (
                          <ScanStyleCard
                            key={d.instance_id}
                            title={d.item_name}
                            barcode={d.barcode_id}
                            expiresAt={d.expires_at}
                            unit={null}
                            remainingPercent={100}
                            isControlled={isPsychotropic(d.method)}
                            isExpired={true}
                            badgeText="폐기"
                            footer={
                              <ActionToggle
                                enabled={enabled}
                                onToggle={() => toggleDisposal(d.instance_id)}
                                enabledText="폐기 처리"
                                disabledText="폐기 제외"
                              />
                            }
                          />
                        );
                      })}
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          <div className="mt-3 bg-white border-t border-gray-200 pt-3 grid grid-cols-2 gap-3">
            <button
              onClick={goPrevStep}
              className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-white border border-gray-300 text-gray-700 rounded-lg font-bold text-base "
            >
              <ArrowLeft className="w-5 h-5" />
              이전: 전수조사(스캔)
            </button>

            <button
              onClick={handleReconcileComplete}
              className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-purple-600 text-white rounded-lg font-bold text-base "
            >
              <ListChecks className="w-5 h-5" />
              다음: 요약 확인
            </button>
          </div>
        </div>
      </FullWidth>
    );
  }

  // ========= STEP: summary =========
  if (screenState === "summary") {
    const inboundSelected = inboundCards.filter((x) => enabledInbound.has(x.barcode_id));
    const outboundSelected = outboundCards.filter((x) => enabledOutbound.has(x.instance_id));
    const disposalSelected = disposalCandidates.filter((x) => enabledDisposal.has(x.instance_id));

    return (
      <FullWidth>
        <div className="flex flex-col h-[calc(100vh-180px)]">
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 mb-3">
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="text-xs text-gray-600 mb-1">담당자 변경 진행 중</div>
                <h2 className="font-bold text-lg">요약 확인</h2>
              </div>

              <div className="text-right">
                <div className="text-[11px] text-gray-600">4/6 단계</div>
                <div className="text-xs font-semibold">선택 내용 최종 확인</div>
              </div>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg px-4 py-2 mb-3">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1 text-emerald-700 font-bold">
                  입고 {inboundSelected.length}
                  <span className="text-gray-400 font-normal">
                    / {inboundCards.length}
                  </span>
                </span>

                <span className="flex items-center gap-1 mac-text-blue font-bold">
                  출고 {outboundSelected.length}
                  <span className="text-gray-400 font-normal">
                    / {outboundCards.length}
                  </span>
                </span>

                <span className="flex items-center gap-1 mac-text-red font-bold">
                  폐기 {disposalSelected.length}
                  <span className="text-gray-400 font-normal">
                    / {disposalCandidates.length}
                  </span>
                </span>
              </div>

              <span className="text-xs text-gray-500">
                처리 / 전체
              </span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto space-y-4">
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <div className="font-bold mb-2">입고 처리 목록</div>
              {inboundSelected.length === 0 ? (
                <div className="text-sm text-gray-500">선택된 입고가 없습니다.</div>
              ) : (
                <ul className="text-sm text-gray-700 space-y-1">
                  {inboundSelected.slice(0, 20).map((x) => (
                    <li key={x.barcode_id} className="flex justify-between gap-3">
                      <span className="font-semibold truncate">{x.item_name}</span>
                      <span className="text-[11px] text-gray-500 shrink-0">{fmtDateKR(x.expires_at) ?? "-"}</span>
                    </li>
                  ))}
                  {inboundSelected.length > 20 && <li className="text-xs text-gray-400">…외 {inboundSelected.length - 20}건</li>}
                </ul>
              )}
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <div className="font-bold mb-2">출고 처리 목록</div>
              {outboundSelected.length === 0 ? (
                <div className="text-sm text-gray-500">선택된 출고가 없습니다.</div>
              ) : (
                <ul className="text-sm text-gray-700 space-y-1">
                  {outboundSelected.slice(0, 20).map((x) => (
                    <li key={x.instance_id} className="flex justify-between gap-3">
                      <span className="font-semibold truncate">{x.item_name}</span>
                      <span className="text-[11px] text-gray-500 shrink-0">{fmtDateKR(x.expires_at) ?? "-"}</span>
                    </li>
                  ))}
                  {outboundSelected.length > 20 && <li className="text-xs text-gray-400">…외 {outboundSelected.length - 20}건</li>}
                </ul>
              )}
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <div className="font-bold mb-2">폐기 처리 목록</div>
              {disposalSelected.length === 0 ? (
                <div className="text-sm text-gray-500">선택된 폐기가 없습니다.</div>
              ) : (
                <ul className="text-sm text-gray-700 space-y-1">
                  {disposalSelected.slice(0, 20).map((x) => (
                    <li key={x.instance_id} className="flex justify-between gap-3">
                      <span className="font-semibold truncate">{x.item_name}</span>
                      <span className="text-[11px] text-gray-500 shrink-0">{fmtDateKR(x.expires_at) ?? "-"}</span>
                    </li>
                  ))}
                  {disposalSelected.length > 20 && <li className="text-xs text-gray-400">…외 {disposalSelected.length - 20}건</li>}
                </ul>
              )}
            </div>
          </div>

          <div className="mt-3 mac-tint-blue border mac-border-blue rounded-lg p-3 flex items-start gap-3">
            <input
              type="checkbox"
              checked={summaryConfirmed}
              onChange={(e) => setSummaryConfirmed(e.target.checked)}
              className="mt-0.5 h-5 w-5 rounded border-gray-400 mac-text-blue focus:ring-blue-500"
            />

            <div>
              <div className="font-bold text-blue-900 text-sm">
                요약 로그 확인 완료
              </div>
              <div className="text-xs mac-text-blue">
                원인, 조치, 점검 항목을 모두 확인했습니다.
              </div>
            </div>
          </div>

          <div className="mt-3 bg-white border-t border-gray-200 pt-3 grid grid-cols-2 gap-3">
            <button
              onClick={goPrevStep}
              className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-white border border-gray-300 text-gray-700 rounded-lg font-bold text-base "
            >
              <ArrowLeft className="w-5 h-5" />
              이전: 재고조정
            </button>

            <button
              onClick={handleSummaryConfirm}
              disabled={!summaryConfirmed}
              className={`w-full flex items-center justify-center gap-2 px-6 py-4 rounded-lg font-bold text-base
                ${summaryConfirmed
                  ? "bg-purple-600 text-white "
                  : "bg-gray-300 text-gray-500 cursor-not-allowed"
                }`}
            >
              다음: 카드 태깅
            </button>
          </div>
        </div>
      </FullWidth>
    );
  }

  // ========= STEP: handover-tag =========
  if (screenState === "handover-tag") {
    return (
      <div className="w-full -mx-6">
        <div className="px-6">
          <div className="flex flex-col h-[calc(100vh-180px)]">
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 mb-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs text-gray-600 mb-1">담당자 변경 진행 중</div>
                  <h2 className="font-bold text-lg">{fromUser?.name ?? responsibleUser?.user_name ?? "담당자"} → 신규 담당자</h2>
                </div>
                <div className="text-right">
                  <div className="text-[11px] text-gray-600">5/6 단계</div>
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
                  {lastError && <p className="mt-3 text-sm font-semibold mac-text-red">{lastError}</p>}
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
                        인수인계 확정을 위해 인계자(담당자: {fromUser?.name ?? responsibleUser?.user_name ?? "담당자"})의 RFID 카드를 태깅합니다
                      </p>
                    </div>

                    <div className="mb-4">
                      {isHandoverTagged ? (
                        <div className="p-3 mac-tint-green border mac-border-green rounded-lg">
                          <div className="flex items-center gap-2 text-sm font-semibold mac-text-green">
                            <CheckCircle className="w-5 h-5" />
                            인계자 태깅 완료
                          </div>
                        </div>
                      ) : (
                        <div className="p-3 mac-tint-yellow border mac-border-yellow rounded-lg">
                          <div className="flex items-center gap-2 text-sm font-semibold text-yellow-800">
                            <AlertTriangle className="w-5 h-5" />
                            인계자 태깅 대기
                          </div>
                        </div>
                      )}
                    </div>

                    {lastError && (
                      <div className="mb-4 p-3 mac-tint-red border mac-border-red rounded-lg text-sm mac-text-red font-semibold">
                        {lastError}
                      </div>
                    )}

                    <div className="p-3 mac-tint-blue border mac-border-blue rounded-lg mb-5">
                      <h4 className="font-bold text-blue-800 text-sm mb-2">완료된 절차</h4>
                      <div className="space-y-2 text-xs mac-text-blue">
                        <div className="flex items-center gap-2">
                          <CheckCircle className="w-4 h-4 mac-text-green" />
                          <span>메모 입력 완료</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle className="w-4 h-4 mac-text-green" />
                          <span>전수조사 완료 ({auditItems.length}개 약품 스캔)</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle className="w-4 h-4 mac-text-green" />
                          <span>세션 시작: {sessionId ? "OK" : "대기"}</span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={handleHandoverTag}
                      disabled={isTagging || isHandoverTagged}
                      className="mt-auto w-full flex items-center justify-center gap-2 px-6 py-4 bg-purple-600 text-white rounded-lg font-bold text-base  disabled:bg-gray-300"
                    >
                      <CreditCard className="w-6 h-6" />
                      {isHandoverTagged ? "인계자 태깅 완료" : "인계자 카드 태깅"}
                    </button>
                  </div>
                </div>

                <div className="h-full overflow-y-auto pl-1">
                  <div className={`bg-white border border-gray-200 rounded-lg p-6 h-full flex flex-col ${canTakeover ? "" : "opacity-60"}`}>
                    <div className="text-center mb-5">
                      <div className="inline-block p-3 mac-tint-blue rounded-lg mb-3">
                        <Users className="w-12 h-12 mac-text-blue" />
                      </div>
                      <h3 className="text-xl font-bold mb-1">인수자 카드를 태깅하세요</h3>
                      <p className="text-gray-600 text-sm">인수인계 확정 및 신규 담당자 매핑을 위해 인수자의 RFID 카드를 태깅합니다</p>
                    </div>

                    <div className="mb-4">
                      {canTakeover ? (
                        <div className="p-3 mac-tint-blue border mac-border-blue rounded-lg">
                          <div className="flex items-center gap-2 text-sm font-semibold text-blue-800">
                            <CheckCircle className="w-5 h-5 mac-text-blue" />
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
                          <span className="font-semibold ml-1 mac-text-blue">카드 태깅 시 매핑</span>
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
                      className="mt-auto w-full flex items-center justify-center gap-2 px-6 py-4 mac-solid-blue text-white rounded-lg font-bold text-base  disabled:bg-gray-300 disabled:cursor-not-allowed"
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
                className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-white border border-gray-300 text-gray-700 rounded-lg font-bold text-base  disabled:opacity-60"
              >
                <ArrowLeft className="w-5 h-5" />
                이전: 요약 확인
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ========= STEP: complete =========
  return (
    <div className="w-full -mx-6">
      <div className="px-6">
        <div className="flex flex-col h-[calc(100vh-180px)]">
          <div className="mac-tint-green border mac-border-green rounded-lg p-5 mb-4">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-9 h-9 mac-text-green" />
              <div>
                <h2 className="font-bold text-xl mb-0.5">담당자 변경 완료</h2>
                <p className="text-gray-600 text-sm">인수인계가 완료되었습니다</p>
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            <div className="bg-white border border-gray-200 rounded-lg p-6 mb-4">
              <div className="text-center mb-5">
                <CheckCircle className="w-14 h-14 mx-auto mb-3 mac-text-green" />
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
                    <span className="font-semibold ml-1 mac-text-red">{auditItems.filter((x) => isPsychotropic(x.method)).length}개</span>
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
                className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-white border border-gray-300 text-gray-700 rounded-lg font-bold text-base "
              >
                <ArrowLeft className="w-5 h-5" />
                이전
              </button>

              <button
                onClick={handleFinish}
                className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-purple-600 text-white rounded-lg font-bold text-base "
              >
                완료 - 홈으로
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ===== helpers =====
function isPsychotropic(method?: string | null) {
  return Boolean(method && method.includes("PSYCHOTROPIC"));
}

function fmtDateKR(iso?: string | null) {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString("ko-KR");
}

function isExpired(iso?: string | null) {
  if (!iso) return false;
  const t = new Date(iso).getTime();
  return !Number.isNaN(t) && t < Date.now();
}

function isExpiring(iso: string | null | undefined, warnDays: number) {
  if (!iso) return false;
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return false;
  const now = Date.now();
  const cutoff = now + warnDays * 24 * 60 * 60 * 1000;
  return t >= now && t < cutoff;
}

function clampPercent(v: number) {
  const n = Math.round(Number(v ?? 0));
  return Math.max(0, Math.min(100, n));
}

function dedupeByInstanceId(xs: DisposalCandidate[]): DisposalCandidate[] {
  const seen = new Set<number>();
  const out: DisposalCandidate[] = [];
  for (const x of xs) {
    if (seen.has(x.instance_id)) continue;
    seen.add(x.instance_id);
    out.push(x);
  }
  return out;
}

function RecentAlerts({ alerts, onClear }: { alerts: string[]; onClear: () => void }) {
  const [open, setOpen] = useState(false);
  if (alerts.length === 0) return null;

  return (
    <div className="mac-tint-yellow border mac-border-yellow rounded-lg p-3 mb-3">
      <div className="flex items-center justify-between gap-3">
        <button className="flex items-center gap-2 text-sm font-semibold text-yellow-900" onClick={() => setOpen((v) => !v)}>
          <AlertTriangle className="w-4 h-4 mac-text-yellow" />
          최근 알림 {alerts.length}건
        </button>
        <button onClick={onClear} className="text-xs font-semibold text-yellow-800 ">
          모두 지우기
        </button>
      </div>

      {open && (
        <ul className="mt-2 space-y-1 text-xs text-yellow-800">
          {alerts.slice(0, 8).map((a, i) => (
            <li key={i} className="break-all">
              • {a}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
