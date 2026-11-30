import { create } from "zustand";
import { persist } from "zustand/middleware";
import { isTokenExpired, tokenParse } from "./jwt";

import { UserRole } from "./role";

const parseUserRole = (role: string | undefined): UserRole | null => {
  if (role === UserRole.MENTOR || role === UserRole.MENTEE || role === UserRole.ADMIN) {
    return role;
  }

  return null;
};

const parseHomeUniversityId = (homeUniversity: string | undefined): number | null => {
  const homeUniversityId = Number(homeUniversity);

  return Number.isInteger(homeUniversityId) && homeUniversityId > 0 ? homeUniversityId : null;
};

type RefreshStatus = "idle" | "refreshing" | "success" | "retryable" | "failed" | "redirecting";
type ClientRole = UserRole.MENTOR | UserRole.MENTEE;

const parseAuthToken = (token: string | null) => {
  if (!token || isTokenExpired(token)) {
    return {
      serverRole: null,
      homeUniversityId: null,
    };
  }

  const payload = tokenParse(token);

  return {
    serverRole: parseUserRole(payload?.role),
    homeUniversityId: parseHomeUniversityId(payload?.home_university),
  };
};

const resolveClientRole = (serverRole: UserRole | null, currentClientRole: ClientRole | null): ClientRole | null => {
  if (serverRole === UserRole.ADMIN) {
    return currentClientRole ?? UserRole.MENTOR;
  }

  if (serverRole === UserRole.MENTOR || serverRole === UserRole.MENTEE) {
    return serverRole;
  }

  return null;
};

const authenticatedTokenState = (token: string, clientRole: ClientRole | null) => {
  const { serverRole, homeUniversityId } = parseAuthToken(token);
  return {
    accessToken: token,
    serverRole,
    clientRole: resolveClientRole(serverRole, clientRole),
    homeUniversityId,
    isAuthenticated: true,
    isLoading: false,
    isInitialized: true,
    refreshStatus: "success" as const,
  };
};

interface AuthState {
  sessionVersion: number;
  accessToken: string | null;
  serverRole: UserRole | null;
  clientRole: ClientRole | null;
  homeUniversityId: number | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isInitialized: boolean;
  refreshStatus: RefreshStatus;

  setAccessToken: (token: string) => void;
  setRefreshedAccessToken: (token: string, expectedSessionVersion: number) => void;
  clearAccessToken: (status?: "failed" | "redirecting") => void;
  setClientRole: (role: ClientRole) => void;
  setLoading: (loading: boolean) => void;
  setInitialized: (initialized: boolean) => void;
  setRefreshStatus: (status: RefreshStatus) => void;
}

const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      sessionVersion: 0,
      accessToken: null,
      serverRole: null,
      clientRole: null,
      homeUniversityId: null,
      isAuthenticated: false,
      isLoading: false,
      isInitialized: false,
      refreshStatus: "idle",

      setAccessToken: (token) => {
        set((state) => ({
          ...authenticatedTokenState(token, state.clientRole),
          sessionVersion: state.sessionVersion + 1,
        }));
      },

      setRefreshedAccessToken: (token, expectedSessionVersion) => {
        set((state) =>
          state.sessionVersion === expectedSessionVersion ? authenticatedTokenState(token, state.clientRole) : {},
        );
      },

      clearAccessToken: (status = "failed") => {
        set((state) => ({
          sessionVersion: state.sessionVersion + 1,
          accessToken: null,
          serverRole: null,
          clientRole: null,
          homeUniversityId: null,
          isAuthenticated: false,
          isLoading: false,
          isInitialized: true,
          refreshStatus: status,
        }));
      },

      setClientRole: (role) => {
        set((state) => {
          if (state.serverRole !== UserRole.ADMIN) {
            return {};
          }

          return { clientRole: role };
        });
      },

      setLoading: (loading) => {
        set({ isLoading: loading });
      },

      setInitialized: (initialized) => {
        set({ isInitialized: initialized });
      },

      setRefreshStatus: (status) => {
        set({ refreshStatus: status });
      },
    }),
    {
      name: "auth-storage",
      partialize: ({ clientRole }) => ({ clientRole }),
      merge: (persisted, current) => {
        const role = (persisted as { clientRole?: ClientRole } | null)?.clientRole;
        return { ...current, clientRole: role === UserRole.MENTOR || role === UserRole.MENTEE ? role : null };
      },
    },
  ),
);

export default useAuthStore;

const SESSION_CHANGE_KEY = "solid-session-change";
export function announceAccountChange() {
  try {
    localStorage.setItem(SESSION_CHANGE_KEY, crypto.randomUUID());
  } catch {
    // Cookie-based restoration still works when browser storage is unavailable.
  }
}

export function finishSignOut(destination: "/" | "/login?reauth=1", clearQueries: () => void) {
  useAuthStore.getState().clearAccessToken("redirecting");
  clearQueries();
  announceAccountChange();
  window.location.replace(destination);
}

export function watchAccountChanges() {
  const onStorage = (event: StorageEvent) => {
    if (event.key === SESSION_CHANGE_KEY) window.location.reload();
  };
  const onPageShow = (event: PageTransitionEvent) => {
    if (event.persisted) window.location.reload();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener("pageshow", onPageShow);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("pageshow", onPageShow);
  };
}
