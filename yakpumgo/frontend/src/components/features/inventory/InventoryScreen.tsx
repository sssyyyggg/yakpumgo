import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Search, Package, Shield, Calendar, ClipboardList } from "lucide-react";

import { fetchInventoryItems, type InventoryListItem } from "@/api/inventory";
import { formatDateToYyyyMmDd } from "@/components/common/ui/utils";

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

const formatNumber = (value?: number | null) => {
  if (value === null || value === undefined) return "-";
  return value.toLocaleString("en-US");
};


const HANGUL_L_TABLE = ["?", "?", "?", "?", "?", "?", "?", "?", "?", "?", "?", "?", "?", "?", "?", "?", "?", "?", "?"];
const HANGUL_V_TABLE = ["?", "?", "?", "?", "?", "?", "?", "?", "?", "?", "?", "?", "?", "?", "?", "?", "?", "?", "?", "?", "?"];
const HANGUL_T_TABLE = ["", "?", "?", "?", "?", "?", "?", "?", "?", "?", "?", "?", "?", "?", "?", "?", "?", "?", "?", "?", "?", "?", "?", "?", "?", "?", "?", "?"];

const HANGUL_L_INDEX = new Map(HANGUL_L_TABLE.map((value, index) => [value, index] as const));
const HANGUL_V_INDEX = new Map(HANGUL_V_TABLE.map((value, index) => [value, index] as const));
const HANGUL_T_INDEX = new Map(HANGUL_T_TABLE.map((value, index) => [value, index] as const));

const V_COMBINE: Record<string, string> = {
  "??": "?",
  "??": "?",
  "??": "?",
  "??": "?",
  "??": "?",
  "??": "?",
  "??": "?",
  "??": "?",
  "??": "?",
  "??": "?",
  "??": "?",
};

const V_SPLIT: Record<string, string> = {
  "?": "?",
  "?": "?",
  "?": "?",
  "?": "?",
  "?": "?",
  "?": "?",
  "?": "?",
  "?": "?",
  "?": "?",
  "?": "?",
  "?": "?",
};

const T_COMBINE: Record<string, string> = {
  "??": "?",
  "??": "?",
  "??": "?",
  "??": "?",
  "??": "?",
  "??": "?",
  "??": "?",
  "??": "?",
  "??": "?",
  "??": "?",
  "??": "?",
};

const T_SPLIT: Record<string, [string, string]> = {
  "?": ["?", "?"],
  "?": ["?", "?"],
  "?": ["?", "?"],
  "?": ["?", "?"],
  "?": ["?", "?"],
  "?": ["?", "?"],
  "?": ["?", "?"],
  "?": ["?", "?"],
  "?": ["?", "?"],
  "?": ["?", "?"],
  "?": ["?", "?"],
};

const L_DOUBLE: Record<string, string> = {
  "??": "?",
  "??": "?",
  "??": "?",
  "??": "?",
  "??": "?",
};

const isHangulSyllable = (char: string) => {
  if (!char) return false;
  const code = char.charCodeAt(0);
  return code >= 0xac00 && code <= 0xd7a3;
};

const composeSyllable = (l: string, v: string, t: string = "") => {
  const lIndex = HANGUL_L_INDEX.get(l);
  const vIndex = HANGUL_V_INDEX.get(v);
  const tIndex = HANGUL_T_INDEX.get(t ?? "");
  if (lIndex === undefined || vIndex === undefined || tIndex === undefined) return l + v + (t ?? "");
  const code = 0xac00 + (lIndex * 21 + vIndex) * 28 + tIndex;
  return String.fromCharCode(code);
};

const decomposeSyllable = (char: string) => {
  const code = char.charCodeAt(0) - 0xac00;
  const lIndex = Math.floor(code / (21 * 28));
  const vIndex = Math.floor((code % (21 * 28)) / 28);
  const tIndex = code % 28;
  return {
    l: HANGUL_L_TABLE[lIndex],
    v: HANGUL_V_TABLE[vIndex],
    t: HANGUL_T_TABLE[tIndex],
  };
};

const applyHangulInput = (prev: string, input: string) => {
  if (!input) return prev;
  const last = prev.slice(-1);
  const isConsonant = HANGUL_L_INDEX.has(input) || HANGUL_T_INDEX.has(input);
  const isVowel = HANGUL_V_INDEX.has(input);

  if (!isConsonant && !isVowel) {
    return prev + input;
  }

  const replaceLast = (next: string) => prev.slice(0, -1) + next;

  if (isConsonant) {
    if (!last) return prev + input;

    if (isHangulSyllable(last)) {
      const { l, v, t } = decomposeSyllable(last);
      if (!t) {
        if (HANGUL_T_INDEX.has(input)) {
          return replaceLast(composeSyllable(l, v, input));
        }
      } else {
        const combined = T_COMBINE[`${t}${input}`];
        if (combined) {
          return replaceLast(composeSyllable(l, v, combined));
        }
      }
      return prev + input;
    }

    if (HANGUL_L_INDEX.has(last)) {
      const combined = L_DOUBLE[`${last}${input}`];
      if (combined) {
        return replaceLast(combined);
      }
    }

    return prev + input;
  }

  if (!last) return prev + composeSyllable("?", input);

  if (isHangulSyllable(last)) {
    const { l, v, t } = decomposeSyllable(last);
    if (!t) {
      const combinedVowel = V_COMBINE[`${v}${input}`];
      if (combinedVowel) {
        return replaceLast(composeSyllable(l, combinedVowel));
      }
      return prev + composeSyllable("?", input);
    }

    if (t) {
      const split = T_SPLIT[t];
      if (split) {
        const [first, second] = split;
        const left = composeSyllable(l, v, first);
        const right = composeSyllable(second, input);
        return prev.slice(0, -1) + left + right;
      }
      const left = composeSyllable(l, v, "");
      const right = composeSyllable(t, input);
      return prev.slice(0, -1) + left + right;
    }
  }

  if (HANGUL_L_INDEX.has(last)) {
    return replaceLast(composeSyllable(last, input));
  }

  if (HANGUL_V_INDEX.has(last)) {
    const combined = V_COMBINE[`${last}${input}`];
    if (combined) return replaceLast(combined);
  }

  return prev + composeSyllable("?", input);
};

const applyHangulBackspace = (prev: string) => {
  if (!prev) return prev;
  const last = prev.slice(-1);

  if (isHangulSyllable(last)) {
    const { l, v, t } = decomposeSyllable(last);
    if (t) {
      return prev.slice(0, -1) + composeSyllable(l, v);
    }
    const simplifiedVowel = V_SPLIT[v];
    if (simplifiedVowel) {
      return prev.slice(0, -1) + composeSyllable(l, simplifiedVowel);
    }
    return prev.slice(0, -1) + l;
  }

  if (HANGUL_V_INDEX.has(last)) {
    const simplifiedVowel = V_SPLIT[last];
    if (simplifiedVowel) {
      return prev.slice(0, -1) + simplifiedVowel;
    }
    return prev.slice(0, -1);
  }

  return prev.slice(0, -1);
};

const KEYBOARD_LAYOUTS = {
  en: [
    ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"],
    ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
    ["a", "s", "d", "f", "g", "h", "j", "k", "l"],
    ["z", "x", "c", "v", "b", "n", "m"],
  ],
  kr: [
    ["?", "?", "?", "?", "?", "?", "?", "?", "?", "?"],
    ["?", "?", "?", "?", "?", "?", "?", "?", "?"],
    ["?", "?", "?", "?", "?", "?", "?"],
    ["?", "?", "?", "?", "?"],
  ],
} as const;

export function InventoryScreen() {
  const navigate = useNavigate();
  const listRef = useRef<HTMLDivElement | null>(null);
  const didResetRef = useRef(false);

  const [searchValue, setSearchValue] = useState("");
  const [appliedQuery, setAppliedQuery] = useState("");
  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);
  const [keyboardMode, setKeyboardMode] = useState<"en" | "kr">("en");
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

  const keyboardRows = KEYBOARD_LAYOUTS[keyboardMode];

  const handleKeyboardInput = (value: string) => {
    setSearchValue((prev) => {
      if (keyboardMode === "kr") return applyHangulInput(prev, value);
      return `${prev}${value}`;
    });
  };

  const handleKeyboardBackspace = () => {
    setSearchValue((prev) => {
      if (keyboardMode === "kr") return applyHangulBackspace(prev);
      return prev.slice(0, -1);
    });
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
            className="p-2 bg-white border-2 border-gray-300 rounded-lg   transition-colors"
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
                readOnly
                inputMode="none"
                onClick={() => setIsKeyboardOpen(true)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleApply();
                }}
                placeholder="약품명으로 검색하세요"
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:mac-border-blue"
              />
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleApply}
                className="flex items-center gap-2 px-4 py-3 mac-solid-blue text-white rounded-lg font-semibold "
              >
                <Search className="w-4 h-4" />
                검색
              </button>
              <button
                onClick={handleShowAll}
                className="px-4 py-3 bg-gray-100 text-gray-700 rounded-lg font-semibold "
              >
                전체 보기
              </button>
              <button
                onClick={handleClear}
                className="px-4 py-3 bg-gray-100 text-gray-700 rounded-lg font-semibold "
              >
                초기화
              </button>
            </div>
          </div>
          {isKeyboardOpen && (
            <div className="border-2 border-gray-200 rounded-lg p-3 bg-gray-50">
              <div className="space-y-2">
                {keyboardRows.map((row) => (
                  <div key={row.join("")} className="flex flex-wrap gap-2">
                    {row.map((key) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => handleKeyboardInput(key)}
                        className="min-w-[44px] px-3 py-2 bg-white border-2 border-gray-300 rounded-md font-semibold"
                      >
                        {keyboardMode === "en" ? key.toUpperCase() : key}
                      </button>
                    ))}
                  </div>
                ))}
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setKeyboardMode((prev) => (prev === "en" ? "kr" : "en"))}
                    className="min-w-[90px] px-3 py-2 bg-white border-2 border-gray-300 rounded-md font-semibold"
                  >
                    {keyboardMode === "en" ? "?" : "?"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleKeyboardInput(" " )}
                    className="flex-1 min-w-[140px] px-3 py-2 bg-white border-2 border-gray-300 rounded-md font-semibold"
                  >
                    SPACE
                  </button>
                  <button
                    type="button"
                    onClick={handleKeyboardBackspace}
                    className="min-w-[90px] px-3 py-2 bg-white border-2 border-gray-300 rounded-md font-semibold"
                  >
                    BACK
                  </button>
                  <button
                    type="button"
                    onClick={() => setSearchValue("")}
                    className="min-w-[90px] px-3 py-2 bg-white border-2 border-gray-300 rounded-md font-semibold"
                  >
                    CLEAR
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      handleApply();
                      setIsKeyboardOpen(false);
                    }}
                    className="min-w-[90px] px-3 py-2 mac-solid-blue text-white rounded-md font-semibold"
                  >
                    ??
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsKeyboardOpen(false)}
                    className="min-w-[90px] px-3 py-2 bg-gray-200 text-gray-700 rounded-md font-semibold"
                  >
                    ??
                  </button>
                </div>
              </div>
            </div>
          )}
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <button
              onClick={() => toggleFilter("disposalPending")}
              className={`px-3 py-2 rounded-lg border-2 font-semibold transition-colors ${
                filters.disposalPending
                  ? "mac-tint-red mac-border-red mac-text-red"
                  : "bg-white border-gray-300 text-gray-700 "
              }`}
            >
              {FILTER_LABELS.disposalPending}
            </button>
            <button
              onClick={() => toggleFilter("narcotic")}
              className={`px-3 py-2 rounded-lg border-2 font-semibold transition-colors ${
                filters.narcotic
                  ? "mac-tint-red mac-border-red mac-text-red"
                  : "bg-white border-gray-300 text-gray-700 "
              }`}
            >
              {FILTER_LABELS.narcotic}
            </button>
            <button
              onClick={() => toggleFilter("opened")}
              className={`px-3 py-2 rounded-lg border-2 font-semibold transition-colors ${
                filters.opened
                  ? "mac-tint-yellow mac-border-yellow text-yellow-800"
                  : "bg-white border-gray-300 text-gray-700 "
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
          <div className="mac-tint-red border-2 mac-border-red rounded-lg p-6 mac-text-red">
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
                  className="bg-white border-2 border-gray-200 rounded-lg p-3 shadow-sm  transition-all"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-sm line-clamp-2">{item.item_name}</p>
                      <p className="text-xs text-gray-500 mt-1">단위: {item.unit ?? "-"}</p>
                    </div>
                    {item.is_controlled && (
                      <span className="inline-flex items-center gap-1 px-2 py-1 mac-solid-red text-white text-[10px] font-bold rounded">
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
                          className="inline-flex items-center px-2 py-1 mac-tint-blue mac-text-blue text-[10px] font-bold rounded"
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
                      <span className="font-semibold">{formatDateToYyyyMmDd(item.expires_at) || '-'}</span>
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
