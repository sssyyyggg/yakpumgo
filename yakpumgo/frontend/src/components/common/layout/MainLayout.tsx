import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import { useAuth } from "@/providers/AuthProvider";
import { useTemperatureAlert } from "@/providers/TemperatureAlertProvider";

import { StatusBar } from "@/components/common/layout/StatusBar";
import { ChatbotButton } from "@/components/common/layout/ChatbotButton";
import { TemperatureAlertModal } from "@/components/features/temperature/TemperatureAlertModal";
import { fetchLatestTemperature, TemperatureLatest } from "@/api/temperature";

export function MainLayout() {
  const { isTagged, currentUser, logout } = useAuth();
  const { unresolvedCount, open } = useTemperatureAlert();

  const [latestTemp, setLatestTemp] = useState<TemperatureLatest | null>(null);

  useEffect(() => {
    let cancelled = false;
    const fetchData = async () => {
      try {
        const data = await fetchLatestTemperature();
        if (!cancelled) {
          setLatestTemp(data);
        }
      } catch (error) {
        console.error("Failed to fetch latest temperature", error);
      }
    };
    fetchData();
    const id = setInterval(fetchData, 10000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  const systemStatus = {
    refrigeratorName: "Refrigerator 3",
    zone: "Zone A",
    manager: "Manager",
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
        onClick={open}
        className="fixed bottom-6 left-6 px-4 py-2 bg-red-600 text-white rounded-lg font-bold shadow-lg hover:bg-red-700 z-40"
      >
        Temperature Alerts
      </button>

      <TemperatureAlertModal />

      {isTagged && <ChatbotButton />}
    </div>
  );
}
