// src/components/features/handover/HandoverScreen.tsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/providers/AuthProvider";
import {
  User,
  Users,
  Calendar,
  ChevronRight,
  X,
  Package,
  AlertTriangle,
  CheckCircle,
  Shield,
  ArrowLeft,
  Clock,
} from "lucide-react";

import {
  fetchHandoverDetail,
  fetchHandoverList,
  type HandoverDetailOut,
  type HandoverInventoryItem,
  type HandoverInventoryInstance,
  type HandoverListItem,
} from "@/api/handover";

function formatDateParts(iso: string): { date: string; time: string } {
  const d = new Date(iso);
  const date = d.toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const time = d.toLocaleTimeString("ko-KR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  return { date, time };
}

function guessShiftByHour(iso: string): string {
  const h = new Date(iso).getHours();
  if (h >= 7 && h < 15) return "야간 → 주간";
  if (h >= 15 && h < 23) return "주간 → 야간";
  return "교대";
}

function UnitLabel(unit: string): string {
  return unit;
}

function sortInstancesByExpiryAsc(
  instances: HandoverInventoryInstance[]
): HandoverInventoryInstance[] {
  return [...instances].sort((a, b) => {
    if (!a.expires_at && !b.expires_at) return 0;
    if (!a.expires_at) return 1; // 없는 건 뒤로
    if (!b.expires_at) return -1;
    return new Date(a.expires_at).getTime() - new Date(b.expires_at).getTime();
  });
}

function extractGtinFromBarcode(raw?: string | null): string | null {
  if (!raw) return null;

  const s = String(raw).trim();
  if (!s) return null;

  let m = s.match(/\(01\)\s*([0-9]{14})/);
  if (m?.[1]) return m[1];

  m = s.match(/(?:^|[^0-9])01([0-9]{14})/);
  if (m?.[1]) return m[1];

  const digits = s.replace(/\D/g, "");
  const idx = digits.indexOf("01");
  if (idx >= 0 && digits.length >= idx + 2 + 14) {
    const gtin = digits.slice(idx + 2, idx + 2 + 14);
    if (/^[0-9]{14}$/.test(gtin)) return gtin;
  }

  return null;
}


export function HandoverScreen() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const [selectedHandoverId, setSelectedHandoverId] = useState<number | null>(null);
  const [expandedItemId, setExpandedItemId] = useState<number | null>(null);

  const listQuery = useQuery({
    queryKey: ["handover", "list", page, size],
    queryFn: () => fetchHandoverList({ page, size }),
  });

  const detailQuery = useQuery({
    queryKey: ["handover", "detail", selectedHandoverId],
    queryFn: () => fetchHandoverDetail(selectedHandoverId as number),
    enabled: selectedHandoverId !== null,
  });

  const listItems: HandoverListItem[] = listQuery.data?.items ?? [];
  const listTotal: number = listQuery.data?.total ?? 0;

  const selectedDetail: HandoverDetailOut | null = detailQuery.data ?? null;

  const closeModal = () => {
    setSelectedHandoverId(null);
    setExpandedItemId(null);
  };

  const renderHandoverRecordCard = (record: HandoverListItem) => {
    const { date, time } = formatDateParts(record.changed_at);
    const shift = guessShiftByHour(record.changed_at);

    return (
      <button
        key={record.handover_id}
        onClick={() => {
          setSelectedHandoverId(record.handover_id);
          setExpandedItemId(null);
        }}
        className="bg-white border-2 border-gray-200 rounded-lg p-3 shadow-sm transition-all text-left w-full"
      >
        {/* 상단: 제목/뱃지 */}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="font-semibold text-sm line-clamp-2">
              {record.from_user_name ?? "-"} → {record.to_user_name}
            </p>
            <p className="text-xs text-gray-500 mt-1">
              {date} · {time}
            </p>
          </div>

          {/* 상태 뱃지 영역 */}
          <div className="flex flex-wrap gap-1 mt-2 max-h-10 overflow-hidden">
            <span className="px-1.5 py-0.5 bg-purple-100 text-purple-700 text-xs font-bold rounded">
              {shift}
            </span>
          </div>
        </div>

        <div className="mt-2 h-[28px] flex items-start">
          {(record.controlled_count > 0 || record.pending_count > 0) ? (
            <div className="flex flex-wrap gap-1">
              {record.controlled_count > 0 && (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 mac-solid-red text-white text-xs font-bold rounded">
                  <Shield className="w-2.5 h-2.5" />
                  향정 {record.controlled_count}건
                </span>
              )}
            </div>
          ) : (
            <span className="invisible text-xs">placeholder</span>
          )}
        </div>

        {/* 본문: 메모 프리뷰 (InventoryScreen의 method badge 느낌 박스) */}
        <div className="mt-2">
          {record.memo_preview ? (
            <div className="mac-tint-blue rounded-lg px-2 py-2">
              <p className="mac-text-blue text-xs font-semibold line-clamp-2 break-words leading-snug">
                {record.memo_preview}
              </p>
            </div>
          ) : (
            <div className="bg-gray-50 border border-gray-200 rounded-lg px-2 py-2">
              <p className="text-gray-400 text-xs leading-snug">메모 없음</p>
            </div>
          )}
        </div>

        {/* 하단: 상태 + 화살표(재고 카드에는 없지만, 동일 톤으로 작게) */}
        <div className="mt-3 flex items-center justify-end gap-2 text-xs text-gray-500">
          {record.pending_count > 0 ? (
            <>
              <AlertTriangle className="w-4 h-4 text-yellow-600" />
              <span className="font-semibold">확인 필요</span>
            </>
          ) : (
            <>
              <CheckCircle className="w-4 h-4 mac-text-green" />
              <span className="font-semibold">완료</span>
            </>
          )}
          <ChevronRight className="w-5 h-5 text-gray-300" />
        </div>
      </button>
    );
  };


  const renderInventoryItemCard = (item: HandoverInventoryItem) => {
    const firstInstance = item.instances?.[0] ?? null;
    const instanceCount = item.instances?.length ?? 0;
    const isSelected = expandedItemId === item.item_id;

    const representativeBarcode = firstInstance?.barcode_id ?? "-";
    const rawBarcode = firstInstance?.barcode_id ?? null;
    const representativeGtin = extractGtinFromBarcode(rawBarcode) ?? "-";

    return (
      <button
        type="button"
        onClick={() => setExpandedItemId((prev) => (prev === item.item_id ? null : item.item_id))}
        className={`w-full border-2 rounded-lg p-4 text-left shadow-sm transition-all ${
          item.is_controlled ? "mac-border-red mac-tint-red" : "border-gray-200 bg-white"
        } ${isSelected ? "ring-2 ring-blue-400" : ""}`}
        title={representativeBarcode !== "-" ? representativeBarcode : undefined}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h4 className="font-bold text-base leading-snug line-clamp-2">{item.item_name}</h4>
            <p className="text-xs text-gray-500 mt-1">
              인스턴스 {instanceCount}건
            </p>
          </div>

          {item.is_controlled && (
            <span className="inline-flex items-center gap-1 px-2 py-1 mac-solid-red text-white text-[10px] font-bold rounded shrink-0">
              <Shield className="w-3 h-3" />
              특별관리
            </span>
          )}
        </div>

        <div className="mt-3 text-sm text-gray-700 space-y-2">
          <div className="flex items-center justify-between gap-3">
            <span className="text-gray-600 shrink-0 whitespace-nowrap">GTIN</span>
            <span className="font-semibold min-w-0 truncate text-right" title={representativeGtin !== "-" ? representativeGtin : undefined}>
              {representativeGtin}
            </span>
          </div>
        </div>

        <div className="mt-3 text-xs font-semibold mac-text-blue">
          {isSelected ? "상세 닫기" : "상세 보기"}
        </div>
      </button>
    );
  };

  const renderInstancesTable = (item: HandoverInventoryItem) => {
    const sorted = sortInstancesByExpiryAsc(item.instances ?? []);
    const nowMs = Date.now();

    return (
      <div className="mt-4 border-2 border-gray-200 rounded-lg overflow-hidden">
        <div className="bg-gray-50 p-3 border-b-2 border-gray-200">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="font-bold truncate">{item.item_name}</div>
              <div className="text-sm text-gray-600">
                {item.quantity} ({UnitLabel(item.unit)}) · 인스턴스 {sorted.length}건
              </div>
            </div>
            <button
              onClick={() => setExpandedItemId(null)}
              className="px-3 py-1 border-2 border-gray-200 rounded-lg text-sm font-semibold bg-white"
            >
              닫기
            </button>
          </div>
        </div>

        {sorted.length === 0 ? (
          <div className="p-6 text-center text-gray-500">인스턴스가 없습니다.</div>
        ) : (
          <div className="overflow-x-auto bg-white">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-100">
                <tr>
                  <th className="text-left p-2 border-b border-gray-200">바코드</th>
                  <th className="text-left p-2 border-b border-gray-200">유효기한</th>
                  <th className="text-left p-2 border-b border-gray-200">개봉</th>
                  <th className="text-left p-2 border-b border-gray-200">잔량</th>
                  <th className="text-left p-2 border-b border-gray-200">메모</th>
                </tr>
              </thead>

              <tbody>
                {sorted.map((ins, idx) => {
                  const exp = ins.expires_at ? new Date(ins.expires_at) : null;
                  const expMs = exp ? exp.getTime() : null;
                  const isExpired = expMs !== null ? expMs < nowMs : false;
                  const isEmpty = ins.remaining_value === 0;
                  const openedAt = ins.opened_at ? new Date(ins.opened_at) : null;

                  return (
                    <tr
                      key={`${ins.barcode_id}-${idx}`}
                      className={`border-t border-gray-100 ${isEmpty ? "bg-gray-100 text-gray-400" : ""}`}
                    >
                      <td className="p-2 align-top">
                        <div className={`font-semibold break-all ${isEmpty ? "text-gray-400" : ""}`}>
                          {ins.barcode_id}
                        </div>
                      </td>

                      <td className="p-2 align-top whitespace-nowrap">
                        {exp ? (
                          <div className="flex items-center gap-2">
                            <span className={`font-semibold ${isExpired ? "mac-text-red" : ""}`}>
                              {exp.toLocaleString("ko-KR")}
                            </span>
                            {isExpired && (
                              <span className="inline-flex px-2 py-0.5 mac-solid-red text-white text-xs font-bold rounded">
                                만료
                              </span>
                            )}
                          </div>
                        ) : (
                          "-"
                        )}
                      </td>

                      <td className="p-2 align-top whitespace-nowrap">
                        {ins.is_opened ? (
                          <div>
                            <span className="inline-flex px-2 py-0.5 mac-tint-yellow text-yellow-800 text-xs font-bold rounded">
                              개봉
                            </span>
                            <div className="text-xs text-gray-600 mt-1">
                              {openedAt ? openedAt.toLocaleString("ko-KR") : "-"}
                            </div>
                          </div>
                        ) : (
                          <span className="inline-flex px-2 py-0.5 mac-tint-green text-green-800 text-xs font-bold rounded">
                            미개봉
                          </span>
                        )}
                      </td>

                      <td className="p-2 align-top whitespace-nowrap">
                        <span className={`font-bold ${isEmpty ? "text-gray-400" : ""}`}>{ins.remaining_value}</span>{" "}
                        <span className="text-gray-500">%</span>
                        {isEmpty && <div className="text-xs text-gray-500 mt-1">잔량 없음</div>}
                      </td>

                      <td className="p-2 align-top">
                        <div className={`break-words whitespace-pre-wrap ${isEmpty ? "text-gray-400" : "text-gray-700"}`}>
                          {ins.note ?? "-"}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  };

  const expandedItem: HandoverInventoryItem | null =
    expandedItemId && selectedDetail?.inventory_items
      ? selectedDetail.inventory_items.find((it) => it.item_id === expandedItemId) ?? null
      : null;

  return (
    <div className="flex flex-col h-[calc(100vh-180px)]">
      {/* 상단 헤더 */}
      <div className="bg-gray-50 border-2 border-gray-200 rounded-lg p-4 mb-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="p-2 bg-white border-2 border-gray-300 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-6 h-6 text-gray-700" />
          </button>

          <div className="p-2 bg-purple-100 rounded-lg">
            <Users className="w-8 h-8 text-purple-600" />
          </div>

          <div>
            <h2 className="font-bold text-xl mb-1">인수인계</h2>
            <p className="text-sm text-gray-600">교대 근무 시 인수인계 기록을 조회합니다.</p>
          </div>
        </div>
      </div>

      {/* 인수인계 리스트 */}
      <div className="flex-1 overflow-y-auto">
        <div className="flex items-center justify-between mb-3 gap-3">
          <h3 className="text-lg font-bold">인수인계 기록 ({listTotal}건)</h3>

          <div className="flex items-center gap-2">
            {/* size 변경 */}
            <select
              value={size}
              onChange={(e) => {
                const next = Number(e.target.value);
                setSize(next);
                setPage(1);
              }}
              className="px-2 py-1 border-2 border-gray-200 rounded-lg text-sm bg-white"
            >
              {[10, 20, 50, 100].map((n) => (
                <option key={n} value={n}>
                  {n}개씩
                </option>
              ))}
            </select>

            {/* 이전/다음 */}
            {(() => {
              const totalPages = Math.max(1, Math.ceil(listTotal / size));
              const canPrev = page > 1;
              const canNext = page < totalPages;

              return (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => canPrev && setPage(page - 1)}
                    disabled={!canPrev || listQuery.isFetching}
                    className="px-3 py-1 border-2 border-gray-200 rounded-lg text-sm font-semibold bg-white disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    이전
                  </button>

                  <span className="text-sm text-gray-600 min-w-[72px] text-center">
                    {page} / {totalPages}
                  </span>

                  <button
                    onClick={() => canNext && setPage(page + 1)}
                    disabled={!canNext || listQuery.isFetching}
                    className="px-3 py-1 border-2 border-gray-200 rounded-lg text-sm font-semibold bg-white disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    다음
                  </button>
                </div>
              );
            })()}

            {listQuery.isLoading && <span className="text-sm text-gray-500 ml-2">불러오는 중…</span>}
            {listQuery.isError && <span className="text-sm mac-text-red ml-2">리스트 조회 실패</span>}
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {listItems.map((record) => renderHandoverRecordCard(record))}
        </div>

        {!listQuery.isLoading && !listQuery.isError && listItems.length === 0 && (
          <div className="mt-6 text-center text-gray-500">인수인계 기록이 없습니다.</div>
        )}
      </div>

      {/* 상세 모달 */}
      {selectedHandoverId !== null && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-5xl max-h-[90vh] overflow-y-auto">
            {/* 모달 헤더 */}
            <div className="p-6 border-b-2 border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <Users className="w-8 h-8 text-purple-600" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold">인수인계 상세</h2>
                    <p className="text-sm text-gray-600 mt-1">ID: {selectedHandoverId}</p>
                  </div>
                </div>

                <button onClick={closeModal} className="p-2 rounded">
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            {/* 모달 내용 */}
            <div className="p-6 space-y-6">
              {detailQuery.isLoading && <div className="text-center text-gray-600">상세 정보를 불러오는 중…</div>}
              {detailQuery.isError && <div className="text-center mac-text-red">상세 조회 실패</div>}

              {selectedDetail && (
                <>
                  {/* 기본 정보 (슬림 요약 바) */}
                  <div className="bg-gray-50 border-2 border-gray-200 rounded-lg px-4 py-3">
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
                      <div className="flex items-center gap-2">
                        <span className="text-gray-600">인계</span>
                        <span className="font-semibold">{selectedDetail.from_user_name ?? "-"}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-gray-600">인수</span>
                        <span className="font-semibold">{selectedDetail.to_user_name}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-gray-600">총</span>
                        <span className="font-semibold">{selectedDetail.total_count}개</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-gray-600">향정</span>
                        <span className="font-semibold mac-text-red">{selectedDetail.controlled_count}개</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-gray-600">온도</span>
                        <span className="font-semibold mac-text-green">
                          {selectedDetail.temperature !== null && selectedDetail.temperature !== undefined
                            ? `${selectedDetail.temperature}°C`
                            : "-"}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 ml-auto">
                        <span className="text-gray-600">상태</span>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 mac-tint-green text-green-800 text-xs font-bold rounded">
                          완료
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* 미완료 업무 및 특이사항/요약 */}
                  {(selectedDetail.pending_tasks?.length > 0) || selectedDetail.memo || selectedDetail.summary ? (
                    <div className="flex flex-wrap gap-4">
                      {selectedDetail.pending_tasks?.length > 0 && (
                        <div className="flex-1 mac-tint-yellow border-2 mac-border-yellow rounded-lg p-4">
                          <div className="flex items-center gap-2 mb-3">
                            <AlertTriangle className="w-5 h-5 mac-text-yellow" />
                            <h3 className="font-bold text-orange-800">미완료 업무</h3>
                          </div>
                          <ul className="space-y-2">
                            {selectedDetail.pending_tasks.map((task, index) => (
                              <li key={index} className="flex items-start gap-2 text-sm mac-text-yellow">
                                <span className="mt-1">•</span>
                                <span>{task}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {selectedDetail.memo && (
                        <div className="flex-1 mac-tint-blue border-2 mac-border-blue rounded-lg p-4">
                          <h3 className="font-bold text-blue-800 mb-2">특이사항</h3>
                          <p className="text-sm mac-text-blue whitespace-pre-wrap">{selectedDetail.memo}</p>
                        </div>
                      )}

                      {selectedDetail.summary && (
                        <div className="flex-1 bg-gray-50 border-2 border-gray-200 rounded-lg p-4">
                          <h3 className="font-bold text-gray-800 mb-2">요약</h3>
                          <p className="text-sm text-gray-700 whitespace-pre-wrap">{selectedDetail.summary}</p>
                        </div>
                      )}
                    </div>
                  ) : null}

                  {/* 재고 목록(품목 카드 + 클릭 시 instances 테이블) */}
                  <div className="bg-white border-2 border-gray-200 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-4">
                      <Package className="w-5 h-5 text-gray-600" />
                      <h3 className="font-bold">재고 목록 ({selectedDetail.inventory_items?.length ?? 0}개)</h3>
                      <span className="text-xs text-gray-500 ml-auto">
                        품목을 클릭하면 바코드별 상세가 아래에 표시됩니다.
                      </span>
                    </div>

                    {/* ✅ 모달에서 카드 폭 확보 (대표 바코드 줄바꿈 방지에 도움) */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                      {(selectedDetail.inventory_items ?? []).map((item) => renderInventoryItemCard(item))}
                    </div>

                    {expandedItem && renderInstancesTable(expandedItem)}

                    {(selectedDetail.inventory_items ?? []).length === 0 && (
                      <div className="text-center text-gray-500 mt-4">재고 항목이 없습니다.</div>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* 모달 하단 */}
            <div className="p-6 border-t-2 border-gray-200 bg-gray-50">
              <button onClick={closeModal} className="w-full px-6 py-3 mac-solid-blue text-white rounded-lg font-bold">
                닫기
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
