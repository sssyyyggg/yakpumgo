import { get } from "./client";

export interface UserMini {
  user_id: number;
  user_name: string;
  role: string;
}

export interface UserDetail {
  user_id: number;
  user_name: string;
  role?: string;
  name?: string;
}

export interface ResponsibleMini {
  responsibility_id: number;
  started_at: string; // Assuming datetime comes as ISO string
  created_at: string; // Assuming datetime comes as ISO string
  summary: string;
  memo?: string | null;
  user: UserMini;
}

export interface UserResponsibleOut {
  has_responsible: boolean;
  responsible?: ResponsibleMini | null;
}

/**
 * 현재 책임자 정보를 조회합니다.
 */
export const getCurrentResponsible = async (): Promise<UserResponsibleOut> => {
  return await get<UserResponsibleOut>("/user/responsible");
};

/**
 * 사용자 정보를 조회합니다.
 */
export const getUserById = async (userId: number): Promise<UserDetail> => {
  return await get<UserDetail>(`/user/${userId}`);
};
