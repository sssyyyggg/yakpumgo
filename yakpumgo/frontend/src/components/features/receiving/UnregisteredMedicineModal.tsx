import { useState } from 'react';
import { X, AlertCircle } from 'lucide-react';

interface UnregisteredMedicineModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: MedicineData) => void;
}

interface MedicineData {
  tempName: string;
  category: string;
  isNarcotic: boolean;
  isLightSensitive: boolean;
  storageMinTemp: string;
  storageMaxTemp: string;
}

export function UnregisteredMedicineModal({ isOpen, onClose, onSubmit }: UnregisteredMedicineModalProps) {
  const [formData, setFormData] = useState<MedicineData>({
    tempName: '',
    category: '',
    isNarcotic: false,
    isLightSensitive: false,
    storageMinTemp: '2',
    storageMaxTemp: '8',
  });

  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const categories = [
    '해열진통제',
    '항생제',
    '소화제',
    '심혈관계약',
    '호흡기계약',
    '주사제',
    '외용제',
    '기타',
  ];

  if (!isOpen) return null;

  const handleChange = (field: keyof MedicineData, value: any) => {
    setFormData({ ...formData, [field]: value });
    // 에러 제거
    if (errors[field]) {
      setErrors({ ...errors, [field]: '' });
    }
  };

  const validate = () => {
    const newErrors: { [key: string]: string } = {};
    
    if (!formData.tempName.trim()) {
      newErrors.tempName = '임시 약품명은 필수 항목입니다.';
    }
    
    if (!formData.category) {
      newErrors.category = '분류를 선택해주세요.';
    }

    const minTemp = parseFloat(formData.storageMinTemp);
    const maxTemp = parseFloat(formData.storageMaxTemp);
    
    if (isNaN(minTemp) || isNaN(maxTemp)) {
      newErrors.temp = '온도는 숫자로 입력해주세요.';
    } else if (minTemp >= maxTemp) {
      newErrors.temp = '최소 온도는 최대 온도보다 낮아야 합니다.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (validate()) {
      onSubmit(formData);
      // 폼 초기화
      setFormData({
        tempName: '',
        category: '',
        isNarcotic: false,
        isLightSensitive: false,
        storageMinTemp: '2',
        storageMaxTemp: '8',
      });
      setErrors({});
      onClose();
    }
  };

  const handleCancel = () => {
    setFormData({
      tempName: '',
      category: '',
      isNarcotic: false,
      isLightSensitive: false,
      storageMinTemp: '2',
      storageMaxTemp: '8',
    });
    setErrors({});
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* 헤더 */}
        <div className="flex items-center justify-between p-6 border-b-2 border-gray-200">
          <h2 className="text-2xl font-bold">리스트에 없는 약품 등록</h2>
          <button
            onClick={handleCancel}
            className="p-2 hover:bg-gray-100 rounded"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* 안내 문구 */}
        <div className="p-6 bg-blue-50 border-b-2 border-blue-200">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-6 h-6 text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-lg mb-2">리스트에 없는 약품입니다. 임시 등록이 필요합니다.</p>
              <p className="text-sm text-gray-700">
                임시 등록 후 입고를 진행할 수 있습니다. 정확한 정보를 입력해주세요.
              </p>
            </div>
          </div>
        </div>

        {/* 입력 폼 */}
        <div className="p-6 space-y-6">
          {/* 임시 약품명 */}
          <div>
            <label className="block mb-2">
              <span className="font-semibold text-lg">임시 약품명</span>
              <span className="text-red-600 ml-1">*</span>
            </label>
            <input
              type="text"
              value={formData.tempName}
              onChange={(e) => handleChange('tempName', e.target.value)}
              placeholder="약품명을 입력하세요"
              className={`w-full px-4 py-3 border-2 rounded-lg text-lg ${
                errors.tempName ? 'border-red-300 bg-red-50' : 'border-gray-300'
              }`}
            />
            {errors.tempName && (
              <p className="mt-2 text-sm text-red-600">{errors.tempName}</p>
            )}
          </div>

          {/* 분류 */}
          <div>
            <label className="block mb-2">
              <span className="font-semibold text-lg">분류</span>
              <span className="text-red-600 ml-1">*</span>
            </label>
            <select
              value={formData.category}
              onChange={(e) => handleChange('category', e.target.value)}
              className={`w-full px-4 py-3 border-2 rounded-lg text-lg ${
                errors.category ? 'border-red-300 bg-red-50' : 'border-gray-300'
              }`}
            >
              <option value="">분류 선택</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            {errors.category && (
              <p className="mt-2 text-sm text-red-600">{errors.category}</p>
            )}
          </div>

          {/* 향정 여부 */}
          <div>
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.isNarcotic}
                onChange={(e) => handleChange('isNarcotic', e.target.checked)}
                className="w-6 h-6 rounded border-2 border-gray-300"
              />
              <span className="font-semibold text-lg">향정신성의약품</span>
            </label>
            <p className="mt-2 ml-9 text-sm text-gray-600">
              마약류 관리에 관한 법률에 따른 향정신성의약품인 경우 체크하세요.
            </p>
          </div>

          {/* 차광 여부 */}
          <div>
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.isLightSensitive}
                onChange={(e) => handleChange('isLightSensitive', e.target.checked)}
                className="w-6 h-6 rounded border-2 border-gray-300"
              />
              <span className="font-semibold text-lg">차광 보관 필요</span>
            </label>
            <p className="mt-2 ml-9 text-sm text-gray-600">
              빛에 민감하여 차광 보관이 필요한 경우 체크하세요.
            </p>
          </div>

          {/* 보관 온도 범위 */}
          <div>
            <label className="block mb-2">
              <span className="font-semibold text-lg">보관 온도 범위</span>
            </label>
            <div className="flex items-center gap-4">
              <div className="flex-1">
                <input
                  type="number"
                  value={formData.storageMinTemp}
                  onChange={(e) => handleChange('storageMinTemp', e.target.value)}
                  placeholder="최소 온도"
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg text-lg"
                />
              </div>
              <span className="text-gray-500 font-semibold">~</span>
              <div className="flex-1">
                <input
                  type="number"
                  value={formData.storageMaxTemp}
                  onChange={(e) => handleChange('storageMaxTemp', e.target.value)}
                  placeholder="최대 온도"
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg text-lg"
                />
              </div>
              <span className="text-gray-600 font-semibold">°C</span>
            </div>
            {errors.temp && (
              <p className="mt-2 text-sm text-red-600">{errors.temp}</p>
            )}
            <p className="mt-2 text-sm text-gray-600">
              냉장 보관 약품의 일반적인 온도 범위는 2~8°C입니다.
            </p>
          </div>
        </div>

        {/* 주의 문구 */}
        <div className="px-6 pb-6">
          <div className="bg-yellow-50 border-2 border-yellow-300 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
              <p className="font-semibold text-yellow-800">
                임시 등록 약품은 관리자 승인 대상입니다.
              </p>
            </div>
          </div>
        </div>

        {/* 하단 버튼 */}
        <div className="flex gap-4 p-6 border-t-2 border-gray-200 bg-gray-50">
          <button
            onClick={handleCancel}
            className="flex-1 px-6 py-4 bg-white border-2 border-gray-300 rounded-lg font-bold text-lg hover:bg-gray-100"
          >
            취소
          </button>
          <button
            onClick={handleSubmit}
            className="flex-1 px-6 py-4 bg-blue-600 text-white rounded-lg font-bold text-lg hover:bg-blue-700"
          >
            임시 등록
          </button>
        </div>
      </div>
    </div>
  );
}
