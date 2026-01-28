import { useState } from "react";
import {
  Trash2,
  AlertTriangle,
  CreditCard,
} from "lucide-react";

interface MedicineItem {
  id: string;
  medicineName: string;
  remainingPercent: number;
  expiryDate: string;
  isNarcotic: boolean;
  lotNumber?: string;
}

interface DispensingDisposalModalProps {
  isOpen: boolean;
  item: MedicineItem | null;
  onClose: () => void;
  onConfirm: (data: any) => void;
}

export function DispensingDisposalModal({
  isOpen,
  item,
  onClose,
  onConfirm,
}: DispensingDisposalModalProps) {
  const [reason, setReason] = useState("");
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [isTagging, setIsTagging] = useState(false);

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
      alert("폐기 사유를 선택해주세요.");
      return;
    }
    if (!isConfirmed) {
      alert("이중 확인 체크박스를 선택해주세요.");
      return;
    }

    // 카드 태깅 시뮬레이션
    setIsTagging(true);
    setTimeout(() => {
      onConfirm({
        reason,
      });
      handleClose();
    }, 1500);
  };

  const handleClose = () => {
    setReason("");
    setIsConfirmed(false);
    setIsTagging(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      {/* 카드 태깅 중 오버레이 */}
      {isTagging && (
        <div className="absolute inset-0 bg-white bg-opacity-95 flex items-center justify-center z-10">
          <div className="text-center">
            <CreditCard className="w-20 h-20 mx-auto mb-4 text-blue-600 animate-pulse" />
            <p className="text-2xl font-bold mb-2">
              카드를 태깅해주세요
            </p>
            <p className="text-gray-600 text-lg">
              폐기 처리 확정을 위해 RFID 카드를 태깅하세요
            </p>
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* 헤더 */}
        <div className="p-6 border-b-2 border-gray-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-100 rounded-lg">
              <Trash2 className="w-8 h-8 text-red-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">폐기 처리</h2>
              <p className="text-sm text-gray-600 mt-1">
                폐기할 약품 정보를 확인하세요
              </p>
            </div>
          </div>
        </div>

        {/* 약품 정보 */}
        <div className="p-6 border-b-2 border-gray-200 bg-red-50">
          <div className="flex items-start justify-between">
            <div>
              <h4 className="font-bold text-xl mb-2">
                {item.medicineName}
              </h4>
              <div className="space-y-1 text-sm">
                <div>
                  <span className="text-gray-600">잔량:</span>
                  <span className="font-semibold ml-2">
                    {item.remainingPercent}%
                  </span>
                </div>
                <div>
                  <span className="text-gray-600">
                    유효기한:
                  </span>
                  <span className="font-semibold ml-2">
                    {item.expiryDate}
                  </span>
                </div>
                {item.lotNumber && (
                  <div>
                    <span className="text-gray-600">
                      LOT 번호:
                    </span>
                    <span className="font-semibold ml-2">
                      {item.lotNumber}
                    </span>
                  </div>
                )}
              </div>
            </div>
            {item.isNarcotic && (
              <span className="px-3 py-1 bg-red-600 text-white text-xs font-bold rounded">
                향정신성의약품
              </span>
            )}
          </div>
        </div>

        {/* 내용 */}
        <div className="p-6 space-y-6">
          {/* 폐기 사유 선택 */}
          <div>
            <label className="block font-semibold text-lg mb-3">
              폐기 사유
              <span className="text-red-600 ml-1">*</span>
            </label>
            <div className="grid grid-cols-2 gap-3">
              {disposalReasons.map((r) => (
                <button
                  key={r}
                  onClick={() => setReason(r)}
                  className={`px-4 py-3 border-2 rounded-lg font-semibold transition-all ${
                    reason === r
                      ? "border-red-500 bg-red-50 text-red-700"
                      : "border-gray-300 bg-white hover:bg-gray-50"
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          {/* 향정신성의약품 경고 */}
          {item.isNarcotic && (
            <div className="p-4 bg-red-50 border-2 border-red-300 rounded-lg">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-red-800 mb-1">
                    향정신성의약품 폐기
                  </p>
                  <p className="text-sm text-red-700">
                    향정신성의약품 폐기는 별도 관리 대장에
                    기록되며, 관리자 승인이 필요합니다.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* 이중 확인 체크박스 */}
          <div className="p-4 bg-yellow-50 border-2 border-yellow-300 rounded-lg">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={isConfirmed}
                onChange={(e) =>
                  setIsConfirmed(e.target.checked)
                }
                className="w-6 h-6 rounded border-2 border-gray-300 mt-0.5 flex-shrink-0"
              />
              <div>
                <span className="font-bold text-lg block mb-1">
                  폐기 처리 확인
                </span>
                <span className="text-sm text-gray-600">
                  위 약품을 폐기 처리하는 것이 맞으며, 폐기 사유
                  및 정보를 확인했습니다.
                  <br />
                  폐기 처리는 되돌릴 수 없습니다.
                </span>
              </div>
            </label>
          </div>

          {/* 카드 태깅 안내 */}
          <div className="p-4 bg-blue-50 border-2 border-blue-200 rounded-lg">
            <div className="flex items-start gap-3">
              <CreditCard className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-blue-800 mb-1">
                  카드 태깅 필수
                </p>
                <p className="text-sm text-blue-700">
                  폐기 처리를 확정하려면 RFID 카드 태깅이
                  필요합니다.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 하단 버튼 */}
        <div className="flex gap-4 p-6 border-t-2 border-gray-200 bg-gray-50">
          <button
            onClick={handleClose}
            disabled={isTagging}
            className="flex-1 px-6 py-4 bg-white border-2 border-gray-300 rounded-lg font-bold text-lg hover:bg-gray-100 disabled:bg-gray-200"
          >
            취소
          </button>
          <button
            onClick={handleConfirm}
            disabled={!reason || !isConfirmed || isTagging}
            className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-red-600 text-white rounded-lg font-bold text-lg hover:bg-red-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            <CreditCard className="w-6 h-6" />
            카드 태깅하고 폐기
          </button>
        </div>
      </div>
    </div>
  );
}