import { ArrowLeft, Check, QrCode, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { BarcodeScannerPanel } from '@/components/common/barcode/BarcodeScannerPanel';
import { useBarcodeScanner } from '@/providers/BarcodeScannerProvider';

export function DispensingScreen() {
  const navigate = useNavigate();
  const { codes, forgetCode } = useBarcodeScanner();

  const handleBack = () => {
    if (codes.length > 0) {
      const confirmed = window.confirm('스캔한 목록이 있습니다. 메인으로 이동할까요?');
      if (!confirmed) return;
    }
    navigate('/');
  };

  const handleConfirm = () => {
    if (codes.length === 0) {
      alert('스캔된 바코드가 없습니다.');
      return;
    }
    navigate('/');
  };

  return (
    <div className="flex flex-col h-[calc(100vh-180px)]">
      <div className="bg-green-50 border-2 border-green-200 rounded-lg p-4 mb-6">
        <div className="flex items-center gap-4">
          <button
            onClick={handleBack}
            className="p-3 bg-white border-2 border-gray-300 rounded-lg hover:bg-gray-100 hover:border-gray-400 transition-colors"
          >
            <ArrowLeft className="w-6 h-6 text-gray-700" />
          </button>
          <div className="flex items-center justify-between flex-1">
            <div>
              <div className="text-sm text-gray-600 mb-1">진행 중인 작업</div>
              <div className="font-bold text-lg">출고 스캔</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{codes.length}건</div>
              <div className="text-xs text-gray-600">인식 완료</div>
            </div>
          </div>
        </div>
      </div>

      <div className="mb-6">
        <BarcodeScannerPanel title="출고 바코드 스캔" />
      </div>

      <div className="flex-1 overflow-y-auto mb-4">
        {codes.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center text-gray-400 py-12">
            <QrCode className="w-16 h-16 mb-4" />
            <p className="text-lg font-semibold">바코드를 스캔해 주세요</p>
            <p className="text-sm">인식된 바코드가 목록에 표시됩니다.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {codes.map((code) => (
              <div
                key={code}
                className="bg-white border-2 border-gray-200 rounded-lg p-3 flex flex-col justify-between shadow-sm"
              >
                <div>
                  <div className="text-xs text-gray-500 mb-1">바코드 번호</div>
                  <div className="font-bold text-base break-all">{code}</div>
                  <div className="text-xs text-gray-500 mt-2">약품 정보 로딩 중...</div>
                </div>
                <button
                  onClick={() => forgetCode(code)}
                  className="mt-3 flex items-center justify-center gap-1 px-2 py-1.5 bg-gray-100 hover:bg-gray-200 rounded text-sm font-semibold text-gray-700"
                >
                  <Trash2 className="w-4 h-4" />
                  삭제
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white border-t-2 border-gray-200 pt-4">
        <button
          onClick={handleConfirm}
          disabled={codes.length === 0}
          className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-green-600 hover:bg-green-700 text-white rounded-lg font-bold text-lg disabled:bg-gray-300 disabled:cursor-not-allowed"
        >
          <Check className="w-6 h-6" />
          출고 확정 ({codes.length}건)
        </button>
      </div>
    </div>
  );
}
