import { useState, useEffect } from "react";
import { Trash2, AlertTriangle, CreditCard } from "lucide-react";
import type { ScannedDispensingItem } from "@/store/dispensingStore";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/common/ui/alert-dialog';
import { formatDateToYyyyMmDd } from '@/components/common/ui/utils';

interface DispensingDisposalModalProps {
  isOpen: boolean;
  item: ScannedDispensingItem | null;
  onClose: () => void;
  onConfirm: (data: { reason: string }) => void;
}

export function DispensingDisposalModal({
  isOpen,
  item,
  onClose,
  onConfirm,
}: DispensingDisposalModalProps) {
  const [reason, setReason] = useState("");
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [modalAlert, setModalAlert] = useState<string | null>(null);

  useEffect(() => {
    // Reset state when modal is opened for a new item
    if (isOpen) {
      setReason("");
      setIsConfirmed(false);
    }
  }, [isOpen]);

  const disposalReasons = [
    "유효기한 경과",
    "파손/변질",
    "오염",
    "처방 취소",
    "기타",
  ];

  if (!isOpen || !item) return null;

  const handleConfirm = () => {
    if (!reason) {
      setModalAlert("폐기 사유를 선택해주세요.");
      return;
    }
    if (!isConfirmed) {
      setModalAlert("이중 확인 체크박스를 선택해주세요.");
      return;
    }
    onConfirm({ reason });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b-2 border-gray-200">
          <div className="flex items-center gap-3">
            <div className="p-2 mac-tint-red rounded-lg">
              <Trash2 className="w-8 h-8 mac-text-red" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">폐기 처리</h2>
              <p className="text-sm text-gray-600 mt-1">폐기할 약품 정보를 확인하고 사유를 선택하세요.</p>
            </div>
          </div>
        </div>

        <div className="p-6 border-b-2 border-gray-200 mac-tint-red">
          <div className="flex items-start justify-between">
            <div>
              <h4 className="font-bold text-xl mb-2">{item.item_name}</h4>
              <div className="space-y-1 text-sm">
                <div>
                  <span className="text-gray-600">잔량:</span>
                  <span className="font-semibold ml-2">{item.remaining_value} {item.unit}</span>
                </div>
                <div>
                  <span className="text-gray-600">유효기한:</span>
                  <span className="font-semibold ml-2">{formatDateToYyyyMmDd(item.expires_at)}</span>
                </div>
                {item.barcode_id && (
                  <div>
                    <span className="text-gray-600">LOT 번호:</span>
                    <span className="font-semibold ml-2">{item.barcode_id}</span>
                  </div>
                )}
              </div>
            </div>
            {item.is_controlled && (
              <span className="px-3 py-1 mac-solid-red text-white text-xs font-bold rounded">향정신성의약품</span>
            )}
          </div>
        </div>

        <div className="p-6 space-y-6">
          <div>
            <label className="block font-semibold text-lg mb-3">
              폐기 사유<span className="mac-text-red ml-1">*</span>
            </label>
            <div className="grid grid-cols-2 gap-3">
              {disposalReasons.map((r) => (
                <button
                  key={r}
                  onClick={() => setReason(r)}
                  className={`px-4 py-3 border-2 rounded-lg font-semibold transition-all ${
                    reason === r ? "mac-border-red mac-tint-red mac-text-red" : "border-gray-300 bg-white "
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          {item.is_controlled && (
            <div className="p-4 mac-tint-red border-2 mac-border-red rounded-lg">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 mac-text-red flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-red-800 mb-1">향정신성의약품 폐기</p>
                  <p className="text-sm mac-text-red">향정신성의약품 폐기는 별도 관리 대장에 기록되며, 관리자 승인이 필요합니다.</p>
                </div>
              </div>
            </div>
          )}

          <div className="p-4 mac-tint-yellow border-2 mac-border-yellow rounded-lg">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={isConfirmed}
                onChange={(e) => setIsConfirmed(e.target.checked)}
                className="w-6 h-6 rounded border-2 border-gray-300 mt-0.5 flex-shrink-0"
              />
              <div>
                <span className="font-bold text-lg block mb-1">폐기 처리 확인</span>
                <span className="text-sm text-gray-600">
                  위 약품을 폐기 처리하는 것이 맞으며, 폐기 사유 및 정보를 확인했습니다.
                  <br />
                  폐기 처리는 되돌릴 수 없습니다.
                </span>
              </div>
            </label>
          </div>
        </div>

        <div className="flex gap-4 p-6 border-t-2 border-gray-200 bg-gray-50">
          <button
            onClick={onClose}
            className="flex-1 px-6 py-4 bg-white border-2 border-gray-300 rounded-lg font-bold text-lg "
          >
            취소
          </button>
          <button
            onClick={handleConfirm}
            disabled={!reason || !isConfirmed}
            className="flex-1 flex items-center justify-center gap-2 px-6 py-4 mac-solid-red text-white rounded-lg font-bold text-lg  disabled:bg-gray-300"
          >
            <Trash2 className="w-6 h-6" />
            폐기 처리
          </button>
        </div>
      </div>

      <AlertDialog open={!!modalAlert} onOpenChange={() => setModalAlert(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>알림</AlertDialogTitle>
            <AlertDialogDescription>{modalAlert}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={() => setModalAlert(null)}>확인</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}