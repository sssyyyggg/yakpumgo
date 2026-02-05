// src/store/handoverStore.ts
import { createStore } from "./createStore";
import type { User } from "@/store/authStore";

export type HandoverStep =
  | "TAG_FROM"
  | "TAG_TO"
  | "MEMO"
  | "AUDIT"
  | "RECONCILE"
  | "SUMMARY"
  | "DONE";

export type RemainingUpdate = {
  barcode_id: string;
  remaining_percent: number; // 0~100
};

export type AdjustInbound = {
  barcode_id: string;
  item_id: number;
  expires_at?: string | null;
  remaining_percent: number; // 0~100
  note?: string | null;
  enabled: boolean; // UI 체크
};

export type AdjustOutbound = {
  instance_id: number;
  quantity: number; // 기본 1
  note?: string | null;
  enabled: boolean; // UI 체크
};

export type AdjustDisposal = {
  instance_id: number;
  note?: string | null;
  enabled: boolean; // UI 체크
};

export interface HandoverStartParams {
  fromUser: User;
  reason: string;
  memoText?: string;

  totalCount: number;
  controlledCount: number;

  handoverId?: number;
  scannedBarcodeIds?: string[];
  remainingUpdates?: RemainingUpdate[];

  adjustInbound?: AdjustInbound[];
  adjustOutbound?: AdjustOutbound[];
  adjustDisposal?: AdjustDisposal[];
}

interface HandoverState {
  active: boolean;
  step: HandoverStep;

  taggingArmed: boolean;
  armTagging: () => void;
  disarmTagging: () => void;

  reason: string;
  memoText: string;

  totalCount: number;
  controlledCount: number;

  fromUser: User | null;
  toUser: User | null;

  handoverId: number;
  scannedBarcodeIds: string[];
  remainingUpdates: RemainingUpdate[];

  adjustInbound: AdjustInbound[];
  adjustOutbound: AdjustOutbound[];
  adjustDisposal: AdjustDisposal[];

  lastError: string | null;
  lastConsumedAt: number | null;

  start: (params: HandoverStartParams) => void;
  setMemo: (memoText: string) => void;

  setAuditResult: (params: {
    scannedBarcodeIds: string[];
    remainingUpdates: RemainingUpdate[];
  }) => void;

  setReconcileResult: (params: {
    adjustInbound: AdjustInbound[];
    adjustOutbound: AdjustOutbound[];
    adjustDisposal: AdjustDisposal[];
  }) => void;

  setHandoverId: (handoverId: number) => void;

  goAudit: () => void;
  goReconcile: () => void;
  reset: () => void;

  consumeTag: (
    taggedUser: User,
    currentUser: User | null
  ) => { consumed: boolean; error?: string };
}

export const useHandoverStore = createStore<HandoverState>((set, get) => ({
  active: false,
  step: "TAG_FROM",

  taggingArmed: false,
  armTagging: () => set({ taggingArmed: true }, false, "handover/armTagging"),
  disarmTagging: () => set({ taggingArmed: false }, false, "handover/disarmTagging"),

  reason: "",
  memoText: "",

  totalCount: 0,
  controlledCount: 0,

  fromUser: null,
  toUser: null,

  handoverId: 0,
  scannedBarcodeIds: [],
  remainingUpdates: [],

  adjustInbound: [],
  adjustOutbound: [],
  adjustDisposal: [],

  lastError: null,
  lastConsumedAt: null,

  start: ({
    fromUser,
    reason,
    memoText,
    totalCount,
    controlledCount,
    handoverId,
    scannedBarcodeIds,
    remainingUpdates,
    adjustInbound,
    adjustOutbound,
    adjustDisposal,
  }: HandoverStartParams) =>
    set(
      {
        active: true,
        step: "TAG_FROM",

        taggingArmed: false,
        fromUser,
        toUser: null,

        reason,
        memoText: memoText ?? "",

        totalCount,
        controlledCount,

        handoverId: Number(handoverId ?? 0),
        scannedBarcodeIds: scannedBarcodeIds ?? [],
        remainingUpdates: remainingUpdates ?? [],

        adjustInbound: adjustInbound ?? [],
        adjustOutbound: adjustOutbound ?? [],
        adjustDisposal: adjustDisposal ?? [],

        lastError: null,
        lastConsumedAt: null,
      },
      false,
      "handover/start"
    ),

  setMemo: (memoText: string) =>
    set({ memoText }, false, "handover/setMemo"),

  setAuditResult: ({ scannedBarcodeIds, remainingUpdates }) =>
    set({ scannedBarcodeIds, remainingUpdates }, false, "handover/setAuditResult"),

  setReconcileResult: ({ adjustInbound, adjustOutbound, adjustDisposal }) =>
    set(
      { adjustInbound, adjustOutbound, adjustDisposal },
      false,
      "handover/setReconcileResult"
    ),

  setHandoverId: (handoverId: number) =>
    set({ handoverId: Number(handoverId) }, false, "handover/setHandoverId"),

  goAudit: () => set({ step: "AUDIT" }, false, "handover/goAudit"),
  goReconcile: () => set({ step: "RECONCILE" }, false, "handover/goReconcile"),

  reset: () =>
    set(
      {
        active: false,
        step: "TAG_FROM",
        
        taggingArmed: false,

        reason: "",
        memoText: "",

        totalCount: 0,
        controlledCount: 0,

        fromUser: null,
        toUser: null,

        handoverId: 0,
        scannedBarcodeIds: [],
        remainingUpdates: [],

        adjustInbound: [],
        adjustOutbound: [],
        adjustDisposal: [],

        lastError: null,
        lastConsumedAt: null,
      },
      false,
      "handover/reset"
    ),

  consumeTag: (taggedUser: User, _currentUser: User | null) => {
    const s = get();
    if (!s.active) return { consumed: false };

    if (s.step !== "TAG_FROM" && s.step !== "TAG_TO") {
      return { consumed: true };
    }

    const now = Date.now();

    if (s.step === "TAG_FROM") {
      const expected = s.fromUser;
      if (!expected) {
        const error = "담당자(인계자) 정보가 없습니다. 다시 시작하세요.";
        set(
          { lastError: error, lastConsumedAt: now },
          false,
          "handover/tagFromNoExpected"
        );
        return { consumed: true, error };
      }

      if (taggedUser.id !== expected.id) {
        const error = "인계자 카드가 아닙니다. 현재 담당자 카드로 태깅하세요.";
        set(
          { lastError: error, lastConsumedAt: now },
          false,
          "handover/tagFromMismatch"
        );
        return { consumed: true, error };
      }

      if ((taggedUser.role ?? "").toUpperCase() === "UNAUTHORIZED") {
        const error = "권한 없는 카드입니다.";
        set(
          { lastError: error, lastConsumedAt: now },
          false,
          "handover/tagFromUnauthorized"
        );
        return { consumed: true, error };
      }

      set(
        { fromUser: taggedUser, step: "TAG_TO", lastError: null, lastConsumedAt: now },
        false,
        "handover/tagFromOk"
      );
      return { consumed: true };
    }

    const from = s.fromUser;
    if (!from) {
      const error = "인계자 정보가 없습니다. 다시 시작하세요.";
      set(
        { lastError: error, lastConsumedAt: now },
        false,
        "handover/tagToNoFrom"
      );
      return { consumed: true, error };
    }

    if (taggedUser.id === from.id) {
      const error = "인수자는 인계자와 다른 카드여야 합니다.";
      set(
        { lastError: error, lastConsumedAt: now },
        false,
        "handover/tagToSameAsFrom"
      );
      return { consumed: true, error };
    }

    if ((taggedUser.role ?? "").toUpperCase() === "UNAUTHORIZED") {
      const error = "권한 없는 카드입니다.";
      set(
        { lastError: error, lastConsumedAt: now },
        false,
        "handover/tagToUnauthorized"
      );
      return { consumed: true, error };
    }

    set(
      { toUser: taggedUser, step: "DONE", lastError: null, lastConsumedAt: now },
      false,
      "handover/tagToOk"
    );
    return { consumed: true };
  },
}));
