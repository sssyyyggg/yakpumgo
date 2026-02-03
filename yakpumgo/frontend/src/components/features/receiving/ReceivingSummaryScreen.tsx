import { useMemo } from "react";
import { ArrowLeft, Package, CheckCircle } from "lucide-react";
import { useReceivingStore } from "@/store/receivingStore";

interface ReceivingSummaryScreenProps {
  onBack?: () => void;
  onConfirm?: () => void;
}

export function ReceivingSummaryScreen({ onBack, onConfirm }: ReceivingSummaryScreenProps) {
  const items = useReceivingStore((state) => state.scannedItems);
  const sessionId = useReceivingStore((state) => state.sessionId);

  const safeItems = useMemo(() => items.filter((item) => !item.hasError), [items]);
  const totalItems = safeItems.length;
  const totalQuantity = safeItems.reduce((sum, item) => sum + (item.remaining_value ?? item.quantity), 0);

  const handleBack = onBack ?? (() => {});
  const handleDone = onConfirm ?? (() => {});

  return (
    <div className="flex flex-col h-[calc(100vh-180px)]">
      <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4 mb-6">
        <div className="flex items-center gap-3">
          <button onClick={handleBack} className="p-2 hover:bg-blue-100 rounded">
            <ArrowLeft className="w-6 h-6 text-blue-600" />
          </button>
          <div>
            <div className="text-sm text-gray-600 mb-1">세션</div>
            <h2 className="font-bold text-xl">ID: {sessionId ?? "-"}</h2>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto mb-4 space-y-6">
        <div className="bg-white border-2 border-gray-300 rounded-lg p-6">
          <h3 className="font-bold text-xl mb-4 flex items-center gap-2">
            <Package className="w-6 h-6 text-blue-600" />
            입고 처리 완료
          </h3>
          <div className="grid grid-cols-1 gap-6 mb-6">
            <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4">
              <div className="text-sm text-gray-600 mb-1">총 품목 수</div>
              <div className="text-3xl font-bold text-blue-600">{totalItems}</div>
            </div>
            <div className="bg-green-50 border-2 border-green-200 rounded-lg p-4">
              <div className="text-sm text-gray-600 mb-1">총 수량</div>
              <div className="text-3xl font-bold text-green-600">{totalQuantity}</div>
            </div>
          </div>

          <div className="space-y-2 max-h-64 overflow-y-auto">
            {safeItems.length === 0 ? (
              <div className="text-gray-500">처리된 항목이 없습니다.</div>
            ) : (
              safeItems.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-3 bg-gray-50 border border-gray-200 rounded">
                  <div className="flex-1">
                    <div className="font-semibold">{item.name}</div>
                    <div className="text-sm text-gray-600">
                      바코드: {item.barcode} | 수량: {item.remaining_value ?? item.quantity} | 유효기한: {item.expires_at ?? item.expiryDate}
                    </div>
                    {item.is_opened && (
                      <div className="text-xs text-amber-600">개봉됨 {item.opened_at ? `(${item.opened_at})` : ""}</div>
                    )}
                    {item.note && <div className="text-xs text-gray-500">메모: {item.note}</div>}
                  </div>
                  {item.isControlled && (
                    <span className="px-2 py-1 bg-red-600 text-white text-xs font-bold rounded">
                      관리대상
                    </span>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="bg-white border-t-2 border-gray-200 pt-4 flex gap-4">
        <button
          onClick={handleBack}
          className="flex-1 px-6 py-4 bg-white border-2 border-gray-300 rounded-lg font-bold text-lg hover:bg-gray-100"
        >
          뒤로
        </button>
        <button
          onClick={handleDone}
          className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-blue-600 text-white rounded-lg font-bold text-lg hover:bg-blue-700"
        >
          <CheckCircle className="w-6 h-6" />
          완료
        </button>
      </div>
    </div>
  );
}
