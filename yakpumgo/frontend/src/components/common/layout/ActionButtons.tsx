import { useNavigate } from 'react-router-dom';
import { 
  PackagePlus, 
  PackageMinus, 
  Thermometer,
  Settings,
} from 'lucide-react';

interface ActionButtonProps {
  icon: React.ElementType;
  label: string;
  hasPermission: boolean;
  onClick: () => void;
}

function ActionButton({ icon: Icon, label, hasPermission, onClick }: ActionButtonProps) {
  if (!hasPermission) {
    return (
      <button
        disabled
        className="flex flex-col items-center justify-center p-12 bg-gray-100 border-2 border-gray-200 rounded-lg cursor-not-allowed opacity-50"
      >
        <div className="p-4 bg-gray-200 rounded-lg mb-3">
          <Icon className="w-16 h-16 text-gray-400" />
        </div>
        <span className="font-bold text-lg text-gray-400">{label}</span>
        <span className="text-xs text-red-500 mt-1">권한 없음</span>
      </button>
    );
  }

  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center justify-center p-12 bg-white border-2 border-gray-300 rounded-lg hover:border-blue-500 hover:shadow-lg transition-all group"
    >
      <div className="p-4 bg-gray-100 rounded-lg mb-3 group-hover:bg-blue-100 transition-colors">
        <Icon className="w-16 h-16 text-gray-600 group-hover:text-blue-600 transition-colors" />
      </div>
      <span className="font-bold text-lg text-gray-700 group-hover:text-blue-600 transition-colors">
        {label}
      </span>
    </button>
  );
}

export function ActionButtons() {
  const navigate = useNavigate();

  // TODO: This permission data should come from the auth context or backend.
  const userPermissions = {
    입고: true,
    출고: true,
    온도대시보드: true,
    관리: true,
  };

  return (
    <div>
      <h3 className="text-lg font-bold mb-4">업무 선택</h3>
      <div className="grid grid-cols-2 gap-4">
        <ActionButton
          icon={PackagePlus}
          label="입고"
          hasPermission={userPermissions.입고}
          onClick={() => navigate('/receiving-scan')}
        />
        <ActionButton
          icon={PackageMinus}
          label="출고"
          hasPermission={userPermissions.출고}
          onClick={() => navigate('/dispensing')}
        />
        <ActionButton
          icon={Thermometer}
          label="온도 대시보드"
          hasPermission={userPermissions.온도대시보드}
          onClick={() => navigate('/temperature-dashboard')}
        />
        <ActionButton
          icon={Settings}
          label="관리"
          hasPermission={userPermissions.관리}
          onClick={() => navigate('/management')}
        />
      </div>
      
      <div className="mt-6 p-4 bg-gray-100 rounded-lg border border-gray-300">
        <div className="text-center">
          <div className="text-gray-600 text-sm leading-relaxed">
            <strong>알림:</strong> 모든 업무는 카드 태깅 후 사용 가능합니다. 
            업무 완료 시 세션이 자동 기록되며, 사후 태깅 전까지 DB에 저장되지 않습니다.
          </div>
        </div>
      </div>
    </div>
  );
}