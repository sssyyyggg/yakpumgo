import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Filter, Package, AlertTriangle, Shield, Calendar, MapPin, X, ClipboardCheck, Star, Settings, ArrowUp, ArrowDown, Trash2, ArrowLeft, ChevronRight } from 'lucide-react';

type FilterType = 'isolated' | 'disposal-pending' | 'expiry' | 'narcotic' | 'opened';
type TabType = 'all' | 'favorites';

interface MasterMedicine {
  id: string;
  medicineName: string;
  category: string;
  totalQuantity: number;
  instanceCount: number;
}

interface InventoryItem {
  id: string;
  medicineName: string;
  masterId: string; // 마스터 약품 ID
  lotNumber?: string;
  expiryDate: string;
  remainingPercent: number;
  status: string;
  location: string;
  isIsolated?: boolean;
  isDisposalPending?: boolean;
  isExpiryWarning?: boolean;
  isExpired?: boolean;
  isNarcotic?: boolean;
  isOpened?: boolean;
  category?: string;
}

export function InventoryScreen() {
  const navigate = useNavigate();
  const [activeFilters, setActiveFilters] = useState<FilterType[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [selectedMasterId, setSelectedMasterId] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<string[]>(['m1', 'm2']); // 마스터 약품 ID 목록

  // 샘플 데이터 (마스터 약품)
  const masterData: MasterMedicine[] = [
    {
      id: 'm1',
      medicineName: '타이레놀 500mg',
      category: '해열진통제',
      totalQuantity: 250,
      instanceCount: 3,
    },
    {
      id: 'm2',
      medicineName: '펜타닐 주사 100mcg',
      category: '주사제',
      totalQuantity: 80,
      instanceCount: 1,
    },
    {
      id: 'm3',
      medicineName: '아스피린 100mg',
      category: '해열진통제',
      totalQuantity: 50,
      instanceCount: 1,
    },
    {
      id: 'm4',
      medicineName: '격리약품 200mg',
      category: '기타',
      totalQuantity: 100,
      instanceCount: 1,
    },
  ];

  // 샘플 데이터 (인스턴스 기준)
  const instanceData: InventoryItem[] = [
    {
      id: '1',
      medicineName: '타이레놀 500mg',
      masterId: 'm1',
      lotNumber: 'LOT-20250115-001',
      expiryDate: '2026-12-31',
      remainingPercent: 100,
      status: '정상',
      location: 'A-01',
      category: '해열진통제',
    },
    {
      id: '1-2',
      medicineName: '타이레놀 500mg',
      masterId: 'm1',
      lotNumber: 'LOT-20250110-002',
      expiryDate: '2026-11-30',
      remainingPercent: 80,
      status: '개봉',
      location: 'A-01',
      category: '해열진통제',
      isOpened: true,
    },
    {
      id: '1-3',
      medicineName: '타이레놀 500mg',
      masterId: 'm1',
      lotNumber: 'LOT-20240101-003',
      expiryDate: '2024-12-31',
      remainingPercent: 90,
      status: '폐기 대기',
      location: 'D-01',
      isExpired: true,
      isDisposalPending: true,
      category: '해열진통제',
    },
    {
      id: '2',
      medicineName: '펜타닐 주사 100mcg',
      masterId: 'm2',
      lotNumber: 'LOT-20240801-045',
      expiryDate: '2025-03-15',
      remainingPercent: 80,
      status: '개봉',
      location: 'A-02',
      isExpiryWarning: true,
      isNarcotic: true,
      isOpened: true,
      category: '주사제',
    },
    {
      id: '3',
      medicineName: '아스피린 100mg',
      masterId: 'm3',
      lotNumber: 'LOT-20240615-023',
      expiryDate: '2025-02-28',
      remainingPercent: 50,
      status: '개봉 - 유효기한 임박',
      location: 'A-03',
      isExpiryWarning: true,
      isOpened: true,
      category: '해열진통제',
    },
    {
      id: '5',
      medicineName: '격리약품 200mg',
      masterId: 'm4',
      lotNumber: 'LOT-20250110-078',
      expiryDate: '2026-06-30',
      remainingPercent: 100,
      status: '격리',
      location: 'D-02',
      isIsolated: true,
      category: '기타',
    },
  ];

  const toggleFilter = (filter: FilterType) => {
    if (activeFilters.includes(filter)) {
      setActiveFilters(activeFilters.filter(f => f !== filter));
    } else {
      setActiveFilters([...activeFilters, filter]);
    }
  };

  const getInstancesForMaster = (masterId: string) => {
    return instanceData.filter(item => item.masterId === masterId);
  };

  const getMasterById = (masterId: string) => {
    return masterData.find(m => m.id === masterId);
  };

  const filterInstanceData = (items: InventoryItem[]) => {
    let filtered = items;

    // 검색어 필터
    if (searchQuery) {
      filtered = filtered.filter(item =>
        item.medicineName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.lotNumber?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // 활성 필터 적용
    if (activeFilters.length > 0) {
      filtered = filtered.filter(item => {
        return activeFilters.every(filter => {
          switch (filter) {
            case 'isolated':
              return item.isIsolated;
            case 'disposal-pending':
              return item.isDisposalPending;
            case 'expiry':
              return item.isExpiryWarning || item.isExpired;
            case 'narcotic':
              return item.isNarcotic;
            case 'opened':
              return item.isOpened;
            default:
              return true;
          }
        });
      });
    }

    return filtered;
  };

  const filterMasterData = (masters: MasterMedicine[]) => {
    let filtered = masters;

    // 즐겨찾기만 표시
    filtered = filtered.filter(master => favorites.includes(master.id));

    // 검색어 필터
    if (searchQuery) {
      filtered = filtered.filter(master =>
        master.medicineName.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // 활성 필터 적용 - 해당 마스터에 속한 인스턴스가 있는지 확인
    if (activeFilters.length > 0) {
      filtered = filtered.filter(master => {
        const instances = getInstancesForMaster(master.id);
        return instances.some(item => {
          return activeFilters.every(filter => {
            switch (filter) {
              case 'isolated':
                return item.isIsolated;
              case 'disposal-pending':
                return item.isDisposalPending;
              case 'expiry':
                return item.isExpiryWarning || item.isExpired;
              case 'narcotic':
                return item.isNarcotic;
              case 'opened':
                return item.isOpened;
              default:
                return true;
            }
          });
        });
      });
    }

    return filtered;
  };

  const filteredInstances = filterInstanceData(instanceData);
  const filteredMasters = filterMasterData(masterData);

  const filterOptions = [
    { id: 'isolated' as FilterType, label: '격리', color: 'orange' },
    { id: 'disposal-pending' as FilterType, label: '폐기 대기', color: 'red' },
    { id: 'expiry' as FilterType, label: '유효기한 임박/경과', color: 'yellow' },
    { id: 'narcotic' as FilterType, label: '향정', color: 'red' },
    { id: 'opened' as FilterType, label: '개봉', color: 'yellow' },
  ];

  const toggleFavorite = (masterId: string) => {
    if (favorites.includes(masterId)) {
      setFavorites(favorites.filter(fav => fav !== masterId));
    } else {
      setFavorites([...favorites, masterId]);
    }
  };

  const handleMasterClick = (masterId: string) => {
    setSelectedMasterId(masterId);
  };

  const handleBackToList = () => {
    setSelectedMasterId(null);
  };

  // 상세 보기 화면 (즐겨찾기 탭에서 마스터 클릭 시)
  if (selectedMasterId) {
    const master = getMasterById(selectedMasterId);
    const instances = getInstancesForMaster(selectedMasterId);

    return (
      <div className="flex flex-col h-[calc(100vh-180px)]">
        {/* 상단 헤더 */}
        <div className="bg-gray-50 border-2 border-gray-200 rounded-lg p-4 mb-6">
          <div className="flex items-center gap-3">
            {/* 뒤로가기 버튼 */}
            <button
              onClick={handleBackToList}
              className="p-2 bg-white border-2 border-gray-300 rounded-lg hover:bg-gray-100 hover:border-gray-400 transition-colors"
            >
              <ArrowLeft className="w-6 h-6 text-gray-700" />
            </button>

            <div className="flex-1">
              <h2 className="font-bold text-xl mb-1">{master?.medicineName} - 인스턴스 상세</h2>
              <p className="text-sm text-gray-600">
                {master?.category} • 총 {master?.instanceCount}개 인스턴스 • 총 수량 {master?.totalQuantity}개
              </p>
            </div>

            {/* 즐겨찾기 버튼 */}
            <button
              onClick={() => toggleFavorite(selectedMasterId)}
              className={`p-3 rounded-full transition-colors ${
                favorites.includes(selectedMasterId)
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
              }`}
            >
              <Star className={`w-6 h-6 ${favorites.includes(selectedMasterId) ? 'fill-white' : ''}`} />
            </button>
          </div>
        </div>

        {/* 인스턴스 리스트 */}
        <div className="flex-1 overflow-y-auto">
          <h3 className="text-lg font-bold mb-3">인스턴스 목록 ({instances.length}개)</h3>
          
          {instances.length === 0 ? (
            <div className="text-center py-12">
              <Package className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p className="text-gray-500 text-lg">인스턴스가 없습니다</p>
            </div>
          ) : (
            <div className="space-y-3">
              {instances.map(item => (
                <div
                  key={item.id}
                  className={`bg-white border-2 rounded-lg p-4 ${
                    item.isIsolated
                      ? 'border-orange-400 bg-orange-50'
                      : item.isDisposalPending
                      ? 'border-red-400 bg-red-50'
                      : item.isExpired
                      ? 'border-red-400 bg-red-50'
                      : 'border-gray-200'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      {/* 약품명 및 뱃지 */}
                      <div className="flex items-center gap-2 mb-3 flex-wrap">
                        <h4 className="font-bold text-lg">LOT: {item.lotNumber}</h4>

                        {item.isNarcotic && (
                          <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-600 text-white text-xs font-bold rounded">
                            <Shield className="w-3 h-3" />
                            향정
                          </span>
                        )}
                        {item.isOpened && (
                          <span className="inline-flex items-center gap-1 px-2 py-1 bg-yellow-600 text-white text-xs font-bold rounded">
                            개봉
                          </span>
                        )}
                        {item.isIsolated && (
                          <span className="inline-flex items-center gap-1 px-2 py-1 bg-orange-600 text-white text-xs font-bold rounded">
                            격리
                          </span>
                        )}
                        {item.isDisposalPending && (
                          <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-600 text-white text-xs font-bold rounded">
                            폐기 대기
                          </span>
                        )}
                        {item.isExpired && (
                          <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-600 text-white text-xs font-bold rounded">
                            <AlertTriangle className="w-3 h-3" />
                            유효기한 경과
                          </span>
                        )}
                        {item.isExpiryWarning && !item.isExpired && (
                          <span className="inline-flex items-center gap-1 px-2 py-1 bg-orange-500 text-white text-xs font-bold rounded">
                            <AlertTriangle className="w-3 h-3" />
                            유효기한 임박
                          </span>
                        )}
                      </div>

                      {/* 정보 그리드 */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-gray-500" />
                          <span className="text-gray-600">유효기한:</span>
                          <span className={`font-semibold ${item.isExpired ? 'text-red-600' : ''}`}>
                            {item.expiryDate}
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-600">잔량:</span>
                          <span className="font-semibold ml-2">{item.remainingPercent}%</span>
                        </div>
                        <div>
                          <span className="text-gray-600">상태:</span>
                          <span className="font-semibold ml-2">{item.status}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-gray-500" />
                          <span className="text-gray-600">위치:</span>
                          <span className="font-semibold ml-2">{item.location}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // 메인 리스트 화면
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

          <div className="flex items-center justify-between flex-1">
            <div>
              <h2 className="font-bold text-xl mb-1">재고 조회</h2>
              <p className="text-sm text-gray-600">현재 냉장고 내 약품 재고를 조회합니다</p>
            </div>

            <div className="flex items-center gap-3">
              {/* 전수 조사 버튼 */}
              <button
                onClick={() => navigate('/daily-inventory')}
                className="flex items-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700"
              >
                <ClipboardCheck className="w-5 h-5" />
                전수 조사
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 검색 및 필터 */}
      <div className="bg-white border-2 border-gray-300 rounded-lg p-4 mb-6">
        {/* 탭: 전체 / 즐겨찾기 */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-6 py-3 rounded-lg font-bold transition-colors ${
                activeTab === 'all'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              전체 약품
            </button>
            <button
              onClick={() => setActiveTab('favorites')}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg font-bold transition-colors ${
                activeTab === 'favorites'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Star className={`w-5 h-5 ${activeTab === 'favorites' ? 'fill-white' : 'fill-none'}`} />
              즐겨찾기
            </button>
          </div>
        </div>

        {/* 검색 */}
        <div className="mb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder={activeTab === 'all' ? "약품명 또는 LOT 번호 검색..." : "약품명 검색..."}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border-2 border-gray-300 rounded-lg font-semibold focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        {/* 필터 버튼 */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2 text-gray-600">
            <Filter className="w-5 h-5" />
            <span className="font-semibold">필터:</span>
          </div>
          {filterOptions.map(option => (
            <button
              key={option.id}
              onClick={() => toggleFilter(option.id)}
              className={`px-4 py-2 rounded-lg font-semibold text-sm border-2 transition-colors ${
                activeFilters.includes(option.id)
                  ? option.color === 'red'
                    ? 'bg-red-100 border-red-400 text-red-700'
                    : option.color === 'orange'
                    ? 'bg-orange-100 border-orange-400 text-orange-700'
                    : 'bg-yellow-100 border-yellow-400 text-yellow-700'
                  : 'bg-white border-gray-300 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {option.label}
              {activeFilters.includes(option.id) && (
                <X className="inline-block w-4 h-4 ml-1" />
              )}
            </button>
          ))}

          {activeFilters.length > 0 && (
            <button
              onClick={() => setActiveFilters([])}
              className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 underline"
            >
              필터 초기화
            </button>
          )}
        </div>
      </div>

      {/* 결과 요약 */}
      <div className="mb-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold">
            {activeTab === 'all' 
              ? `인스턴스 목록 (${filteredInstances.length}개)` 
              : `즐겨찾기 약품 (${filteredMasters.length}종)`}
          </h3>
          {searchQuery && (
            <span className="text-sm text-gray-600">
              "{searchQuery}" 검색 결과
            </span>
          )}
        </div>
      </div>

      {/* 재고 리스트 */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === 'all' ? (
          // 전체 약품 탭: 인스턴스 단위로 표시
          filteredInstances.length === 0 ? (
            <div className="text-center py-12">
              <Package className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p className="text-gray-500 text-lg">조회 결과가 없습니다</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredInstances.map(item => (
                <div
                  key={item.id}
                  className={`bg-white border-2 rounded-lg p-4 ${
                    item.isIsolated
                      ? 'border-orange-400 bg-orange-50'
                      : item.isDisposalPending
                      ? 'border-red-400 bg-red-50'
                      : item.isExpired
                      ? 'border-red-400 bg-red-50'
                      : 'border-gray-200'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      {/* 약품명 및 뱃지 */}
                      <div className="flex items-center gap-2 mb-3 flex-wrap">
                        <h4 className="font-bold text-lg">{item.medicineName}</h4>

                        {item.isNarcotic && (
                          <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-600 text-white text-xs font-bold rounded">
                            <Shield className="w-3 h-3" />
                            향정
                          </span>
                        )}
                        {item.isOpened && (
                          <span className="inline-flex items-center gap-1 px-2 py-1 bg-yellow-600 text-white text-xs font-bold rounded">
                            개봉
                          </span>
                        )}
                        {item.isIsolated && (
                          <span className="inline-flex items-center gap-1 px-2 py-1 bg-orange-600 text-white text-xs font-bold rounded">
                            격리
                          </span>
                        )}
                        {item.isDisposalPending && (
                          <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-600 text-white text-xs font-bold rounded">
                            폐기 대기
                          </span>
                        )}
                        {item.isExpired && (
                          <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-600 text-white text-xs font-bold rounded">
                            <AlertTriangle className="w-3 h-3" />
                            유효기한 경과
                          </span>
                        )}
                        {item.isExpiryWarning && !item.isExpired && (
                          <span className="inline-flex items-center gap-1 px-2 py-1 bg-orange-500 text-white text-xs font-bold rounded">
                            <AlertTriangle className="w-3 h-3" />
                            유효기한 임박
                          </span>
                        )}
                      </div>

                      {/* 정보 그리드 */}
                      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 text-sm">
                        {item.lotNumber && (
                          <div>
                            <span className="text-gray-600">LOT:</span>
                            <span className="font-semibold ml-2">{item.lotNumber}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-gray-500" />
                          <span className="text-gray-600">유효기한:</span>
                          <span className={`font-semibold ${item.isExpired ? 'text-red-600' : ''}`}>
                            {item.expiryDate}
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-600">잔량:</span>
                          <span className="font-semibold ml-2">{item.remainingPercent}%</span>
                        </div>
                        <div>
                          <span className="text-gray-600">상태:</span>
                          <span className="font-semibold ml-2">{item.status}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-gray-500" />
                          <span className="text-gray-600">위치:</span>
                          <span className="font-semibold ml-2">{item.location}</span>
                        </div>
                      </div>
                    </div>

                    {/* 즐겨찾기 버튼 */}
                    <div className="flex flex-col items-end ml-4">
                      <button
                        onClick={() => toggleFavorite(item.masterId)}
                        className={`p-3 rounded-full transition-colors ${
                          favorites.includes(item.masterId) 
                            ? 'bg-blue-600 text-white' 
                            : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                        }`}
                      >
                        <Star className={`w-5 h-5 ${favorites.includes(item.masterId) ? 'fill-white' : ''}`} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : (
          // 즐겨찾기 탭: 마스터 단위로 표시
          filteredMasters.length === 0 ? (
            <div className="text-center py-12">
              <Star className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p className="text-gray-500 text-lg">즐겨찾기한 약품이 없습니다</p>
              <p className="text-gray-400 text-sm mt-2">전체 약품 탭에서 별 아이콘을 클릭하여 즐겨찾기에 추가하세요</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredMasters.map(master => {
                const instances = getInstancesForMaster(master.id);
                const hasIssues = instances.some(i => i.isExpired || i.isIsolated || i.isDisposalPending || i.isExpiryWarning);

                return (
                  <div
                    key={master.id}
                    onClick={() => handleMasterClick(master.id)}
                    className={`bg-white border-2 rounded-lg p-4 cursor-pointer transition-all hover:shadow-lg hover:border-blue-400 ${
                      hasIssues ? 'border-orange-300' : 'border-gray-200'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        {/* 약품명 및 정보 */}
                        <div className="flex items-center gap-3 mb-3">
                          <h4 className="font-bold text-lg">{master.medicineName}</h4>
                          <span className="text-sm text-gray-600">{master.category}</span>
                          {hasIssues && (
                            <span className="inline-flex items-center gap-1 px-2 py-1 bg-orange-100 text-orange-700 text-xs font-bold rounded">
                              <AlertTriangle className="w-3 h-3" />
                              주의 필요
                            </span>
                          )}
                        </div>

                        {/* 통계 정보 */}
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                          <div>
                            <span className="text-gray-600">인스턴스:</span>
                            <span className="font-semibold ml-2">{master.instanceCount}개</span>
                          </div>
                          <div>
                            <span className="text-gray-600">총 수량:</span>
                            <span className="font-semibold ml-2">{master.totalQuantity}개</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-gray-600">위치:</span>
                            <span className="font-semibold">
                              {[...new Set(instances.map(i => i.location.split('-')[0]))].join(', ')}구역
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* 즐겨찾기 및 화살표 */}
                      <div className="flex items-center gap-2 ml-4">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFavorite(master.id);
                          }}
                          className="p-3 rounded-full transition-colors bg-blue-600 text-white"
                        >
                          <Star className="w-5 h-5 fill-white" />
                        </button>
                        <ChevronRight className="w-6 h-6 text-gray-400" />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )
        )}
      </div>

      {/* 하단 안내 */}
      <div className="mt-6 p-4 bg-blue-50 border-2 border-blue-200 rounded-lg">
        <p className="text-sm text-blue-800">
          <strong>안내:</strong> 전체 약품은 인스턴스 단위로 표시됩니다. 즐겨찾기는 마스터 약품 기준으로 등록되며, 클릭하면 해당 약품의 모든 인스턴스를 확인할 수 있습니다.
        </p>
      </div>
    </div>
  );
}