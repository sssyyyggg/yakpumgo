import { useState } from 'react';
import { ClipboardCheck, CheckCircle } from 'lucide-react';
import { BarcodeScannerPanel } from '@/components/common/barcode/BarcodeScannerPanel';
import { useBarcodeScanner } from '@/providers/BarcodeScannerProvider';

type ScreenState = 'start' | 'scanning' | 'result';

interface DailyInventoryScreenProps {
  onNavigateHome?: () => void;
  onNavigateMain?: () => void;
  onNavigateToReceiving?: () => void;
  onNavigateToDispensing?: () => void;
  onNavigateToInventory?: () => void;
}

export function DailyInventoryScreen({ onNavigateToInventory }: DailyInventoryScreenProps = {}) {
  const [screenState, setScreenState] = useState<ScreenState>('start');
  const { codes, forgetCode, clearCodes } = useBarcodeScanner();

  const handleStartAudit = () => {
    clearCodes();
    setScreenState('scanning');
  };

  const handleCompleteAudit = () => {
    setScreenState('result');
  };

  const handleFinish = () => {
    onNavigateToInventory?.();
  };

  if (screenState === 'start') {
    return (
      <div className="flex flex-col h-[calc(100vh-180px)]">
        <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-8 mb-6">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-blue-600 rounded-lg">
              <ClipboardCheck className="w-12 h-12 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-2xl mb-1">전수 조사</h2>
              <p className="text-gray-600">창고 내 모든 약품을 스캔합니다.</p>
            </div>
          </div>
          <div className="bg-white border-2 border-gray-200 rounded-lg p-6">
            <p className="text-gray-700 mb-4">진행 순서</p>
            <ol className="list-decimal list-inside text-sm text-gray-600 space-y-1">
              <li>웹소켓 연결 후 스캔 시작</li>
              <li>바코드 인식 목록 확인</li>
              <li>스캔 완료 후 조사 완료</li>
            </ol>
          </div>
        </div>
        <button
          onClick={handleStartAudit}
          className="w-full flex items-center justify-center gap-3 px-8 py-5 bg-blue-600 text-white rounded-lg font-bold text-xl hover:bg-blue-700"
        >
          <ClipboardCheck className="w-8 h-8" />
          조사 시작
        </button>
      </div>
    );
  }

  if (screenState === 'scanning') {
    return (
      <div className="flex flex-col h-[calc(100vh-180px)]">
        <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-gray-600 mb-1">진행 중인 작업</div>
              <div className="font-bold text-lg">전수 조사</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{codes.length}</div>
              <div className="text-xs text-gray-600">스캔 완료</div>
            </div>
          </div>
        </div>

        <div className="mb-6">
          <BarcodeScannerPanel title="전수조사 바코드 스캔" />
        </div>

        <div className="flex-1 overflow-y-auto mb-4">
          {codes.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              아직 인식된 바코드가 없습니다.
            </div>
          ) : (
            <div className="space-y-2">
              {codes.map((code) => (
                <div
                  key={code}
                  className="bg-white border-2 border-gray-200 rounded-lg p-4 flex items-center justify-between"
                >
                  <div>
                    <div className="text-xs text-gray-500">바코드 번호</div>
                    <div className="font-semibold text-gray-800 break-all">{code}</div>
                    <div className="text-xs text-gray-500 mt-1">약품 정보 로딩 중...</div>
                  </div>
                  <button
                    onClick={() => forgetCode(code)}
                    className="px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded text-sm font-semibold"
                  >
                    삭제
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border-t-2 border-gray-200 pt-4">
          <button
            onClick={handleCompleteAudit}
            disabled={codes.length === 0}
            className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-blue-600 text-white rounded-lg font-bold text-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            조사 완료 ({codes.length}건)
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-180px)]">
      <div className="bg-white border-2 border-gray-200 rounded-lg p-8 text-center">
        <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
        <h2 className="text-2xl font-bold mb-2">전수 조사 완료</h2>
        <p className="text-gray-600">총 {codes.length}건의 바코드가 인식되었습니다.</p>
      </div>
      <div className="mt-6">
        <button
          onClick={handleFinish}
          className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-blue-600 text-white rounded-lg font-bold text-lg hover:bg-blue-700"
        >
          확인
        </button>
      </div>
    </div>
  );
}
