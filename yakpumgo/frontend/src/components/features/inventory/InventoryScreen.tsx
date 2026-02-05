import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Search, Package, Shield, Calendar, ClipboardList } from "lucide-react";

import { fetchInventoryItems, type InventoryListItem } from "@/api/inventory";

type FilterKey = "disposalPending" | "narcotic" | "opened";

type MethodLabelMap = Record<string, string>;

const FILTER_LABELS: Record<FilterKey, string> = {
  disposalPending: "폐기 대기",
  narcotic: "특별관리",
  opened: "개봉됨",
};

const METHOD_LABELS: MethodLabelMap = {
  SHADING: "차광 보관",
  PSYCHOTROPIC: "정신성 약물",
  FREEZING: "냉동 보관",
};

const normalizeMethodToken = (value: string) => value.trim().replace(/^['"]|['"]$/g, "");

const parseMethodLabels = (raw?: string | null) => {
  if (!raw) return [];
  const trimmed = raw.trim();
  if (!trimmed) return [];

  const stripped = trimmed.replace(/^\{|\}$/g, "");
  const tokens = stripped.split(",").map(normalizeMethodToken).filter(Boolean);

  return tokens
    .filter((token) => token.toLowerCase() !== "none" && token.toLowerCase() !== "null")
    .map((token) => METHOD_LABELS[token] ?? METHOD_LABELS[token.toUpperCase()] ?? token);
};

const formatDate = (value?: string | null) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-US");
};

const formatNumber = (value?: number | null) => {
  if (value === null || value === undefined) return "-";
  return value.toLocaleString("en-US");
};

export function InventoryScreen() {
  const navigate = useNavigate();
  const listRef = useRef<HTMLDivElement | null>(null);
  const didResetRef = useRef(false);

  const [searchValue, setSearchValue] = useState("");
  const [appliedQuery, setAppliedQuery] = useState("");
  const [filters, setFilters] = useState<Record<FilterKey, boolean>>({
    disposalPending: false,
    narcotic: false,
    opened: false,
  });
  const [page, setPage] = useState(0);
  const [size] = useState(40);
  const [items, setItems] = useState<InventoryListItem[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [resetToken, setResetToken] = useState(0);

  const listQuery = useQuery({
    queryKey: ["inventory", "items", appliedQuery, filters, page, size, resetToken],
    queryFn: () =>
      fetchInventoryItems({
        q: appliedQuery || undefined,
        disposalPending: filters.disposalPending || undefined,
        narcotic: filters.narcotic || undefined,
        opened: filters.opened || undefined,
        page,
        size,
      }),
  });

  const total = listQuery.data?.total ?? 0;

  useEffect(() => {
    if (!listQuery.data) return;
    const nextItems = listQuery.data.items ?? [];
    setItems((prev) => (page === 0 ? nextItems : [...prev, ...nextItems]));
    setHasMore((page + 1) * size < total);
  }, [listQuery.data, page, size, total]);

  useEffect(() => {
    if (!didResetRef.current) {
      didResetRef.current = true;
      return;
    }
    setPage(0);
    setItems([]);
    setHasMore(true);
  }, [appliedQuery, filters.disposalPending, filters.narcotic, filters.opened, resetToken]);

  const handleApply = () => {
    setAppliedQuery(searchValue.trim());
    setPage(0);
    setResetToken((prev) => prev + 1);
  };

  const handleShowAll = () => {
    setSearchValue("");
    setAppliedQuery("");
    setPage(0);
    setItems([]);
    setHasMore(true);
    setResetToken((prev) => prev + 1);
    listRef.current?.scrollTo({ top: 0 });
  };

  const handleClear = () => {
    setSearchValue("");
    setAppliedQuery("");
    setFilters({ disposalPending: false, narcotic: false, opened: false });
    setPage(0);
    setItems([]);
    setHasMore(true);
    setResetToken((prev) => prev + 1);
    listRef.current?.scrollTo({ top: 0 });
  };

  const toggleFilter = (key: FilterKey) => {
    setFilters((prev) => ({ ...prev, [key]: !prev[key] }));
    setResetToken((prev) => prev + 1);
  };

  const handleScroll = () => {
    if (!listRef.current || listQuery.isLoading || !hasMore) return;
    const { scrollTop, scrollHeight, clientHeight } = listRef.current;
    if (scrollHeight - scrollTop - clientHeight < 160) {
      setPage((prev) => prev + 1);
    }
  };

  const listState = useMemo(() => {
    if (listQuery.isLoading && items.length === 0) return "loading";
    if (listQuery.isError) return "error";
    if (items.length === 0) return "empty";
    return "ready";
  }, [listQuery.isError, listQuery.isLoading, items.length]);

  return (
    <div className="flex flex-col h-[calc(100vh-180px)]">
      <div className="bg-gray-50 border-2 border-gray-200 rounded-lg p-4 mb-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="p-2 bg-white border-2 border-gray-300 rounded-lg hover:bg-gray-100 hover:border-gray-400 transition-colors"
          >
            <ArrowLeft className="w-6 h-6 text-gray-700" />
          </button>
          <div className="flex-1">
            <h2 className="font-bold text-xl mb-1">재고 현황</h2>
          </div>
        </div>
      </div>

      <div className="bg-white border-2 border-gray-200 rounded-lg p-4 mb-6">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex-1 min-w-[220px]">
              <input
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleApply();
                }}
                placeholder="약품명으로 검색하세요"
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
              />
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleApply}
                className="flex items-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700"
              >
                <Search className="w-4 h-4" />
                검색
              </button>
              <button
                onClick={handleShowAll}
                className="px-4 py-3 bg-gray-100 text-gray-700 rounded-lg font-semibold hover:bg-gray-200"
              >
                전체 보기
              </button>
              <button
                onClick={handleClear}
                className="px-4 py-3 bg-gray-100 text-gray-700 rounded-lg font-semibold hover:bg-gray-200"
              >
                초기화
              </button>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <button
              onClick={() => toggleFilter("disposalPending")}
              className={`px-3 py-2 rounded-lg border-2 font-semibold transition-colors ${
                filters.disposalPending
                  ? "bg-red-100 border-red-300 text-red-700"
                  : "bg-white border-gray-300 text-gray-700 hover:border-red-300"
              }`}
            >
              {FILTER_LABELS.disposalPending}
            </button>
            <button
              onClick={() => toggleFilter("narcotic")}
              className={`px-3 py-2 rounded-lg border-2 font-semibold transition-colors ${
                filters.narcotic
                  ? "bg-red-100 border-red-300 text-red-700"
                  : "bg-white border-gray-300 text-gray-700 hover:border-red-300"
              }`}
            >
              {FILTER_LABELS.narcotic}
            </button>
            <button
              onClick={() => toggleFilter("opened")}
              className={`px-3 py-2 rounded-lg border-2 font-semibold transition-colors ${
                filters.opened
                  ? "bg-yellow-100 border-yellow-300 text-yellow-800"
                  : "bg-white border-gray-300 text-gray-700 hover:border-yellow-300"
              }`}
            >
              {FILTER_LABELS.opened}
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto" ref={listRef} onScroll={handleScroll}>
        {listState === "loading" && (
          <div className="flex flex-col items-center justify-center text-center text-gray-400 py-16">
            <Package className="w-16 h-16 mb-4 animate-pulse" />
            <p className="text-lg font-semibold">재고를 불러오는 중입니다...</p>
          </div>
        )}

        {listState === "error" && (
          <div className="bg-red-50 border-2 border-red-200 rounded-lg p-6 text-red-700">
            <p className="font-bold mb-2">재고 정보를 불러올 수 없습니다.</p>
            <p className="text-sm">잠시 후 다시 시도해주세요.</p>
          </div>
        )}

        {listState === "empty" && (
          <div className="flex flex-col items-center justify-center text-center text-gray-400 py-16">
            <ClipboardList className="w-16 h-16 mb-4" />
            <p className="text-lg font-semibold">검색 결과가 없습니다.</p>
            <p className="text-sm">필터를 조정하거나 검색어를 변경해주세요.</p>
          </div>
        )}

        {listState === "ready" && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
            {items.map((item) => {
              const remaining = item.remaining_value ?? null;
              const methodLabels = parseMethodLabels(item.method);
              return (
                <div
                  key={`${item.item_id}-${item.expires_at ?? "none"}-${item.remaining_value ?? "na"}`}
                  className="bg-white border-2 border-gray-200 rounded-lg p-3 shadow-sm hover:shadow-md transition-all"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-sm line-clamp-2">{item.item_name}</p>
                      <p className="text-xs text-gray-500 mt-1">단위: {item.unit ?? "-"}</p>
                    </div>
                    {item.is_controlled && (
                      <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-600 text-white text-[10px] font-bold rounded">
                        <Shield className="w-3 h-3" />
                        특별관리
                      </span>
                    )}
                  </div>

                  {methodLabels.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {methodLabels.map((label) => (
                        <span
                          key={label}
                          className="inline-flex items-center px-2 py-1 bg-blue-100 text-blue-700 text-[10px] font-bold rounded"
                        >
                          {label}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="mt-3 text-xs text-gray-700 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-500">잔여량</span>
                      <span className="font-semibold">{remaining === null ? "-" : `${formatNumber(remaining)}%`}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-500 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        만료일
                      </span>
                      <span className="font-semibold">{formatDate(item.expires_at)}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {listQuery.isLoading && items.length > 0 && (
          <div className="flex items-center justify-center text-sm text-gray-500 py-4">
            더 불러오는 중...
          </div>
        )}
      </div>
    </div>
  );
}
