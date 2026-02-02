import { createStore } from "./createStore";

export interface User {
  id: number;
  name: string;
  role: string;
}

interface AuthState {
  isTagged: boolean;
  currentUser: User | null;
  justLoggedOut: boolean;
  setJustLoggedOut: (value: boolean) => void;
  login: (user: User) => void;
  resetAuth: () => void;
  logout: () => void;
}

export const useAuthStore = createStore<AuthState>((set) => ({
  isTagged: false,
  currentUser: null,
  justLoggedOut: false,
  setJustLoggedOut: (value) =>
    set({ justLoggedOut: value }, false, "setJustLoggedOut"),
  login: (user) => {
    console.log("[AuthProvider] login function called with user:", user);
    set(
      {
        isTagged: true,
        currentUser: user,
        justLoggedOut: false,
      },
      false,
      "login"
    );
  },
  resetAuth: () =>
    set(
      {
        isTagged: false,
        currentUser: null,
      },
      false,
      "resetAuth"
    ),
  logout: () =>
    set(
      {
        isTagged: false,
        currentUser: null,
        justLoggedOut: true,
      },
      false,
      "logout"
    ),
}), "AuthStore");
