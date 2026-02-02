import { create } from "zustand";
import { devtools, type StateCreator } from "zustand/middleware";

export const createStore = <T>(
  initializer: StateCreator<T, [], []>,
  name?: string
) => {
  const withDevtools = devtools(initializer, { name });
  return create<T>()(import.meta.env.DEV ? withDevtools : initializer);
};
