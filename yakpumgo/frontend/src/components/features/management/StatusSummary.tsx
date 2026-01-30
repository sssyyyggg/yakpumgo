import { Thermometer, AlertTriangle, Calendar } from 'lucide-react';
import { Skeleton } from '@/components/common/ui/skeleton';

interface StatusSummaryProps {
  todayTempIssues: number | null;
  unhandledTempIssues: number | null;
  expiredMedicines?: number | null;
}

export function StatusSummary({
  todayTempIssues,
  unhandledTempIssues,
  expiredMedicines,
}: StatusSummaryProps) {
  
  const StatusCard = ({ 
    icon: Icon, 
    label, 
    value, 
    status = 'normal',
    isLoading = false,
  }: { 
    icon: any; 
    label: string; 
    value: number | string | null; 
    status?: 'normal' | 'warning' | 'danger';
    isLoading?: boolean;
  }) => {
    if (isLoading) {
      return <Skeleton className="h-28 w-full" />;
    }

    const borderColor = status === 'danger' ? 'border-red-300' : 
                        status === 'warning' ? 'border-yellow-300' : 
                        'border-gray-200';
    const bgColor = status === 'danger' ? 'bg-red-50' : 
                    status === 'warning' ? 'bg-yellow-50' : 
                    'bg-white';
    
    return (
      <div className={`border-2 ${borderColor} ${bgColor} rounded-lg p-6`}>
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
          {value ?? '-'}
          {typeof value === 'number' && !label.includes('온도') && '건'}
        </div>
      </div>
    );
  };
  
  const isLoading = todayTempIssues === null || unhandledTempIssues === null;

  return (
    <div className="mb-8">
      <div className="grid grid-cols-1 gap-4">
        <StatusCard
          icon={AlertTriangle}
          label="금일 온도 이상 발생"
          value={todayTempIssues}
          status={todayTempIssues && todayTempIssues > 0 ? 'warning' : 'normal'}
          isLoading={isLoading}
        />
        <StatusCard
          icon={AlertTriangle}
          label="미조치 온도 이상"
          value={unhandledTempIssues}
          status={unhandledTempIssues && unhandledTempIssues > 0 ? 'danger' : 'normal'}
          isLoading={isLoading}
        />
        <StatusCard
          icon={Calendar}
          label="유효기한 경과 약품"
          value={expiredMedicines ?? 0} // For now, this is not from the API
          status={expiredMedicines && expiredMedicines > 0 ? 'danger' : 'normal'}
          isLoading={false} // This data is not loaded from temp API, so not loading
        />
      </div>
    </div>
  );
}