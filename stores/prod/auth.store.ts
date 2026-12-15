/**
 * stores/prod/auth.store.ts
 * Auth store for the real backend.
 *
 * Owns client state only: the access token and whether the app knows who is
 * signed in. The user object is server state and lives in useMe()
 * (hooks/resources/prod/User.r.ts), never here.
 *
 * "Remember me": a session started with remember = false is kept in memory
 * only. It is never written to SecureStore, so it ends when the app is
 * closed. The default is to remember.
 *
 * Consumers:
 *  - api/client.ts reads `token` to authenticate requests
 *  - the root layout calls `hydrate()` once at boot and reads `status` to
 *    pick the public or the signed-in route groups
 *  - auth hooks call `setSession` / `clearSession`
 * It imports nothing from the api layer, which avoids import cycles.
 */
import * as SecureStore from "expo-secure-store";
import { create } from "zustand";

const TOKEN_KEY = "userToken";

/** loading: token not read yet. authed: token present. guest: no token. */
export type AuthStatus = "loading" | "authed" | "guest";

type AuthState = {
  token: string | null;
  status: AuthStatus;
  /** Reads the stored token. Call once at boot, before rendering routes. */
  hydrate: () => Promise<void>;
  /** Starts a session. `remember: false` keeps the token in memory only. */
  setSession: (token: string, opts?: { remember?: boolean }) => Promise<void>;
  /** Signs out locally. Safe to call when already signed out. */
  clearSession: () => Promise<void>;
};

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  status: "loading",

  hydrate: async () => {
    try {
      const token = await SecureStore.getItemAsync(TOKEN_KEY);
      set({ token, status: token ? "authed" : "guest" });
    } catch {
      set({ token: null, status: "guest" });
    }
  },

  setSession: async (token, opts) => {
    const remember = opts?.remember ?? true;
    if (remember) {
      await SecureStore.setItemAsync(TOKEN_KEY, token);
    } else {
      // Make sure an older remembered token cannot outlive this session.
      await SecureStore.deleteItemAsync(TOKEN_KEY).catch(() => {});
    }
    set({ token, status: "authed" });
  },

  clearSession: async () => {
    // Update state first so the UI reacts immediately; storage cleanup follows.
    set({ token: null, status: "guest" });
    await SecureStore.deleteItemAsync(TOKEN_KEY).catch(() => {});
  },
}));
