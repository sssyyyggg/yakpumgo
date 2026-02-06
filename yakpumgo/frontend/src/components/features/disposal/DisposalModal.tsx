import { useState } from 'react';
import { X, AlertCircle, Trash2, CreditCard } from 'lucide-react';
import { formatDateToYyyyMmDd } from '@/components/common/ui/utils';

interface ScannedItem {
  id: string;
  medicineName: string;
  quantity: number;
  remainingPercent: number;
  expiryDate: string;
  isNarcotic: boolean;
  lotNumber?: string;
}

interface DisposalModalProps {
  isOpen: boolean;
  item: ScannedItem | null;
  onClose: () => void;
  onConfirm: (disposalData: DisposalData) => void;
}

interface DisposalData {
  reason: string;
  memo: string;
  confirmed: boolean;
}

export function DisposalModal({ isOpen, item, onClose, onConfirm }: DisposalModalProps) {
  const [formData, setFormData] = useState<DisposalData>({
    reason: '',
    memo: '',
    confirmed: false,
  });

  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isTagging, setIsTagging] = useState(false);

  const disposalReasons = [
    '유효기한 경과',
    '외관 이상',
    '포장 훼손',
    '온도 이탈',
    '기타',
  ];

  if (!isOpen || !item) return null;

  const handleChange = (field: keyof DisposalData, value: any) => {
    setFormData({ ...formData, [field]: value });
    if (errors[field]) {
      setErrors({ ...errors, [field]: '' });
    }
  };

  const validate = () => {
    const newErrors: { [key: string]: string } = {};
    
    if (!formData.reason) {
      newErrors.reason = '폐기 사유를 선택해주세요.';
    }
    
    if (!formData.confirmed) {
      newErrors.confirmed = '폐기 확인 체크를 해주세요.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleConfirm = () => {
    if (validate()) {
      setIsTagging(true);
      // 카드 태깅 시뮬레이션
      setTimeout(() => {
        onConfirm(formData);
        setFormData({
          reason: '',
          memo: '',
          confirmed: false,
        });
        setErrors({});
        setIsTagging(false);
      }, 1500);
    }
  };

  const handleCancel = () => {
    setFormData({
      reason: '',
      memo: '',
      confirmed: false,
    });
    setErrors({});
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* 헤더 */}
        <div className="flex items-center justify-between p-6 border-b-2 border-gray-200">
          <div className="flex items-center gap-3">
            <div className="p-2 mac-tint-red rounded-lg">
              <Trash2 className="w-6 h-6 mac-text-red" />
            </div>
            <h2 className="text-2xl font-bold">폐기 처리</h2>
          </div>
          <button
            onClick={handleCancel}
            className="p-2  rounded"
            disabled={isTagging}
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* 카드 태깅 중 오버레이 */}
        {isTagging && (
          <div className="absolute inset-0 bg-white bg-opacity-95 flex items-center justify-center z-10 rounded-lg">
            <div className="text-center">
              <CreditCard className="w-16 h-16 mx-auto mb-4 mac-text-blue animate-pulse" />
              <p className="text-xl font-bold mb-2">카드를 태깅해주세요</p>
              <p className="text-gray-600">처리자 인증을 위해 RFID 카드를 태깅하세요</p>
            </div>
          </div>
        )}

        {/* 약품 정보 */}
        <div className="p-6 mac-tint-red border-b-2 mac-border-red">
          <h3 className="font-bold text-lg mb-3">폐기 대상 약품</h3>
          <div className="bg-white border-2 mac-border-red rounded-lg p-4">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h4 className="font-bold text-xl mb-2">{item.medicineName}</h4>
                <div className="space-y-1 text-sm">
                  <div>
                    <span className="text-gray-600">잔량:</span>
                    <span className="font-semibold ml-2">{item.remainingPercent}%</span>
                  </div>
                  <div>
                    <span className="text-gray-600">유효기한:</span>
                    <span className="font-semibold ml-2 mac-text-red">{formatDateToYyyyMmDd(item.expiryDate)} (경과)</span>
                  </div>
                  {item.lotNumber && (
                    <div>
                      <span className="text-gray-600">LOT 번호:</span>
                      <span className="font-semibold ml-2">{item.lotNumber}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className="flex items-start gap-2 p-3 mac-tint-red border mac-border-red rounded">
              <AlertCircle className="w-5 h-5 mac-text-red flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-800">
                <strong>유효기한 경과:</strong> 이 약품은 유효기한이 경과하여 즉시 폐기 처리가 필요합니다.
              </p>
            </div>
          </div>
        </div>

        {/* 입력 폼 */}
        <div className="p-6 space-y-6">
          {/* 폐기 사유 */}
          <div>
            <label className="block mb-2">
              <span className="font-semibold text-lg">폐기 사유</span>
              <span className="mac-text-red ml-1">*</span>
            </label>
            <select
              value={formData.reason}
              onChange={(e) => handleChange('reason', e.target.value)}
              className={`w-full px-4 py-3 border-2 rounded-lg text-lg ${
                errors.reason ? 'mac-border-red mac-tint-red' : 'border-gray-300'
              }`}
            >
              <option value="">사유 선택</option>
              {disposalReasons.map((reason) => (
                <option key={reason} value={reason}>
                  {reason}
                </option>
              ))}
            </select>
            {errors.reason && (
              <p className="mt-2 text-sm mac-text-red">{errors.reason}</p>
            )}
          </div>

          {/* 추가 메모 */}
          <div>
            <label className="block mb-2">
              <span className="font-semibold text-lg">추가 메모</span>
              <span className="text-gray-500 text-sm ml-2">(선택)</span>
            </label>
            <textarea
              value={formData.memo}
              onChange={(e) => handleChange('memo', e.target.value)}
              placeholder="폐기 처리와 관련된 추가 사항을 입력하세요"
              rows={4}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg text-lg"
            />
          </div>

          {/* 확인 체크박스 */}
          <div>
            <label
              className={`flex items-start gap-3 cursor-pointer p-4 border-2 rounded-lg ${
                errors.confirmed ? 'mac-border-red mac-tint-red' : 'border-gray-300 bg-gray-50'
              }`}
            >
              <input
                type="checkbox"
                checked={formData.confirmed}
                onChange={(e) => handleChange('confirmed', e.target.checked)}
                className="w-6 h-6 rounded border-2 border-gray-300 mt-0.5 flex-shrink-0"
              />
              <span className="font-semibold text-lg">
                해당 약품은 폐기 대상임을 확인했습니다
              </span>
            </label>
            {errors.confirmed && (
              <p className="mt-2 text-sm mac-text-red">{errors.confirmed}</p>
            )}
          </div>
        </div>

        {/* 안내 문구 */}
        <div className="px-6 pb-6">
          <div className="mac-tint-yellow border-2 mac-border-yellow rounded-lg p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 mac-text-yellow flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-yellow-800 mb-1">
                  폐기 처리 후 카드 태깅이 필요합니다
                </p>
                <p className="text-sm mac-text-yellow">
                  폐기 확정 버튼 클릭 후 RFID 카드를 태깅하여 처리자를 인증해주세요.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 하단 버튼 */}
        <div className="flex gap-4 p-6 border-t-2 border-gray-200 bg-gray-50">
          <button
            onClick={handleCancel}
            disabled={isTagging}
            className="flex-1 px-6 py-4 bg-white border-2 border-gray-300 rounded-lg font-bold text-lg  disabled:bg-gray-200 disabled:cursor-not-allowed"
          >
            취소
          </button>
          <button
            onClick={handleConfirm}
            disabled={isTagging}
            className="flex-1 px-6 py-4 mac-solid-red text-white rounded-lg font-bold text-lg  disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            폐기 확정
          </button>
        </div>
      </div>
    </div>
  );
}