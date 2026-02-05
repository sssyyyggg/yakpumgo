import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, Thermometer, Clock, CheckCircle } from "lucide-react";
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

import { useAuth } from "@/providers/AuthProvider";
import { useSessionStore } from "@/store/sessionStore";
import {
  fetchTemperatureEventDetail,
  createTemperatureAction,
  type ActionType,
  type ActionStatus,
} from "@/api/temperatureAction";

type AlertLevel = "warning" | "danger";
type ScreenState = "input" | "summary";

const formatDuration = (seconds: number) => {
  if (!Number.isFinite(seconds) || seconds < 0) return "-";
  const mins = Math.floor(seconds / 60);
  const hrs = Math.floor(mins / 60);
  if (hrs > 0) return `${hrs}시간 ${mins % 60}분`;
  return `${mins}분`;
};

const pickActionType = (actionText: string): ActionType => {
  if (!actionText) return "NO_ACTION";
  if (/(문|door|닫음|열림)/i.test(actionText)) return "DOOR";
  if (/(보고|연락|요청|점검|이송|긴급)/i.test(actionText)) return "CALL";
  return "NO_ACTION";
};

const buildActionNote = (args: {
  cause: string;
  action: string;
  checkedItems: string[];
  memo: string;
}) => {
  const lines: string[] = [];
  lines.push(`[원인] ${args.cause}`);
  lines.push(`[조치] ${args.action}`);
  if (args.checkedItems.length) {
    lines.push(`[점검]`);
    args.checkedItems.forEach((it, idx) => lines.push(`- ${idx + 1}. ${it}`));
  }
  if (args.memo?.trim()) lines.push(`[메모] ${args.memo.trim()}`);
  return lines.join("\n");
};

export function TemperatureAlertDetailScreen() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { eventId } = useParams();
  const eid = Number(eventId);

  const { currentUser } = useAuth();
  const userId = currentUser?.id ?? null;

  const sessionId = useSessionStore((s) => s.sessionId);
  const startSession = useSessionStore((s) => s.start);
  const forceFinish = useSessionStore((s) => s.forceFinish);
  const clearSession = useSessionStore((s) => s.clear);

  const finishedRef = useRef(false);

  const [screenState, setScreenState] = useState<ScreenState>("input");
  const [cause, setCause] = useState("");
  const [action, setAction] = useState("");
  const [memo, setMemo] = useState("");
  const [checkedItems, setCheckedItems] = useState<string[]>([]);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isConfirmed, setIsConfirmed] = useState(false);

  // 알림(에러/안내) 다이얼로그
  const [modalAlert, setModalAlert] = useState<string | null>(null);

  // "확정하시겠습니까?" 확인 다이얼로그
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const causes = ["문 열림", "정전", "장비 이상", "외부 온도 영향", "기타"];
  const actions = [
    "문 닫음",
    "장비 점검 요청",
    "격리 진행",
    "모니터링 지속",
    "긴급 이송 진행",
    "담당자 보고",
  ];
  const checklistItems = [
    "냉장고 문이 완전히 닫혔는지 확인",
    "온도 센서가 정상 작동하는지 확인",
    "약품 상태를 육안으로 확인",
    "필요시 약품을 다른 냉장고로 이송",
    "온도 복구 시간 기록",
  ];

  const detailQuery = useQuery({
    queryKey: ["temperature", "eventDetail", eid],
    queryFn: () => fetchTemperatureEventDetail(eid),
    enabled: Number.isFinite(eid) && eid > 0,
  });

  // 태깅 없이도 조치 입력은 "MANAGE" 세션이 필요하다고 가정
  useEffect(() => {
    if (!userId) return;
    void startSession(userId, "MANAGE");
  }, [userId, startSession]);

  // 페이지 이탈/언마운트 안전장치: 완료 안 했으면 세션 강제 종료
  useEffect(() => {
    return () => {
      if (finishedRef.current) return;
      void forceFinish();
      clearSession();
    };
  }, [forceFinish, clearSession]);

  const ui = useMemo(() => {
    const d = detailQuery.data;
    if (!d) return null;

    const ev = d.event;
    const eventType = ev.event_type;
    const startTemp = ev.start.temperature;

    const startAt = new Date(ev.start.recorded_at);
    const endAt = ev.end?.recorded_at ? new Date(ev.end.recorded_at) : null;

    const durationSec = Math.max(
      0,
      Math.floor(((endAt ?? new Date()).getTime() - startAt.getTime()) / 1000)
    );

    const level: AlertLevel =
      (eventType === "TEMP_HIGH" && startTemp > 9) ||
      (eventType === "TEMP_LOW" && startTemp < 1)
        ? "danger"
        : "warning";

    return {
      level,
      currentTemp: startTemp,
      threshold: eventType === "TEMP_HIGH" ? 8 : 2,
      startTime: startAt.toLocaleString("ko-KR"),
      duration: formatDuration(durationSec),
    };
  }, [detailQuery.data]);

  const colors = useMemo(() => {
    const level = ui?.level ?? "warning";
    if (level === "danger") {
      return {
        bg: "bg-red-50",
        border: "border-red-300",
        text: "text-red-800",
        iconBg: "bg-red-600",
      };
    }
    return {
      bg: "bg-yellow-50",
      border: "border-yellow-300",
      text: "text-yellow-800",
      iconBg: "bg-yellow-500",
    };
  }, [ui?.level]);

  const handleCheckItem = (item: string) => {
    setCheckedItems((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  };

  const validate = () => {
    const newErrors: { [key: string]: string } = {};
    if (!cause) newErrors.cause = "원인을 선택해주세요.";
    if (!action) newErrors.action = "조치 내용을 선택해주세요.";
    if (checkedItems.length === 0)
      newErrors.checklist = "최소 1개 이상의 점검 항목을 체크해주세요.";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (!validate()) return;
    setScreenState("summary");
  };

  const handleCancel = async () => {
    await forceFinish();
    clearSession();
    navigate(-1);
  };

  const doCommit = async () => {
    if (!userId) return;
    if (!sessionId) return;
    if (!Number.isFinite(eid) || eid <= 0) return;

    const actionType = pickActionType(action);
    const note = buildActionNote({ cause, action, checkedItems, memo });
    const status: ActionStatus = "CONFIRMED";

    await createTemperatureAction(eid, {
      session_id: sessionId,
      user_id: userId,
      action_type: actionType,
      action_note: note,
      action_at: new Date().toISOString(),
      status,
    });

    finishedRef.current = true;
    clearSession();

    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: ["temperature", "eventDetail", eid],
      }),
      queryClient.invalidateQueries({ queryKey: ["temperature", "events"] }),
      queryClient.invalidateQueries({ queryKey: ["alerts"] }),
      queryClient.invalidateQueries({ queryKey: ["alerts", "unresolved-count"] }),
    ]);

    navigate("/temperature-dashboard", { replace: true });
  };

  if (detailQuery.isLoading) return <div className="p-6">로딩중...</div>;
  if (detailQuery.isError || !ui) {
    return (
      <div className="p-6 text-red-600">
        이벤트 정보를 불러오지 못했습니다.
        <button className="ml-3 underline" onClick={() => navigate(-1)}>
          뒤로
        </button>
      </div>
    );
  }

  if (screenState === "summary") {
    return (
      <>
        <div className="flex flex-col h-[calc(100vh-180px)]">
          <div
            className={`${colors.bg} border-2 ${colors.border} rounded-lg p-6 mb-6`}
          >
            <div className="flex items-center gap-4">
              <div className={`p-3 ${colors.iconBg} rounded-lg`}>
                <Thermometer className="w-8 h-8 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold">조치 요약</h2>
                <p className="text-sm text-gray-600">
                  입력하신 조치 내역을 확인하세요
                </p>
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto space-y-6">
            <div className="bg-white border-2 border-gray-300 rounded-lg p-6">
              <h3 className="font-bold text-lg mb-4">온도 이상 정보</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">현재 온도:</span>
                  <span className={`font-bold ml-2 text-lg ${colors.text}`}>
                    {ui.currentTemp.toFixed(1)}°C
                  </span>
                </div>
                <div>
                  <span className="text-gray-600">임계치:</span>
                  <span className="font-bold ml-2 text-lg">
                    {ui.threshold.toFixed(1)}°C
                  </span>
                </div>
                <div>
                  <span className="text-gray-600">발생 시각:</span>
                  <span className="font-bold ml-2">{ui.startTime}</span>
                </div>
                <div>
                  <span className="text-gray-600">이탈 지속:</span>
                  <span className="font-bold ml-2">{ui.duration}</span>
                </div>
              </div>
            </div>

            <div className="bg-white border-2 border-gray-300 rounded-lg p-6">
              <h3 className="font-bold text-lg mb-3">원인</h3>
              <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4">
                <p className="font-bold text-xl text-blue-800">{cause}</p>
              </div>
            </div>

            <div className="bg-white border-2 border-gray-300 rounded-lg p-6">
              <h3 className="font-bold text-lg mb-3">조치 내용</h3>
              <div className="bg-green-50 border-2 border-green-200 rounded-lg p-4">
                <p className="font-bold text-xl text-green-800">{action}</p>
              </div>
            </div>

            <div className="bg-white border-2 border-gray-300 rounded-lg p-6">
              <h3 className="font-bold text-lg mb-3">점검 완료 항목</h3>
              <div className="space-y-2">
                {checkedItems.map((item) => (
                  <div
                    key={item}
                    className="flex items-start gap-2 p-3 bg-green-50 border-2 border-green-200 rounded-lg"
                  >
                    <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                    <span className="font-semibold">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {memo && (
              <div className="bg-white border-2 border-gray-300 rounded-lg p-6">
                <h3 className="font-bold text-lg mb-3">추가 메모</h3>
                <div className="bg-gray-50 border-2 border-gray-200 rounded-lg p-4">
                  <p className="whitespace-pre-wrap">{memo}</p>
                </div>
              </div>
            )}

            <div className="bg-white border-2 border-gray-300 rounded-lg p-6">
              <label
                className={`flex items-start gap-3 cursor-pointer p-4 border-2 rounded-lg ${
                  !isConfirmed
                    ? "border-blue-300 bg-blue-50"
                    : "border-green-300 bg-green-50"
                }`}
              >
                <input
                  type="checkbox"
                  checked={isConfirmed}
                  onChange={(e) => setIsConfirmed(e.target.checked)}
                  className="w-6 h-6 rounded border-2 border-gray-300 mt-0.5 flex-shrink-0"
                />
                <div>
                  <span className="font-bold text-lg block mb-1">
                    요약 로그 확인 완료
                  </span>
                  <span className="text-sm text-gray-600">
                    원인, 조치, 점검 항목을 모두 확인했습니다.
                  </span>
                </div>
              </label>
            </div>
          </div>

          <div className="bg-white border-t-2 border-gray-200 pt-4 mt-6 flex gap-4">
            <button
              onClick={() => setScreenState("input")}
              disabled={confirming}
              className="flex-1 px-6 py-4 bg-white border-2 border-gray-300 rounded-lg font-bold text-lg hover:bg-gray-100 disabled:bg-gray-200 disabled:cursor-not-allowed"
            >
              이전
            </button>

            <button
              onClick={() => {
                if (!validate()) {
                  setScreenState("input");
                  return;
                }
                if (!isConfirmed) {
                  setModalAlert("요약 로그 확인 체크박스를 선택해주세요.");
                  return;
                }
                setConfirmOpen(true);
              }}
              disabled={!isConfirmed || confirming}
              className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-blue-600 text-white rounded-lg font-bold text-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              <CheckCircle className="w-6 h-6" />
              확정
            </button>
          </div>
        </div>

        {/* 확정 확인 다이얼로그 */}
        <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>확정</AlertDialogTitle>
              <AlertDialogDescription>
                입력한 조치 내역을 확정하시겠습니까?
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={confirming}>취소</AlertDialogCancel>
              <AlertDialogAction
                disabled={confirming}
                onClick={async () => {
                  setConfirming(true);
                  try {
                    await doCommit();
                  } catch (e) {
                    console.error(e);
                    setModalAlert("조치 확정 중 오류가 발생했습니다.");
                  } finally {
                    setConfirming(false);
                    setConfirmOpen(false);
                  }
                }}
              >
                확정
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* 에러/안내 다이얼로그 */}
        <AlertDialog open={!!modalAlert} onOpenChange={() => setModalAlert(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>알림</AlertDialogTitle>
              <AlertDialogDescription>{modalAlert}</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogAction onClick={() => setModalAlert(null)}>
                확인
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </>
    );
  }

  return (
    <>
      <div className="flex flex-col h-[calc(100vh-180px)]">
        <div className={`${colors.bg} border-2 ${colors.border} rounded-lg p-6 mb-6`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className={`p-3 ${colors.iconBg} rounded-lg`}>
                <Thermometer className="w-8 h-8 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold">온도 이상 조치 입력</h2>
                <p className="text-sm text-gray-600 mt-1">
                  발생한 온도 이상에 대한 원인과 조치를 기록합니다
                </p>
              </div>
            </div>

            <div className="flex items-center gap-6">
              <div className="text-center">
                <p className="text-xs text-gray-600 mb-1">현재 온도</p>
                <p className={`text-xl font-bold ${colors.text}`}>
                  {ui.currentTemp.toFixed(1)}°C
                </p>
              </div>
              <div className="h-10 w-px bg-gray-400 opacity-50" />
              <div className="text-center">
                <p className="text-xs text-gray-600 mb-1">임계치</p>
                <p className="text-xl font-bold text-gray-700">
                  {ui.threshold.toFixed(1)}°C
                </p>
              </div>
              <div className="h-10 w-px bg-gray-400 opacity-50" />
              <div className="text-center">
                <p className="text-xs text-gray-600 mb-1">발생 시각</p>
                <p className="text-base font-bold text-gray-900">{ui.startTime}</p>
              </div>
              <div className="h-10 w-px bg-gray-400 opacity-50" />
              <div className="text-center">
                <p className="text-xs text-gray-600 mb-1">이탈 지속</p>
                <p className="text-base font-bold text-gray-900">{ui.duration}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="space-y-6">
            <div className="bg-white border-2 border-gray-300 rounded-lg p-6">
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                원인 선택 <span className="text-red-600">*</span>
              </h3>
              <div className="grid grid-cols-3 gap-3">
                {causes.map((c) => (
                  <button
                    key={c}
                    onClick={() => {
                      setCause(c);
                      if (errors.cause) setErrors({ ...errors, cause: "" });
                    }}
                    className={`px-4 py-3 rounded-lg font-semibold text-lg transition-all ${
                      cause === c
                        ? "bg-blue-600 text-white border-2 border-blue-600"
                        : "bg-white border-2 border-gray-300 hover:border-blue-400"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
              {errors.cause && <p className="mt-2 text-sm text-red-600">{errors.cause}</p>}
            </div>

            <div className="bg-white border-2 border-gray-300 rounded-lg p-6">
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <CheckCircle className="w-5 h-5" />
                조치 내용 <span className="text-red-600">*</span>
              </h3>
              <div className="grid grid-cols-3 gap-3">
                {actions.map((a) => (
                  <button
                    key={a}
                    onClick={() => {
                      setAction(a);
                      if (errors.action) setErrors({ ...errors, action: "" });
                    }}
                    className={`px-4 py-3 rounded-lg font-semibold text-lg transition-all ${
                      action === a
                        ? "bg-green-600 text-white border-2 border-green-600"
                        : "bg-white border-2 border-gray-300 hover:border-green-400"
                    }`}
                  >
                    {a}
                  </button>
                ))}
              </div>
              {errors.action && <p className="mt-2 text-sm text-red-600">{errors.action}</p>}
            </div>

            <div className="bg-white border-2 border-gray-300 rounded-lg p-6">
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <Clock className="w-5 h-5" />
                점검 체크리스트 <span className="text-red-600">*</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {checklistItems.map((item) => (
                  <label
                    key={item}
                    className={`flex items-start gap-3 p-3 border-2 rounded-lg cursor-pointer transition-all h-full ${
                      checkedItems.includes(item)
                        ? "border-green-500 bg-green-50"
                        : "border-gray-300 hover:border-gray-400"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checkedItems.includes(item)}
                      onChange={() => {
                        handleCheckItem(item);
                        if (errors.checklist) setErrors({ ...errors, checklist: "" });
                      }}
                      className="w-5 h-5 rounded border-2 border-gray-300 mt-0.5 flex-shrink-0"
                    />
                    <span className="font-semibold">{item}</span>
                  </label>
                ))}
              </div>
              {errors.checklist && (
                <p className="mt-2 text-sm text-red-600">{errors.checklist}</p>
              )}
            </div>

            {/* 메모 입력 UI가 원래 있었는데, 기존 코드에 없어서 생략되어 있었음.
                필요하면 여기 아래에 텍스트에어리어 추가해줘도 됨. */}
          </div>
        </div>

        <div className="bg-white border-t-2 border-gray-200 pt-4 mt-6 flex gap-4">
          <button
            onClick={handleCancel}
            className="flex-1 px-6 py-4 bg-white border-2 border-gray-300 rounded-lg font-bold text-lg hover:bg-gray-100"
          >
            취소
          </button>
          <button
            onClick={handleNext}
            className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-blue-600 text-white rounded-lg font-bold text-lg hover:bg-blue-700"
          >
            <CheckCircle className="w-6 h-6" />
            다음
          </button>
        </div>
      </div>

      {/* 에러/안내 다이얼로그 */}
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
