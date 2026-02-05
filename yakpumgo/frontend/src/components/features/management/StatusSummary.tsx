import { AlertTriangle, Calendar } from "lucide-react";
import { Skeleton } from "@/components/common/ui/skeleton";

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
    status = "normal",
    isLoading = false,
  }: {
    icon: any;
    label: string;
    value: number | string | null;
    status?: "normal" | "warning" | "danger";
    isLoading?: boolean;
  }) => {
    if (isLoading) return <Skeleton className="h-28 w-full" />;

    const borderColor =
      status === "danger" ? "mac-border-red" : status === "warning" ? "mac-border-yellow" : "border-gray-200";

    const bgColor =
      status === "danger" ? "mac-tint-red" : status === "warning" ? "mac-tint-yellow" : "bg-white";

    return (
      <div className={`border-2 ${borderColor} ${bgColor} rounded-lg p-6`}>
        <div className="flex items-start justify-between mb-3">
          <Icon
            className={`w-6 h-6 ${
              status === "danger"
                ? "mac-text-red"
                : status === "warning"
                ? "mac-text-yellow"
                : "text-gray-600"
            }`}
          />

          {typeof value === "number" && value > 0 && status !== "normal" && (
            <span
              className={`px-2 py-1 rounded text-xs font-bold ${
                status === "danger" ? "mac-solid-red text-white" : "mac-solid-yellow"
              }`}
            >
              주의
            </span>
          )}
        </div>

        <div className="text-sm text-gray-600 mb-1">{label}</div>

        <div
          className={`text-3xl font-bold ${
            status === "danger"
              ? "mac-text-red"
              : status === "warning"
              ? "mac-text-yellow"
              : "text-gray-900"
          }`}
        >
          {value ?? "-"}
          {typeof value === "number" ? "건" : ""}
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
          label="최근 24시간 온도 이상 발생"
          value={todayTempIssues}
          status={typeof todayTempIssues === "number" && todayTempIssues > 0 ? "warning" : "normal"}
          isLoading={isLoading}
        />

        <StatusCard
          icon={AlertTriangle}
          label="미해결 온도 이상 (전체)"
          value={unhandledTempIssues}
          status={typeof unhandledTempIssues === "number" && unhandledTempIssues > 0 ? "danger" : "normal"}
          isLoading={isLoading}
        />

        <StatusCard
          icon={Calendar}
          label="유효기한 경과 약품"
          value={expiredMedicines ?? 0}
          status={typeof expiredMedicines === "number" && expiredMedicines > 0 ? "danger" : "normal"}
          isLoading={false}
        />
      </div>
    </div>
  );
}
