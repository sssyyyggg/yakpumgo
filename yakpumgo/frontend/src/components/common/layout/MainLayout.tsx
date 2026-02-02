// src/components/common/layout/MainLayout.tsx
import { useQuery } from "@tanstack/react-query";
import { Outlet } from "react-router-dom";
import { useAuth } from "@/providers/AuthProvider";
import { useTemperatureAlert } from "@/providers/TemperatureAlertProvider";

import { StatusBar } from "@/components/common/layout/StatusBar";
import { ChatbotButton } from "@/components/common/layout/ChatbotButton";
import { TemperatureAlertModal } from "@/components/features/temperature/TemperatureAlertModal";
import { fetchLatestTemperature } from "@/api/temperature";
import { getCurrentResponsible } from "@/api/user";

export function MainLayout() {
  const { isTagged, currentUser, logout } = useAuth();

  const { unresolvedCount, syncFromEvent } = useTemperatureAlert();

  const latestQuery = useQuery({
    queryKey: ["temperature", "latest"],
    queryFn: fetchLatestTemperature,
    refetchInterval: 10000,
    onError: (err) => console.error(err),
  });

  const latestTemp = latestQuery.data ?? null;

  const { data: responsibleData, isLoading: isResponsibleLoading } = useQuery({
    queryKey: ['responsible'],
    queryFn: getCurrentResponsible,
    staleTime: 1000 * 60 * 5, // 5분
  });

  const managerName = isResponsibleLoading
    ? '로딩 중...'
    : responsibleData?.responsible?.user?.user_name ?? '담당자 없음';

  const systemStatus = {
    refrigeratorName: "3병동 약품냉장고",
    zone: "A구역",
    manager: managerName,
    currentWorker: currentUser,
    temperature: latestTemp?.temperature ?? null,
    temperatureStatus: (latestTemp?.is_abnormal ? "danger" : "normal") as
      | "normal"
      | "warning"
      | "danger",
    lastCollectedAt: latestTemp ? new Date(latestTemp.recorded_at) : new Date(),
    pendingTasksCount: unresolvedCount,
    hasTemperatureAlert: unresolvedCount > 0,
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <StatusBar {...systemStatus} onLogout={logout} isTagged={isTagged} />

      <main className="flex-1 p-6 max-w-[1400px] mx-auto w-full">
        <Outlet />
      </main>

      <button
        onClick={() => void syncFromEvent(true)}
        className="fixed bottom-6 left-6 px-4 py-2 bg-red-600 text-white rounded-lg font-bold shadow-lg hover:bg-red-700 z-40"
      >
        🔔 온도 알림
      </button>

      <TemperatureAlertModal />

      {isTagged && <ChatbotButton />}
    </div>
  );
}
