import { StatusSummary } from '@/components/features/management/StatusSummary';
import { ActionButtons } from '@/components/common/layout/ActionButtons';

// TODO: This mock data should be replaced with data fetched from a service or a global state provider.
const mockStatusData = {
  currentTemp: 4.2,
  tempStatus: 'normal' as const,
  todayTempIssues: 1,
  unhandledTempIssues: 0,
  expiredMedicines: 3,
};

export function HomeScreen() {
  return (
    <div>
      <StatusSummary {...mockStatusData} />
      <ActionButtons />
    </div>
  );
}