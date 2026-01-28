import { useState } from 'react';
import { ArrowLeft, AlertCircle, Calendar, Shield, AlertTriangle } from 'lucide-react';

interface ScannedItem {
  id: string;
  medicineName: string;
  quantity: number;
  remainingPercent: number;
  expiryDate: string;
  isNarcotic: boolean;
  isExpiryWarning: boolean;
  isTemporary: boolean;
  lotNumber?: string;
  memo?: string;
  category?: string;
  storageTemp?: string;
}

interface ItemEditScreenProps {
  item: ScannedItem;
  onSave: (updatedItem: ScannedItem) => void;
  onCancel: () => void;
}

export function ItemEditScreen({ item, onSave, onCancel }: ItemEditScreenProps) {
  const [formData, setFormData] = useState({
    remainingPercent: item.remainingPercent,
    expiryDate: item.expiryDate,
    lotNumber: item.lotNumber || '',
    memo: item.memo || '',
  });

  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [showPercentKeypad, setShowPercentKeypad] = useState(false);

  const handlePercentKeypad = (num: string) => {
    if (num === 'clear') {
      setFormData({ ...formData, remainingPercent: 0 });
    } else if (num === 'backspace') {
      setFormData({ ...formData, remainingPercent: Math.floor(formData.remainingPercent / 10) });
    } else {
      const newQuantity = formData.remainingPercent * 10 + parseInt(num);
      if (newQuantity <= 9999) {
        setFormData({ ...formData, remainingPercent: newQuantity });
      }
    }
    if (errors.remainingPercent) {
      setErrors({ ...errors, remainingPercent: '' });
    }
  };

  const validate = () => {
    const newErrors: { [key: string]: string } = {};
    
    if (formData.remainingPercent <= 0) {
      newErrors.remainingPercent = '수량은 1개 이상이어야 합니다.';
    }
    
    if (!formData.expiryDate) {
      newErrors.expiryDate = '유효기한은 필수 항목입니다.';
    } else {
      const expiry = new Date(formData.expiryDate);
      const today = new Date();
      if (expiry <= today) {
        newErrors.expiryDate = '유효기한이 이미 경과했습니다.';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (validate()) {
      const updatedItem = {
        ...item,
        remainingPercent: formData.remainingPercent,
        expiryDate: formData.expiryDate,
        lotNumber: formData.lotNumber,
        memo: formData.memo,
        isModified: true,
      };
      onSave(updatedItem);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-180px)]">
      {/* 상단 헤더 */}
      <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4 mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={onCancel}
              className="p-2 hover:bg-blue-100 rounded"
            >
              <ArrowLeft className="w-6 h-6 text-blue-600" />
            </button>
            <div>
              <div className="text-sm text-gray-600 mb-1">입고 세션 진행 중</div>
              <div className="flex items-center gap-2">
                <h2 className="font-bold text-xl">{item.medicineName}</h2>
                {item.isNarcotic && (
                  <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-600 text-white text-xs font-bold rounded">
                    <Shield className="w-3 h-3" />
                    향정
                  </span>
                )}
                {item.isTemporary && (
                  <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-500 text-white text-xs font-bold rounded">
                    임시 약품
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 수정 불가 항목 표시 */}
      <div className="bg-gray-50 border-2 border-gray-200 rounded-lg p-6 mb-6">
        <h3 className="font-bold text-lg mb-4">약품 정보 (수정 불가)</h3>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <div className="text-sm text-gray-600 mb-1">약품 분류</div>
            <div className="font-semibold">{item.category || '주사제'}</div>
          </div>
          <div>
            <div className="text-sm text-gray-600 mb-1">향정 여부</div>
            <div className="font-semibold">{item.isNarcotic ? '향정신성의약품' : '일반의약품'}</div>
          </div>
          <div>
            <div className="text-sm text-gray-600 mb-1">보관 온도 기준</div>
            <div className="font-semibold">{item.storageTemp || '2~8°C'}</div>
          </div>
        </div>
        {item.isTemporary && (
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded">
            <p className="text-sm text-blue-700">
              <strong>임시 등록 약품:</strong> 약품 정보 변경은 관리자 승인 후 가능합니다.
            </p>
          </div>
        )}
      </div>

      {/* 수정 가능 항목 */}
      <div className="flex-1 overflow-y-auto mb-4">
        <h3 className="font-bold text-lg mb-4">입고 정보 수정</h3>
        <div className="space-y-6">
          {/* 잔량 */}
          <div>
            <label className="block mb-2">
              <span className="font-semibold text-lg">잔량</span>
              <span className="text-red-600 ml-1">*</span>
            </label>
            <div className="relative">
              <input
                type="text"
                value={formData.remainingPercent}
                readOnly
                onClick={() => setShowPercentKeypad(!showPercentKeypad)}
                className={`w-full px-6 py-4 border-2 rounded-lg text-2xl font-bold text-center cursor-pointer ${
                  errors.remainingPercent ? 'border-red-300 bg-red-50' : 'border-gray-300 bg-white'
                }`}
              />
              <div className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-500 text-lg">
                %
              </div>
            </div>
            {errors.remainingPercent && (
              <p className="mt-2 text-sm text-red-600">{errors.remainingPercent}</p>
            )}
            
            {/* 숫자 키패드 */}
            {showPercentKeypad && (
              <div className="mt-4 grid grid-cols-3 gap-3">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                  <button
                    key={num}
                    onClick={() => handlePercentKeypad(num.toString())}
                    className="p-4 bg-white border-2 border-gray-300 rounded-lg text-2xl font-bold hover:bg-gray-100"
                  >
                    {num}
                  </button>
                ))}
                <button
                  onClick={() => handlePercentKeypad('clear')}
                  className="p-4 bg-red-100 border-2 border-red-300 rounded-lg font-bold hover:bg-red-200"
                >
                  전체삭제
                </button>
                <button
                  onClick={() => handlePercentKeypad('0')}
                  className="p-4 bg-white border-2 border-gray-300 rounded-lg text-2xl font-bold hover:bg-gray-100"
                >
                  0
                </button>
                <button
                  onClick={() => handlePercentKeypad('backspace')}
                  className="p-4 bg-gray-200 border-2 border-gray-300 rounded-lg font-bold hover:bg-gray-300"
                >
                  ← 삭제
                </button>
              </div>
            )}
          </div>

          {/* 유효기한 */}
          <div>
            <label className="block mb-2">
              <span className="font-semibold text-lg">유효기한</span>
            </label>
            <div className="flex items-center gap-2 px-4 py-3 bg-gray-100 border-2 border-gray-300 rounded-lg text-lg font-semibold">
              <Calendar className="w-5 h-5 text-gray-600" />
              {formData.expiryDate}
            </div>
          </div>
        </div>

        {/* 숫자 키패드 */}
      </div>

      {/* 주의 문구 */}
      <div className="mb-4">
        <div className="bg-yellow-50 border-2 border-yellow-300 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
            <p className="font-semibold text-yellow-800">
              이 수정 내용은 입고 확정 전까지 임시 상태입니다.
            </p>
          </div>
        </div>
      </div>

      {/* 하단 고정 버튼 */}
      <div className="bg-white border-t-2 border-gray-200 pt-4 flex gap-4">
        <button
          onClick={onCancel}
          className="flex-1 px-6 py-4 bg-white border-2 border-gray-300 rounded-lg font-bold text-lg hover:bg-gray-100"
        >
          취소
        </button>
        <button
          onClick={handleSave}
          className="flex-1 px-6 py-4 bg-blue-600 text-white rounded-lg font-bold text-lg hover:bg-blue-700"
        >
          저장
        </button>
      </div>
    </div>
  );
}