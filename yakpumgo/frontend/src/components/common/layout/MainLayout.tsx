import { useState, useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '@/providers/AuthProvider';
import { StatusBar } from '@/components/common/layout/StatusBar';
import { ChatbotButton } from '@/components/common/layout/ChatbotButton';
import { TemperatureAlertModal } from '@/components/features/temperature/TemperatureAlertModal';
import { fetchLatestTemperature, TemperatureLatest } from '@/api/temperature';

export function MainLayout() {
  const { isTagged, currentUser, logout } = useAuth();
  const navigate = useNavigate();

  const [latestTemp, setLatestTemp] = useState<TemperatureLatest | null>(null);

  // Fetch latest temperature periodically
  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await fetchLatestTemperature();
        setLatestTemp(data);
      } catch (error) {
        console.error("Failed to fetch latest temperature", error);
        // Optionally, handle the error state in the UI
      }
    };

    fetchData(); // Initial fetch
    const intervalId = setInterval(fetchData, 10000); // Fetch every 10 seconds

    return () => clearInterval(intervalId); // Cleanup on component unmount
  }, []);

  const [showTempAlert, setShowTempAlert] = useState(false);
  const [tempAlerts, setTempAlerts] = useState<any[]>([]);
  const [currentTempAlert] = useState<any>(null);

  const simulateTemperatureAlert = () => {
    const alerts = [
      { id: 'alert-001', level: 'danger' as const, currentTemp: 9.5, threshold: 9.0, startTime: '15:23:45', duration: '3분 12초', location: '3병동 약품냉장고' },
      { id: 'alert-002', level: 'warning' as const, currentTemp: 7.8, threshold: 7.0, startTime: '15:25:12', duration: '1분 30초', location: '3병동 약품냉장고' },
    ];
    setTempAlerts(alerts);
    setShowTempAlert(true);
  };

  const systemStatus = {
    refrigeratorName: '3병동 약품냉장고',
    zone: 'A구역',
    manager: '김주임',
    currentWorker: currentUser,
    temperature: latestTemp?.temperature ?? null,
    temperatureStatus: (latestTemp?.is_abnormal ? 'danger' : 'normal') as 'normal' | 'warning' | 'danger',
    lastCollectedAt: latestTemp ? new Date(latestTemp.recorded_at) : new Date(),
    pendingTasksCount: 2,
    hasTemperatureAlert: !!currentTempAlert,
  };

  const handleViewAlertDetail = (alert: any) => {
    setShowTempAlert(false);
    navigate('/temperature-alert', { state: { alert } });
  };
  
  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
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
        <Outlet />
      </main>

      <TemperatureAlertModal
        isOpen={showTempAlert}
        alerts={tempAlerts}
        onClose={() => setShowTempAlert(false)}
        onViewDetail={handleViewAlertDetail}
      />

      {isTagged && (
        <button
          onClick={simulateTemperatureAlert}
          className="fixed bottom-6 left-6 px-4 py-2 bg-red-600 text-white rounded-lg font-bold shadow-lg hover:bg-red-700 text-sm z-40"
        >
          🔔 온도 알림
        </button>
      )}

      {isTagged && <ChatbotButton />}
    </div>
  );
}
