import { refreshRequest } from "./api/auth.api";
import { useAuthStore } from "./store/authStore";

// Module-level (not component-local) on purpose: React 18 StrictMode mounts every
// component twice in dev (mount → effect → cleanup → mount → effect), so a ref or
// state guard inside RootLayout would still let two concurrent /auth/refresh calls
// through. Since refresh tokens rotate (old one deleted, new one issued) and reuse of
// an already-rotated token revokes the whole session family, two near-simultaneous
// calls with the same stale cookie made the second one look like a replay attack and
// wiped the session that had just been restored. A module-level promise survives the
// StrictMode remount, so only one refresh ever actually fires per page load.
let bootstrapPromise: Promise<void> | null = null;

export function bootstrapAuth(): Promise<void> {
  bootstrapPromise ??= refreshRequest()
    .then(({ user, accessToken }) => useAuthStore.getState().setSession(user, accessToken))
    .catch(() => useAuthStore.getState().clear());

  return bootstrapPromise;
}
