import { get, post } from "./client";
import type {
  OutboundCommitIn,
  OutboundCommitOut,
  OutboundHistoryDetailOut,
  OutboundHistoryListOut,
  OutboundValidateIn,
  ValidationResult,
} from "./schemas/outbound";

export const validateOutbound = (payload: OutboundValidateIn) =>
  post<ValidationResult>("/outbound/validate", payload);

export const commitOutbound = (payload: OutboundCommitIn) =>
  post<OutboundCommitOut>("/outbound/commit", payload);

export const getOutboundHistory = (params: { from?: string; to?: string; user_id?: number; page?: number; size?: number; }) =>
  get<OutboundHistoryListOut>("/outbound/history", { params });

export const getOutboundHistoryDetail = (sessionId: string) =>
  get<OutboundHistoryDetailOut>(`/outbound/history/${sessionId}`);