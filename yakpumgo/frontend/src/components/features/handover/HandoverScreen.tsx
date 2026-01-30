import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/providers/AuthProvider'; // useAuth 임포트
import { Users, Calendar, ChevronRight, X, Package, AlertTriangle, CheckCircle, Shield, ArrowLeft, ChevronsRight } from 'lucide-react';

interface HandoverItem {
  medicineId: string;
  medicineName: string;
  lotNumber: string;
  quantity: number;
  location: string;
  isNarcotic?: boolean;
}

interface HandoverRecord {
  id: string;
  date: string;
  time: string;
  handoverFrom: string;
  handoverTo: string;
  shift: string;
  totalItems: number;
  narcoticItems: number;
  status: 'completed' | 'pending';
  items: HandoverItem[];
  notes?: string;
  temperature?: number;
  pendingTasks?: string[];
}

export function HandoverScreen() {
  const navigate = useNavigate();
  const { currentUser } = useAuth(); // 현재 사용자 정보 가져오기
  const [selectedRecord, setSelectedRecord] = useState<HandoverRecord | null>(null);

  // 샘플 데이터
  const handoverRecords: HandoverRecord[] = [
    {
      id: '1',
      date: '2025-01-25',
      time: '15:00',
      handoverFrom: '박간호사',
      handoverTo: '이간호사',
      shift: '주간 → 야간',
      totalItems: 45,
      narcoticItems: 8,
      status: 'completed',
      temperature: 4.2,
      items: [
        {
          medicineId: '1',
          medicineName: '타이레놀 500mg',
          lotNumber: 'LOT-20250115-001',
          quantity: 150,
          location: 'A-01',
        },
        {
          medicineId: '2',
          medicineName: '펜타닐 주사 100mcg',
          lotNumber: 'LOT-20240801-045',
          quantity: 45,
          location: 'A-02',
          isNarcotic: true,
        },
        {
          medicineId: '3',
          medicineName: '아스피린 100mg',
          lotNumber: 'LOT-20240615-023',
          quantity: 80,
          location: 'A-03',
        },
        {
          medicineId: '4',
          medicineName: '모르핀 주사 10mg',
          lotNumber: 'LOT-20241001-012',
          quantity: 30,
          location: 'A-02',
          isNarcotic: true,
        },
      ],
      notes: '유효기한 임박 약품 2건 있음. 우선 출고 필요.',
      pendingTasks: [
        '입고 대기 중인 약품 3건',
        '유효기한 임박 약품 우선 출고',
      ],
    },
    {
      id: '2',
      date: '2025-01-25',
      time: '07:00',
      handoverFrom: '최약사',
      handoverTo: '박간호사',
      shift: '야간 → 주간',
      totalItems: 43,
      narcoticItems: 8,
      status: 'completed',
      temperature: 4.5,
      items: [
        {
          medicineId: '1',
          medicineName: '타이레놀 500mg',
          lotNumber: 'LOT-20250115-001',
          quantity: 155,
          location: 'A-01',
        },
        {
          medicineId: '2',
          medicineName: '펜타닐 주사 100mcg',
          lotNumber: 'LOT-20240801-045',
          quantity: 48,
          location: 'A-02',
          isNarcotic: true,
        },
      ],
      notes: '야간 동안 특이사항 없음. 온도 정상 유지.',
    },
    {
      id: '3',
      date: '2025-01-24',
      time: '15:00',
      handoverFrom: '김약사',
      handoverTo: '최약사',
      shift: '주간 → 야간',
      totalItems: 42,
      narcoticItems: 7,
      status: 'completed',
      temperature: 4.1,
      items: [
        {
          medicineId: '1',
          medicineName: '타이레놀 500mg',
          lotNumber: 'LOT-20250115-001',
          quantity: 160,
          location: 'A-01',
        },
      ],
      notes: '온도 경보 1회 발생 (14:30, 8.5°C, 15분간). 입고 작업으로 인한 일시적 상승.',
      pendingTasks: [
        '폐기 대기 약품 2건 처리 필요',
      ],
    },
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-180px)]">
      {/* 상단 헤더 */}
      <div className="bg-gray-50 border-2 border-gray-200 rounded-lg p-4 mb-6">
        <div className="flex items-center gap-3">
          {/* 뒤로가기 버튼 */}
          <button
            onClick={() => navigate(-1)}
            className="p-2 bg-white border-2 border-gray-300 rounded-lg hover:bg-gray-100 hover:border-gray-400 transition-colors"
          >
            <ArrowLeft className="w-6 h-6 text-gray-700" />
          </button>

          <div className="p-2 bg-purple-100 rounded-lg">
            <Users className="w-8 h-8 text-purple-600" />
          </div>
          <div>
            <h2 className="font-bold text-xl mb-1">인수인계</h2>
            <p className="text-sm text-gray-600">교대 근무 시 인수인계 기록을 조회하고, 새 인수인계를 시작합니다.</p>
          </div>
        </div>
      </div>
      
      {/* 새 인수인계 시작 */}
      <div className="bg-white border-2 border-blue-200 rounded-lg p-6 mb-6">
        <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-lg mb-2">새 인수인계 시작</h3>
              <div className="text-sm text-gray-600">
                  현재 근무자(인계자): <span className="font-bold text-blue-600">{currentUser?.name || '미태깅'}</span>
              </div>
               <p className="text-xs text-gray-500 mt-1">
                인수받을 근무자가 태깅하면 인수인계가 시작됩니다.
              </p>
            </div>
            <button
                onClick={() => navigate('/handover-change')}
                disabled={!currentUser}
                className="flex items-center gap-2 px-6 py-4 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
                <ChevronsRight className="w-5 h-5" />
                <span>인수인계</span>
            </button>
        </div>
      </div>


      {/* 인수인계 리스트 */}
      <div className="flex-1 overflow-y-auto">
        <h3 className="text-lg font-bold mb-3">인수인계 기록 ({handoverRecords.length}건)</h3>
        <div className="space-y-3">
          {handoverRecords.map(record => (
            <button
              key={record.id}
              onClick={() => setSelectedRecord(record)}
              className="w-full bg-white border-2 border-gray-200 rounded-lg p-4 hover:border-blue-400 hover:shadow-md transition-all text-left"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-gray-500" />
                      <span className="font-bold text-lg">{record.date} {record.time}</span>
                    </div>
                    <span className="px-2 py-1 bg-purple-100 text-purple-700 text-xs font-bold rounded">
                      {record.shift}
                    </span>
                    {record.status === 'completed' && (
                      <CheckCircle className="w-4 h-4 text-green-600" />
                    )}
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-2">
                    <div>
                      <span className="text-gray-600">인계자:</span>
                      <span className="font-semibold ml-2">{record.handoverFrom}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">인수자:</span>
                      <span className="font-semibold ml-2">{record.handoverTo}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">총 약품:</span>
                      <span className="font-semibold ml-2">{record.totalItems}개</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Shield className="w-3 h-3 text-red-600" />
                      <span className="text-gray-600">향정:</span>
                      <span className="font-semibold ml-1 text-red-600">{record.narcoticItems}개</span>
                    </div>
                  </div>

                  {record.notes && (
                    <div className="text-sm text-gray-600 italic">
                      "{record.notes}"
                    </div>
                  )}

                  {record.pendingTasks && record.pendingTasks.length > 0 && (
                    <div className="mt-2 flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-orange-500" />
                      <span className="text-xs text-orange-600 font-semibold">
                        미완료 업무 {record.pendingTasks.length}건
                      </span>
                    </div>
                  )}
                </div>

                <ChevronRight className="w-6 h-6 text-gray-400 ml-4" />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* 상세 모달 */}
      {selectedRecord && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            {/* 모달 헤더 */}
            <div className="p-6 border-b-2 border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <Users className="w-8 h-8 text-purple-600" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold">인수인계 상세</h2>
                    <p className="text-sm text-gray-600 mt-1">
                      {selectedRecord.date} {selectedRecord.time} - {selectedRecord.shift}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedRecord(null)}
                  className="p-2 hover:bg-gray-100 rounded"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            {/* 모달 내용 */}
            <div className="p-6 space-y-6">
              {/* 기본 정보 */}
              <div className="bg-gray-50 border-2 border-gray-200 rounded-lg p-4">
                <h3 className="font-bold mb-3">기본 정보</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">인계자:</span>
                    <div className="font-semibold mt-1">{selectedRecord.handoverFrom}</div>
                  </div>
                  <div>
                    <span className="text-gray-600">인수자:</span>
                    <div className="font-semibold mt-1">{selectedRecord.handoverTo}</div>
                  </div>
                  <div>
                    <span className="text-gray-600">총 약품 수:</span>
                    <div className="font-semibold mt-1">{selectedRecord.totalItems}개</div>
                  </div>
                  <div>
                    <span className="text-gray-600">향정 약품:</span>
                    <div className="font-semibold mt-1 text-red-600">{selectedRecord.narcoticItems}개</div>
                  </div>
                  <div>
                    <span className="text-gray-600">냉장고 온도:</span>
                    <div className="font-semibold mt-1 text-green-600">{selectedRecord.temperature}°C</div>
                  </div>
                  <div>
                    <span className="text-gray-600">상태:</span>
                    <div className="font-semibold mt-1 text-green-600">완료</div>
                  </div>
                </div>
              </div>

              {/* 미완료 업무 */}
              {selectedRecord.pendingTasks && selectedRecord.pendingTasks.length > 0 && (
                <div className="bg-orange-50 border-2 border-orange-300 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <AlertTriangle className="w-5 h-5 text-orange-600" />
                    <h3 className="font-bold text-orange-800">미완료 업무</h3>
                  </div>
                  <ul className="space-y-2">
                    {selectedRecord.pendingTasks.map((task, index) => (
                      <li key={index} className="flex items-start gap-2 text-sm text-orange-700">
                        <span className="mt-1">•</span>
                        <span>{task}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* 특이사항 */}
              {selectedRecord.notes && (
                <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4">
                  <h3 className="font-bold text-blue-800 mb-2">특이사항</h3>
                  <p className="text-sm text-blue-700">{selectedRecord.notes}</p>
                </div>
              )}

              {/* 재고 목록 */}
              <div className="bg-white border-2 border-gray-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-4">
                  <Package className="w-5 h-5 text-gray-600" />
                  <h3 className="font-bold">재고 목록 ({selectedRecord.items.length}개)</h3>
                </div>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {selectedRecord.items.map(item => (
                    <div
                      key={item.medicineId}
                      className={`border-2 rounded-lg p-3 ${
                        item.isNarcotic
                          ? 'border-red-200 bg-red-50'
                          : 'border-gray-200 bg-gray-50'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-bold">{item.medicineName}</h4>
                            {item.isNarcotic && (
                              <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-600 text-white text-xs font-bold rounded">
                                <Shield className="w-3 h-3" />
                                향정
                              </span>
                            )}
                          </div>
                          <div className="grid grid-cols-3 gap-4 text-xs text-gray-600">
                            <div>
                              <span>LOT:</span>
                              <span className="font-semibold ml-1">{item.lotNumber}</span>
                            </div>
                            <div>
                              <span>수량:</span>
                              <span className="font-semibold ml-1">{item.quantity}개</span>
                            </div>
                            <div>
                              <span>위치:</span>
                              <span className="font-semibold ml-1">{item.location}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* 모달 하단 */}
            <div className="p-6 border-t-2 border-gray-200 bg-gray-50">
              <button
                onClick={() => setSelectedRecord(null)}
                className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700"
              >
                닫기
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}