import { Thermometer, AlertTriangle, Calendar } from 'lucide-react';

interface StatusSummaryProps {
  currentTemp: number;
  tempStatus: 'normal' | 'warning' | 'danger';
  todayTempIssues: number;
  unhandledTempIssues: number;
  expiredMedicines: number;
}

export function StatusSummary({
  currentTemp,
  tempStatus,
  todayTempIssues,
  unhandledTempIssues,
  expiredMedicines,
}: StatusSummaryProps) {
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

  const StatusCard = ({ 
    icon: Icon, 
    label, 
    value, 
    status = 'normal',
    highlight = false,
  }: { 
    icon: any; 
    label: string; 
    value: number | string; 
    status?: 'normal' | 'warning' | 'danger';
    highlight?: boolean;
  }) => {
    const borderColor = status === 'danger' ? 'border-red-300' : 
                        status === 'warning' ? 'border-yellow-300' : 
                        'border-gray-200';
    const bgColor = status === 'danger' ? 'bg-red-50' : 
                    status === 'warning' ? 'bg-yellow-50' : 
                    'bg-white';
    
    return (
      <div className={`border-2 ${borderColor} ${bgColor} rounded-lg p-6 ${highlight ? 'ring-2 ring-blue-500' : ''}`}>
        <div className="flex items-start justify-between mb-3">
          <Icon className={`w-6 h-6 ${
            status === 'danger' ? 'text-red-600' : 
            status === 'warning' ? 'text-yellow-600' : 
            'text-gray-600'
          }`} />
          {typeof value === 'number' && value > 0 && status !== 'normal' && (
            <span className={`px-2 py-1 rounded text-xs font-bold ${
              status === 'danger' ? 'bg-red-600 text-white' : 'bg-yellow-600 text-white'
            }`}>
              주의
            </span>
          )}
        </div>
        <div className="text-sm text-gray-600 mb-1">{label}</div>
        <div className={`text-3xl font-bold ${
          status === 'danger' ? 'text-red-700' : 
          status === 'warning' ? 'text-yellow-700' : 
          'text-gray-900'
        }`}>
          {value}
          {typeof value === 'number' && label.includes('온도') && '°C'}
          {typeof value === 'number' && !label.includes('온도') && '건'}
        </div>
      </div>
    );
  };

  return (
    <div className="mb-8">
      <div className="grid grid-cols-1 gap-4">
        <StatusCard
          icon={AlertTriangle}
          label="금일 온도 이상 발생"
          value={todayTempIssues}
          status={todayTempIssues > 0 ? 'warning' : 'normal'}
        />
        <StatusCard
          icon={AlertTriangle}
          label="미조치 온도 이상"
          value={unhandledTempIssues}
          status={unhandledTempIssues > 0 ? 'danger' : 'normal'}
        />
        <StatusCard
          icon={Calendar}
          label="유효기한 경과 약품"
          value={expiredMedicines}
          status={expiredMedicines > 0 ? 'danger' : 'normal'}
        />
      </div>
    </div>
  );
}