import { useState } from 'react';
import { AlertTriangle, Package } from 'lucide-react';

interface MedicineItem {
  id: string;
  medicineName: string;
  remainingPercent: number;
  expiryDate: string;
  lotNumber?: string;
}

interface PartialUseModalProps {
  isOpen: boolean;
  item: MedicineItem | null;
  onClose: () => void;
  onConfirm: (data: any) => void;
}

export function PartialUseModal({ isOpen, item, onClose, onConfirm }: PartialUseModalProps) {
  const [useType, setUseType] = useState<'full' | 'partial'>('full');
  const [dispensedPercent, setDispensedPercent] = useState(0);
  const [showKeypad, setShowKeypad] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen || !item) return null;

  const remainingPercent = item.remainingPercent - dispensedPercent;

  const handleKeypad = (num: string) => {
    if (num === 'clear') {
      setDispensedPercent(0);
    } else if (num === 'backspace') {
      setDispensedPercent(Math.floor(dispensedPercent / 10));
    } else {
      const newPercent = dispensedPercent * 10 + parseInt(num);
      if (newPercent <= item.remainingPercent) {
        setDispensedPercent(newPercent);
      }
    }
    setError('');
  };

  const handleConfirm = () => {
    if (useType === 'partial') {
      if (dispensedPercent <= 0) {
        setError('출고량을 입력해주세요.');
        return;
      }
      if (dispensedPercent > item.remainingPercent) {
        setError(`출고량은 잔량(${item.remainingPercent}%)을 초과할 수 없습니다.`);
        return;
      }
    }

    onConfirm({
      isFullyDispensed: useType === 'full',
      dispensedPercent: useType === 'full' ? item.remainingPercent : dispensedPercent,
      remainingPercent: useType === 'full' ? 0 : remainingPercent,
    });

    // 초기화
    setUseType('full');
    setDispensedPercent(0);
    setShowKeypad(false);
    setError('');
  };

  const handleClose = () => {
    setUseType('full');
    setDispensedPercent(0);
    setShowKeypad(false);
    setError('');
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* 헤더 */}
        <div className="p-6 border-b-2 border-gray-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Package className="w-8 h-8 text-blue-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">출고 처리</h2>
              <p className="text-sm text-gray-600 mt-1">출고 유형을 선택하세요</p>
            </div>
          </div>
        </div>

        {/* 약품 정보 */}
        <div className="p-6 border-b-2 border-gray-200 bg-gray-50">
          <div className="flex items-start justify-between">
            <div>
              <h4 className="font-bold text-xl mb-2">{item.medicineName}</h4>
              <div className="space-y-1 text-sm">
                <div>
                  <span className="text-gray-600">현재 잔량:</span>
                  <span className="font-semibold ml-2 text-blue-600">{item.remainingPercent}%</span>
                </div>
                <div>
                  <span className="text-gray-600">유효기한:</span>
                  <span className="font-semibold ml-2">{item.expiryDate}</span>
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
        </div>

        {/* 내용 */}
        <div className="p-6 space-y-6">
          {/* 출고 유형 선택 */}
          <div>
            <label className="block font-semibold text-lg mb-3">출고 유형</label>
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => {
                  setUseType('full');
                  setDispensedPercent(0);
                  setShowKeypad(false);
                  setError('');
                }}
                className={`p-4 border-2 rounded-lg font-semibold text-lg transition-all ${
                  useType === 'full'
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-300 bg-white hover:bg-gray-50'
                }`}
              >
                전량 출고
              </button>
              <button
                onClick={() => {
                  setUseType('partial');
                  setShowKeypad(true);
                }}
                className={`p-4 border-2 rounded-lg font-semibold text-lg transition-all ${
                  useType === 'partial'
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-300 bg-white hover:bg-gray-50'
                }`}
              >
                일부 사용
              </button>
            </div>
          </div>

          {/* 일부 사용 입력 */}
          {useType === 'partial' && (
            <div>
              <label className="block font-semibold text-lg mb-3">
                출고량 (%)
                <span className="text-red-600 ml-1">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={dispensedPercent}
                  readOnly
                  onClick={() => setShowKeypad(true)}
                  className={`w-full px-6 py-4 border-2 rounded-lg text-2xl font-bold text-center cursor-pointer ${
                    error ? 'border-red-300 bg-red-50' : 'border-gray-300 bg-white'
                  }`}
                />
                <div className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-500 text-lg">
                  %
                </div>
              </div>
              {error && <p className="mt-2 text-sm text-red-600">{error}</p>}

              {/* 남은 잔량 표시 */}
              {dispensedPercent > 0 && (
                <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded">
                  <div className="text-sm text-blue-800">
                    <span className="font-semibold">출고 후 남은 잔량:</span>
                    <span className="ml-2 text-lg font-bold">{remainingPercent}%</span>
                  </div>
                </div>
              )}

              {/* 숫자 키패드 */}
              {showKeypad && (
                <div className="mt-4 grid grid-cols-3 gap-3">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                    <button
                      key={num}
                      onClick={() => handleKeypad(num.toString())}
                      className="p-4 bg-white border-2 border-gray-300 rounded-lg text-2xl font-bold hover:bg-gray-100"
                    >
                      {num}
                    </button>
                  ))}
                  <button
                    onClick={() => handleKeypad('clear')}
                    className="p-4 bg-red-100 border-2 border-red-300 rounded-lg font-bold hover:bg-red-200"
                  >
                    전체삭제
                  </button>
                  <button
                    onClick={() => handleKeypad('0')}
                    className="p-4 bg-white border-2 border-gray-300 rounded-lg text-2xl font-bold hover:bg-gray-100"
                  >
                    0
                  </button>
                  <button
                    onClick={() => handleKeypad('backspace')}
                    className="p-4 bg-gray-200 border-2 border-gray-300 rounded-lg font-bold hover:bg-gray-300"
                  >
                    ← 삭제
                  </button>
                </div>
              )}
            </div>
          )}

          {/* 주의 문구 */}
          {useType === 'partial' && (
            <div className="p-4 bg-yellow-50 border-2 border-yellow-300 rounded-lg">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-yellow-800 mb-1">개봉 약품 주의</p>
                  <p className="text-sm text-yellow-700">
                    개봉 약품은 별도 관리 대상입니다. 출고 후 자동으로 '개봉됨' 플래그가 표시됩니다.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 하단 버튼 */}
        <div className="flex gap-4 p-6 border-t-2 border-gray-200 bg-gray-50">
          <button
            onClick={handleClose}
            className="flex-1 px-6 py-4 bg-white border-2 border-gray-300 rounded-lg font-bold text-lg hover:bg-gray-100"
          >
            취소
          </button>
          <button
            onClick={handleConfirm}
            className="flex-1 px-6 py-4 bg-green-600 text-white rounded-lg font-bold text-lg hover:bg-green-700"
          >
            출고 확정
          </button>
        </div>
      </div>
    </div>
  );
}
