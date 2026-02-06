import { useState } from 'react';
import { Search, Trash2, Check, X, Shield, Calendar, Plus, AlertTriangle } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/common/ui/alert-dialog';
import { formatDateToYyyyMmDd } from '@/components/common/ui/utils';

interface DisposalItem {
  id: string;
  medicineName: string;
  quantity: number;
  remainingPercent: number;
  expiryDate: string;
  isNarcotic: boolean;
  lotNumber?: string;
  disposalReason: string;
  disposalMemo?: string;
}

interface DisposalListScreenProps {
  onBack: () => void;
  onConfirm: (items: DisposalItem[]) => void;
}

export function DisposalListScreen({ onBack, onConfirm }: DisposalListScreenProps) {
  const [disposalList, setDisposalList] = useState<DisposalItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState<any | null>(null);
  const [disposalReason, setDisposalReason] = useState('');
  const [disposalMemo, setDisposalMemo] = useState('');
  const [modalAlert, setModalAlert] = useState<string | null>(null);

  // 폐기 가능한 약품 목록 (실제로는 백엔드에서 받아옴)
  const availableMedicines = [
    {
      id: '1',
      medicineName: '만료된약 500mg',
      quantity: 15,
      remainingPercent: 100,
      expiryDate: '2024-12-31',
      isNarcotic: false,
      lotNumber: 'LOT-20240101-003',
      category: '해열진통제',
    },
    {
      id: '2',
      medicineName: '유효기한임박약 100mg',
      quantity: 8,
      remainingPercent: 60,
      expiryDate: '2025-02-05',
      isNarcotic: false,
      lotNumber: 'LOT-20240715-012',
      category: '항생제',
    },
    {
      id: '3',
      medicineName: '펜타닐 주사 100mcg',
      quantity: 2,
      remainingPercent: 100,
      expiryDate: '2024-11-20',
      isNarcotic: true,
      lotNumber: 'LOT-20240501-078',
      category: '주사제',
    },
    {
      id: '4',
      medicineName: '훼손된포장약 250mg',
      quantity: 5,
      remainingPercent: 100,
      expiryDate: '2026-08-15',
      isNarcotic: false,
      lotNumber: 'LOT-20250110-045',
      category: '경구제',
    },
  ];

  const disposalReasons = [
    '유효기한 경과',
    '외관 이상',
    '포장 훼손',
    '온도 이탈',
    '기타',
  ];

  const filteredMedicines = availableMedicines.filter(
    (med) =>
      med.medicineName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      med.lotNumber?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSelectItem = (item: any) => {
    setSelectedItem(item);
    setDisposalReason('');
    setDisposalMemo('');
  };

  const handleAddToDisposalList = () => {
    if (!selectedItem || !disposalReason) {
      setModalAlert('폐기 사유를 선택해주세요.');
      return;
    }

    const newDisposalItem: DisposalItem = {
      ...selectedItem,
      disposalReason,
      disposalMemo,
    };

    setDisposalList([...disposalList, newDisposalItem]);
    setSelectedItem(null);
    setDisposalReason('');
    setDisposalMemo('');
  };

  const handleRemoveFromList = (id: string) => {
    setDisposalList(disposalList.filter((item) => item.id !== id));
  };

  const handleConfirm = () => {
    if (disposalList.length === 0) {
      setModalAlert('폐기할 약품을 추가해주세요.');
      return;
    }
    onConfirm(disposalList);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-180px)]">
      {/* 헤더 */}
      <div className="mac-tint-red border-2 mac-border-red rounded-lg p-4 mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-bold text-xl mb-1">폐기 처리</h2>
            <p className="text-sm text-gray-600">폐기할 약품을 선택하고 사유를 입력하세요</p>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold mac-text-red">{disposalList.length}건</div>
            <div className="text-xs text-gray-600">폐기 대기</div>
          </div>
        </div>
      </div>

      <div className="flex gap-6 flex-1 min-h-0">
        {/* 왼쪽: 약품 선택 */}
        <div className="w-1/2 flex flex-col">
          <div className="bg-white border-2 border-gray-300 rounded-lg p-4 mb-4">
            <h3 className="font-bold mb-3">재고 약품 목록</h3>
          </div>

          {/* 약품 목록 */}
          <div className="flex-1 overflow-y-auto">
            <h3 className="text-lg font-bold mb-3">재고 목록</h3>
            <div className="space-y-2">
              {filteredMedicines.map((item) => {
                const isExpired = new Date(item.expiryDate) < new Date();
                return (
                  <button
                    key={item.id}
                    onClick={() => handleSelectItem(item)}
                    className={`w-full text-left border-2 rounded-lg p-3 transition-all ${
                      selectedItem?.id === item.id
                        ? 'mac-border-blue mac-tint-blue'
                        : 'border-gray-200  bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-bold">{item.medicineName}</span>
                      <div className="flex items-center gap-2">
                        {item.isNarcotic && (
                          <span className="inline-flex items-center gap-1 px-2 py-1 mac-solid-red text-white text-xs font-bold rounded">
                            <Shield className="w-3 h-3" />
                            향정
                          </span>
                        )}
                        {isExpired && (
                          <span className="inline-flex items-center gap-1 px-2 py-1 mac-solid-red text-white text-xs font-bold rounded">
                            만료
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
                      <div>수량: <span className="font-semibold text-gray-900">{item.quantity}개</span></div>
                      <div>잔량: <span className="font-semibold text-gray-900">{item.remainingPercent}%</span></div>
                      <div className="col-span-2 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        유효기한: <span className={`font-semibold ${isExpired ? 'mac-text-red' : 'text-gray-900'}`}>{formatDateToYyyyMmDd(item.expiryDate)}</span>
                      </div>
                      {item.lotNumber && (
                        <div className="col-span-2">LOT: <span className="font-semibold text-gray-900">{item.lotNumber}</span></div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 오른쪽: 폐기 정보 입력 및 리스트 */}
        <div className="w-1/2 flex flex-col">
          {/* 폐기 정보 입력 */}
          {selectedItem && (
            <div className="bg-white border-2 border-gray-300 rounded-lg p-4 mb-4">
              <h3 className="font-bold mb-3">폐기 정보 입력</h3>
              
              <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg mb-4">
                <p className="font-bold text-sm mb-1">선택된 약품</p>
                <p className="text-lg font-bold mac-text-blue">{selectedItem.medicineName}</p>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-semibold mb-2">
                    폐기 사유 <span className="mac-text-red">*</span>
                  </label>
                  <select
                    value={disposalReason}
                    onChange={(e) => setDisposalReason(e.target.value)}
                    className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg"
                  >
                    <option value="">사유 선택</option>
                    {disposalReasons.map((reason) => (
                      <option key={reason} value={reason}>
                        {reason}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  onClick={handleAddToDisposalList}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 mac-solid-red text-white rounded-lg font-bold "
                >
                  <Plus className="w-5 h-5" />
                  폐기 리스트에 추가
                </button>
              </div>
            </div>
          )}

          {/* 폐기 리스트 */}
          <div className="flex-1 overflow-y-auto">
            <h3 className="text-lg font-bold mb-3">폐기 리스트 ({disposalList.length}건)</h3>
            {disposalList.length === 0 ? (
              <div className="text-center py-12 text-gray-500 bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg">
                <Trash2 className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                <p>폐기할 약품을 추가해주세요</p>
              </div>
            ) : (
              <div className="space-y-2">
                {disposalList.map((item, index) => (
                  <div
                    key={`${item.id}-${index}`}
                    className="bg-white border-2 mac-border-red rounded-lg p-3"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="font-bold">{item.medicineName}</span>
                          {item.isNarcotic && (
                            <span className="inline-flex items-center gap-1 px-2 py-1 mac-solid-red text-white text-xs font-bold rounded">
                              <Shield className="w-3 h-3" />
                              향정
                            </span>
                          )}
                        </div>
                        <div className="text-sm space-y-1">
                          <div className="flex items-center gap-2 text-gray-600">
                            <span>LOT: <span className="font-semibold text-gray-900">{item.lotNumber}</span></span>
                            <span>•</span>
                            <span>수량: <span className="font-semibold text-gray-900">{item.quantity}개</span></span>
                          </div>
                          <div className="flex items-center gap-1 text-gray-600">
                            <Calendar className="w-3 h-3" />
                            <span>유효기한: <span className="font-semibold text-gray-900">{formatDateToYyyyMmDd(item.expiryDate)}</span></span>
                          </div>
                          <div className="mt-2 p-2 mac-tint-red border mac-border-red rounded">
                            <div className="flex items-start gap-2">
                              <AlertTriangle className="w-4 h-4 mac-text-red flex-shrink-0 mt-0.5" />
                              <div className="text-xs">
                                <p className="font-semibold text-red-800">폐기 사유: {item.disposalReason}</p>
                                {item.disposalMemo && (
                                  <p className="mac-text-red mt-1">{item.disposalMemo}</p>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => handleRemoveFromList(item.id)}
                        className="ml-3 p-2 mac-tint-red  rounded"
                      >
                        <X className="w-5 h-5 mac-text-red" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 하단 버튼 */}
      <div className="bg-white border-t-2 border-gray-200 pt-4 mt-4 flex gap-4">
        <button
          onClick={onBack}
          className="flex-1 px-6 py-4 bg-white border-2 border-gray-300 rounded-lg font-bold text-lg "
        >
          취소
        </button>
        <button
          onClick={handleConfirm}
          disabled={disposalList.length === 0}
          className="flex-1 flex items-center justify-center gap-2 px-6 py-4 mac-solid-red text-white rounded-lg font-bold text-lg  disabled:bg-gray-300 disabled:cursor-not-allowed"
        >
          <Check className="w-6 h-6" />
          폐기 확정 ({disposalList.length}건)
        </button>
      </div>

      <AlertDialog open={!!modalAlert} onOpenChange={() => setModalAlert(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>알림</AlertDialogTitle>
            <AlertDialogDescription>{modalAlert}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={() => setModalAlert(null)}>확인</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}