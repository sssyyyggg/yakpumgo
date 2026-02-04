import { get, post } from "./client";
import type {
  DiscardCommitIn,
  DiscardCommitOut,
  DiscardHistoryDetailOut,
  DiscardHistoryListOut,
  DiscardValidateIn,
  ValidationResult,
} from "./schemas/discard";

export const validateDiscard = (payload: DiscardValidateIn) =>
  post<ValidationResult>("/discard/validate", payload);

export const commitDiscard = (payload: DiscardCommitIn) =>
  post<DiscardCommitOut>("/discard/commit", payload);

export const getDiscardHistory = (params: { from?: string; to?: string; user_id?: number; page?: number; size?: number; }) =>
  get<DiscardHistoryListOut>("/discard/history", { params });

export const getDiscardHistoryDetail = (sessionId: string) =>
  get<DiscardHistoryDetailOut>(`/discard/history/${sessionId}`);
