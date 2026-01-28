import { useNavigate } from 'react-router-dom';
import { Search, Users, UserCog, FileText, Settings, ArrowLeft } from 'lucide-react';

interface ManagementButtonProps {
  icon: React.ElementType;
  label: string;
  onClick: () => void;
}

function ManagementButton({ icon: Icon, label, onClick }: ManagementButtonProps) {
  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center justify-center p-8 bg-white border-2 border-gray-300 rounded-lg hover:border-blue-500 hover:shadow-lg transition-all group"
    >
      <div className="p-4 bg-gray-100 rounded-lg mb-3 group-hover:bg-blue-100 transition-colors">
        <Icon className="w-12 h-12 text-gray-600 group-hover:text-blue-600 transition-colors" />
      </div>
      <span className="font-bold text-lg text-gray-700 group-hover:text-blue-600 transition-colors">
        {label}
      </span>
    </button>
  );
}

export function ManagementScreen() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col h-[calc(100vh-180px)]">
      {/* 상단 헤더 */}
      <div className="bg-gray-50 border-2 border-gray-200 rounded-lg p-4 mb-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-6 h-6 text-gray-600" />
          </button>
          <div className="p-2 bg-purple-100 rounded-lg">
            <Settings className="w-8 h-8 text-purple-600" />
          </div>
          <div>
            <h2 className="font-bold text-xl mb-1">관리</h2>
            <p className="text-sm text-gray-600">재고, 인수인계, 설정 등의 관리 기능</p>
          </div>
        </div>
      </div>

      {/* 관리 메뉴 버튼들 */}
      <div>
        <h3 className="text-lg font-bold mb-4">관리 메뉴</h3>
        <div className="grid grid-cols-5 gap-4">
          <ManagementButton
            icon={Search}
            label="재고 조회"
            onClick={() => navigate('/inventory')}
          />
          <ManagementButton
            icon={Users}
            label="인수인계"
            onClick={() => navigate('/handover')}
          />
          <ManagementButton
            icon={UserCog}
            label="담당자 변경"
            onClick={() => navigate('/handover-change')}
          />
          <ManagementButton
            icon={FileText}
            label="로그 조회"
            onClick={() => navigate('/logs')}
          />
          <ManagementButton
            icon={Settings}
            label="관리자 설정"
            onClick={() => navigate('/admin')}
          />
        </div>
        
        <div className="mt-6 p-4 bg-gray-100 rounded-lg border border-gray-300">
          <div className="flex items-start gap-3">
            <div className="text-gray-600 text-sm leading-relaxed">
              <strong>안내:</strong> 관리 메뉴는 시스템 운영 및 모니터링을 위한 기능입니다. 
              각 기능은 권한에 따라 접근이 제한될 수 있습니다.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
