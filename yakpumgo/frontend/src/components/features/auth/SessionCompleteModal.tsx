/* 사용하지 않지만 일단 냅두는 컴포넌트 나중에 지워도 됨 */
import { CheckCircle } from 'lucide-react';

interface SessionCompleteModalProps {
  isOpen: boolean;
  sessionType: '입고' | '출고';
  onContinue: (continueSession: boolean) => void;
  onComplete: () => void;
}

export function SessionCompleteModal({ isOpen, sessionType, onContinue, onComplete }: SessionCompleteModalProps) {
  if (!isOpen) return null;

  const handleContinue = () => {
    onContinue(true);
  };

  const handleComplete = () => {
    onContinue(false);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-lg">
        {/* 헤더 */}
        <div className="p-6 border-b-2 border-gray-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">{sessionType} 세션 완료</h2>
              <p className="text-sm text-gray-600 mt-1">세션이 성공적으로 커밋되었습니다</p>
            </div>
          </div>
        </div>

        {/* 내용 */}
        <div className="p-6">
          <p className="text-lg mb-6">
            업무를 계속 진행하시겠습니까?
          </p>
          <div className="space-y-3">
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="font-semibold text-blue-800 mb-1">업무 계속 진행</p>
              <p className="text-sm text-blue-700">홈 화면으로 이동하여 다른 업무를 시작합니다.</p>
            </div>
            <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
              <p className="font-semibold text-gray-800 mb-1">업무 완료</p>
              <p className="text-sm text-gray-700">카드 태깅 화면으로 돌아갑니다.</p>
            </div>
          </div>
        </div>

        {/* 버튼 */}
        <div className="flex gap-4">
          <button
            onClick={handleComplete}
            className="flex-1 px-6 py-4 bg-white border-2 border-gray-300 rounded-lg font-bold text-lg hover:bg-gray-100"
          >
            업무 완료
          </button>
          <button
            onClick={handleContinue}
            className="flex-1 px-6 py-4 bg-blue-600 text-white rounded-lg font-bold text-lg hover:bg-blue-700"
          >
            계속 진행
          </button>
        </div>
      </div>
    </div>
  );
}