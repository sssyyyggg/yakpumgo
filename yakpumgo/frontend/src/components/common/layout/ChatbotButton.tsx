import { useState } from 'react';
import { Mic, X, MicOff } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export function ChatbotButton() {
  const [isOpen, setIsOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');

  const handleMicClick = () => {
    if (isListening) {
      // 녹음 중지
      setIsListening(false);
      // 여기서 실제 STT 중지 로직
    } else {
      // 녹음 시작
      setIsListening(true);
      setTranscript('');
      // 여기서 실제 STT 시작 로직
      
      // 시뮬레이션: 3초 후 자동으로 텍스트 표시
      setTimeout(() => {
        setTranscript('유효기한 임박한 약품이 몇 개인가요?');
        setIsListening(false);
      }, 3000);
    }
  };

  return (
    <>
      {/* 챗봇 플로팅 버튼 */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 p-4 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 z-50"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
      >
        {isOpen ? (
          <X className="w-7 h-7" />
        ) : (
          <Mic className="w-7 h-7" />
        )}
      </motion.button>

      {/* 챗봇 창 */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-24 right-6 w-96 h-[500px] bg-white rounded-lg shadow-2xl border-2 border-gray-300 z-50 flex flex-col"
          >
            {/* 헤더 */}
            <div className="bg-blue-600 text-white p-4 rounded-t-lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Mic className="w-6 h-6" />
                  <div>
                    <h3 className="font-bold text-lg">음성 도우미</h3>
                    <p className="text-xs text-blue-100">음성으로 질문하세요</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1 hover:bg-blue-700 rounded"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* 메시지 영역 */}
            <div className="flex-1 p-4 overflow-y-auto bg-gray-50">
              <div className="space-y-3">
                {/* 봇 메시지 */}
                <div className="flex items-start gap-2">
                  <div className="p-2 bg-blue-600 rounded-full flex-shrink-0">
                    <Mic className="w-4 h-4 text-white" />
                  </div>
                  <div className="bg-white border-2 border-gray-200 rounded-lg p-3 max-w-[80%]">
                    <p className="text-sm">
                      안녕하세요! 스마트 약품 냉장고 음성 도우미입니다.
                    </p>
                    <p className="text-sm mt-2">
                      아래 마이크 버튼을 눌러 음성으로 질문해주세요:
                    </p>
                    <ul className="text-sm mt-2 space-y-1 text-gray-700">
                      <li>• 약품 재고 확인</li>
                      <li>• 입출고 방법 안내</li>
                      <li>• 온도 알림 설명</li>
                      <li>• 향정 약품 관리 방법</li>
                      <li>• 시스템 사용 가이드</li>
                    </ul>
                  </div>
                </div>

                {/* 사용자 음성 인식 결과 */}
                {transcript && (
                  <div className="flex items-start gap-2 justify-end">
                    <div className="bg-blue-100 border-2 border-blue-300 rounded-lg p-3 max-w-[80%]">
                      <p className="text-sm font-semibold text-blue-900">{transcript}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* 음성 입력 영역 */}
            <div className="p-6 border-t-2 border-gray-200 bg-white rounded-b-lg">
              <div className="flex flex-col items-center">
                {/* 마이크 버튼 */}
                <motion.button
                  onClick={handleMicClick}
                  className={`relative w-20 h-20 rounded-full flex items-center justify-center transition-all ${
                    isListening 
                      ? 'bg-red-600 hover:bg-red-700' 
                      : 'bg-blue-600 hover:bg-blue-700'
                  }`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {/* 음성 인식 중 펄스 애니메이션 */}
                  {isListening && (
                    <>
                      <motion.div
                        className="absolute inset-0 rounded-full bg-red-400"
                        animate={{
                          scale: [1, 1.3, 1],
                          opacity: [0.7, 0, 0.7],
                        }}
                        transition={{
                          duration: 1.5,
                          repeat: Infinity,
                          ease: "easeInOut",
                        }}
                      />
                      <motion.div
                        className="absolute inset-0 rounded-full bg-red-400"
                        animate={{
                          scale: [1, 1.5, 1],
                          opacity: [0.5, 0, 0.5],
                        }}
                        transition={{
                          duration: 1.5,
                          repeat: Infinity,
                          ease: "easeInOut",
                          delay: 0.3,
                        }}
                      />
                    </>
                  )}
                  
                  {isListening ? (
                    <MicOff className="w-10 h-10 text-white relative z-10" />
                  ) : (
                    <Mic className="w-10 h-10 text-white relative z-10" />
                  )}
                </motion.button>

                {/* 상태 텍스트 */}
                <div className="mt-4 text-center">
                  {isListening ? (
                    <div>
                      <p className="font-bold text-red-600">🎤 듣고 있습니다...</p>
                      <p className="text-xs text-gray-500 mt-1">말씀하세요</p>
                    </div>
                  ) : (
                    <div>
                      <p className="font-bold text-gray-700">마이크를 눌러 질문하세요</p>
                      <p className="text-xs text-gray-500 mt-1">버튼을 눌러 음성 입력 시작</p>
                    </div>
                  )}
                </div>
              </div>

              <p className="text-xs text-gray-500 mt-4 text-center">
                음성 도우미는 시스템 사용 안내만 제공하며,<br/>
                실제 약품 처방은 의료진과 상담하세요.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}