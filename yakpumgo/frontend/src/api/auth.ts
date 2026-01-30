import { postJson, MOCK_FLAGS } from "@/api/client";

export interface UntagUserRequest {
  user_id: number;
}

export const untagUser = (payload: UntagUserRequest) => {
  if (MOCK_FLAGS.auth) return Promise.resolve();
  // API CALL: POST /user/untag
  return postJson<void>("/user/untag", payload);
};
