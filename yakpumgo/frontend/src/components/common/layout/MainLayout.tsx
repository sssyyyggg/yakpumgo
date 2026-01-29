import { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '@/providers/AuthProvider';
import { StatusBar } from '@/components/common/layout/StatusBar';
import { ChatbotButton } from '@/components/common/layout/ChatbotButton';
import { TemperatureAlertModal } from '@/components/features/temperature/TemperatureAlertModal';

// This component now acts as the main layout for all authenticated pages.
// It contains the shared UI elements like the status bar and floating buttons.
export function MainLayout() {
  const { isTagged, currentWorker, logout } = useAuth();
  const navigate = useNavigate();

  // TODO: The state for temperature alerts should ideally be managed in a dedicated global state (e.g., a separate context or Zustand store).
  // For now, it is kept here to maintain functionality during the refactor.
  const [showTempAlert, setShowTempAlert] = useState(false);
  const [tempAlerts, setTempAlerts] = useState<any[]>([]);
  
  // This state is particularly problematic as it was tied to navigation.
  // It should be replaced with router state or a dedicated provider.
  // For now, we will manage it locally and use `navigate`.
  const [currentTempAlert, setCurrentTempAlert] = useState<any>(null);

  // Simulation logic moved from App.tsx
  const simulateTemperatureAlert = () => {
    const alerts = [
      { id: 'alert-001', level: 'danger' as const, currentTemp: 9.5, threshold: 9.0, startTime: '15:23:45', duration: '3분 12초', location: '3병동 약품냉장고' },
      { id: 'alert-002', level: 'warning' as const, currentTemp: 7.8, threshold: 7.0, startTime: '15:25:12', duration: '1분 30초', location: '3병동 약품냉장고' },
    ];
    setTempAlerts(alerts);
    setShowTempAlert(true);
  };

  // Mock data moved from App.tsx
  const systemStatus = {
    refrigeratorName: '3병동 약품냉장고',
    zone: 'A구역',
    manager: '김주임',
    currentWorker: currentWorker,
    temperature: 4.2,
    temperatureStatus: 'normal' as const,
    lastCollectedAt: new Date(),
    pendingTasksCount: 2,
    hasTemperatureAlert: !!currentTempAlert,
  };

  const handleViewAlertDetail = (alert: any) => {
    setShowTempAlert(false);
    // Instead of setting a screen, we now navigate to a specific route, passing state.
    navigate('/temperature-alert', { state: { alert } });
  };
  
  const handleLogout = async () => {
    try {
      // 현재 태깅된 사용자 id가 있어야 함
      // 지금은 currentWorker가 "이름"만 들고 있으니,
      // 우선 백엔드가 USER_TAGGED에 user.id를 보내고,
      // 프론트 AuthProvider가 userId도 저장하도록 해야 정확해짐.
      //
      // 임시로는 "프론트에서 알고 있는 user_id"를 넣어 테스트해.
      const userId = 1;

      await fetch(`${import.meta.env.VITE_BACKEND_BASE}/user/untag`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: userId }),
      });
    } catch {
      // 실패해도 로컬 로그아웃은 진행
    } finally {
      logout();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <StatusBar
        {...systemStatus}
        onLogout={handleLogout}
        isTagged={isTagged}
        onHome={() => navigate('/')}
        onViewAlert={() => currentTempAlert && setShowTempAlert(true)}
      />
      
      <main className="flex-1 p-6 max-w-[1400px] mx-auto w-full">
        {/* Outlet renders the current matched route's component */}
        <Outlet />
      </main>

      {/* Temperature Alert Modal */}
      <TemperatureAlertModal
        isOpen={showTempAlert}
        alerts={tempAlerts}
        onClose={() => setShowTempAlert(false)}
        onViewDetail={handleViewAlertDetail}
      />

      {/* Development-only simulation button */}
      {isTagged && (
        <button
          onClick={simulateTemperatureAlert}
          className="fixed bottom-6 left-6 px-4 py-2 bg-red-600 text-white rounded-lg font-bold shadow-lg hover:bg-red-700 text-sm z-40"
        >
          🔔 온도 알림 시뮬레이션
        </button>
      )}

      {/* Chatbot Button */}
      {isTagged && <ChatbotButton />}
    </div>
  );
}
