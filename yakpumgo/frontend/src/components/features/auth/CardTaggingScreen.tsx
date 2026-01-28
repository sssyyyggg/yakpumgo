import { CreditCard, Thermometer, AlertTriangle } from 'lucide-react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/providers/AuthProvider';

// TODO: This mock data should be replaced with data from a service or global state.
const mockTempData = {
  currentTemp: 4.2,
  tempStatus: 'normal' as const,
  todayTempIssues: 1,
  unhandledTempIssues: 0,
};

export function CardTaggingScreen() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleTag = () => {
    // In a real app, you would get the worker's name from the card tag API response.
    login('박간호사');
    navigate('/');
  };

  const { currentTemp, tempStatus, todayTempIssues, unhandledTempIssues } = mockTempData;

  const tempColors = {
    normal: 'border-green-500 bg-green-50',
    warning: 'border-yellow-500 bg-yellow-50',
    danger: 'border-red-500 bg-red-50',
  };

  const tempTextColors = {
    normal: 'text-green-700',
    warning: 'text-yellow-700',
    danger: 'text-red-700',
  };

  return (
    <div className="flex gap-8 items-center min-h-[calc(100vh-180px)]">
      {/* 왼쪽: 카드 태깅 안내 */}
      <div className="flex-1 bg-white border-2 border-blue-200 rounded-lg p-12 text-center flex flex-col items-center justify-center min-h-[500px]">
        <motion.div
          animate={{
            scale: [1, 1.05, 1],
            opacity: [0.7, 1, 0.7],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="inline-block mb-8"
        >
          <div className="bg-blue-50 rounded-full p-10">
            <CreditCard className="w-32 h-32 text-blue-600" />
          </div>
        </motion.div>
        
        <h1 className="text-3xl font-bold mb-4">업무를 시작하려면<br />카드를 태깅하세요</h1>
        <p className="text-gray-600 text-lg mb-8">
          RFID 카드를 리더기에 태깅하면<br />
          근무자로 등록되며 모든 기능을 사용할 수 있습니다.
        </p>
        
        {/* 개발용 시뮬레이션 버튼 */}
        <button
          onClick={handleTag}
          className="px-8 py-4 bg-blue-600 text-white rounded-lg text-lg font-semibold hover:bg-blue-700"
        >
          카드 태깅 시뮬레이션
        </button>
      </div>

      {/* 오른쪽: 현재 상태 요약 - 온도 관련만 */}
      <div className="flex-1">
        <div className="flex flex-col gap-6">
          {/* 현재 온도 */}
          <div className={`border-2 ${tempColors[tempStatus]} rounded-lg p-8`}>
            <div className="flex items-center gap-6">
              <Thermometer className={`w-16 h-16 ${tempTextColors[tempStatus]}`} />
              <div className="flex-1">
                <div className="text-sm text-gray-600 mb-2">현재 온도</div>
                <div className={`text-5xl font-bold ${tempTextColors[tempStatus]}`}>
                  {currentTemp}°C
                </div>
                <div className="mt-2 text-sm text-gray-500">
                  {tempStatus === 'normal' ? '정상 범위' : 
                   tempStatus === 'warning' ? '주의 필요' : 
                   '위험 수준'}
                </div>
              </div>
            </div>
          </div>

          {/* 금일 온도 이상 */}
          <div className={`border-2 rounded-lg p-8 ${
            todayTempIssues > 0 ? 'border-yellow-300 bg-yellow-50' : 'border-gray-200 bg-white'
          }`}>
            <div className="flex items-center gap-6">
              <AlertTriangle className={`w-16 h-16 ${
                todayTempIssues > 0 ? 'text-yellow-600' : 'text-gray-400'
              }`} />
              <div className="flex-1">
                <div className="text-sm text-gray-600 mb-2">금일 온도 이상</div>
                <div className={`text-5xl font-bold ${
                  todayTempIssues > 0 ? 'text-yellow-700' : 'text-gray-400'
                }`}>
                  {todayTempIssues}
                </div>
                <div className="mt-2 text-sm text-gray-500">발생 건수</div>
              </div>
            </div>
          </div>

          {/* 미조치 온도 이상 */}
          <div className={`border-2 rounded-lg p-8 ${
            unhandledTempIssues > 0 ? 'border-red-300 bg-red-50' : 'border-gray-200 bg-white'
          }`}>
            <div className="flex items-center gap-6">
              <AlertTriangle className={`w-16 h-16 ${
                unhandledTempIssues > 0 ? 'text-red-600' : 'text-gray-400'
              }`} />
              <div className="flex-1">
                <div className="text-sm text-gray-600 mb-2">미조치 온도 이상</div>
                <div className={`text-5xl font-bold ${
                  unhandledTempIssues > 0 ? 'text-red-700' : 'text-gray-400'
                }`}>
                  {unhandledTempIssues}
                </div>
                <div className="mt-2 text-sm text-gray-500">조치 필요</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}