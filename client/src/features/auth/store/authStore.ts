import { create } from "zustand";
import type { PublicUser } from "../types";

export type AuthStatus = "loading" | "authenticated" | "guest";

interface AuthState {
  user: PublicUser | null;
  accessToken: string | null;
  status: AuthStatus;
  setSession: (user: PublicUser, accessToken: string) => void;
  clear: () => void;
  setStatus: (status: AuthStatus) => void;
}

/**
 * Access token lives in memory only (never localStorage — see docs/API_ARCHITECTURE.md),
 * so a full page reload always starts from `status: "loading"` and re-derives the
 * session from the httpOnly refresh cookie via `POST /auth/refresh` (see AuthProvider).
 */
export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  status: "loading",
  setSession: (user, accessToken) => set({ user, accessToken, status: "authenticated" }),
  clear: () => set({ user: null, accessToken: null, status: "guest" }),
  setStatus: (status) => set({ status }),
}));
