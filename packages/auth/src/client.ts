import axios, { type AxiosError, type AxiosInstance, type InternalAxiosRequestConfig } from "axios";
import { isTokenExpired, tokenParse } from "./jwt";
import useAuthStore from "./store";

type AuthRequestConfig = InternalAxiosRequestConfig & { _retry?: boolean; _sessionVersion?: number };
export class AuthenticationChangedError extends Error {
  constructor() {
    super("Authentication changed while the request was pending");
    this.name = "AuthenticationChangedError";
  }
}

export class AuthenticationRequiredError extends Error {
  constructor(message: string = "Authentication required") {
    super(message);
    this.name = "AuthenticationRequiredError";
  }
}

export const convertToBearer = (token: string) => `Bearer ${token}`;

export function createSessionClient({
  postReissueToken,
  clearQueries,
}: {
  postReissueToken: (restore?: boolean) => Promise<string | null>;
  clearQueries: () => void;
}) {
  let refreshRequest: { sessionVersion: number; promise: Promise<string | null> } | null = null;
  const clearAuthState = () => {
    useAuthStore.getState().clearAccessToken();
    clearQueries();
  };
  const refreshAccessToken = (restore = false): Promise<string | null> => {
    const auth = useAuthStore.getState();
    if (refreshRequest?.sessionVersion === auth.sessionVersion) return refreshRequest.promise;
    const request = { sessionVersion: auth.sessionVersion, promise: Promise.resolve<string | null>(null) };
    let ownedVersion = auth.sessionVersion;
    const isCurrentSession = () => useAuthStore.getState().sessionVersion === ownedVersion;
    request.promise = (async () => {
      auth.setRefreshStatus("refreshing");
      auth.setLoading(true);
      try {
        const token = await postReissueToken(restore);
        if (!isCurrentSession()) throw new AuthenticationChangedError();
        if (token === null) {
          if (auth.isAuthenticated) {
            clearAuthState();
            ownedVersion = useAuthStore.getState().sessionVersion;
          }
          useAuthStore.getState().setRefreshStatus("failed");
          return null;
        }
        const previousUser = tokenParse(auth.accessToken)?.sub;
        if (previousUser != null && String(previousUser) !== String(tokenParse(token)?.sub)) {
          clearQueries();
          useAuthStore.getState().setAccessToken(token);
          throw new AuthenticationChangedError();
        }
        useAuthStore.getState().setRefreshedAccessToken(token, ownedVersion);
        return token;
      } catch (error) {
        if (!isCurrentSession()) throw new AuthenticationChangedError();
        const status = (error as AxiosError).response?.status;
        if (status === 401 || status === 403) {
          if (auth.isAuthenticated || auth.accessToken) clearAuthState();
          ownedVersion = useAuthStore.getState().sessionVersion;
          useAuthStore.getState().setRefreshStatus("failed");
          return null;
        }
        useAuthStore.getState().setRefreshStatus("retryable");
        throw error;
      } finally {
        if (isCurrentSession()) {
          useAuthStore.getState().setLoading(false);
          useAuthStore.getState().setInitialized(true);
        }
        if (refreshRequest === request) refreshRequest = null;
      }
    })();
    refreshRequest = request;
    return request.promise;
  };

  // HTTP requests, authentication initialization and socket reconnects share one refresh request.
  const getValidAccessToken = async (): Promise<string | null> => {
    const auth = useAuthStore.getState();
    if (refreshRequest?.sessionVersion === auth.sessionVersion) return refreshRequest.promise;
    const { accessToken: token, refreshStatus } = auth;
    if (refreshStatus === "failed" || refreshStatus === "redirecting") return null;
    // A token rejected by the server remains unusable even if its exp has not passed.
    if (token && !isTokenExpired(token) && refreshStatus !== "retryable") return token;
    return refreshAccessToken();
  };

  // 인증이 필요 없는 공용 API 요청에 사용
  const publicAxiosInstance: AxiosInstance = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_SERVER_URL,
    withCredentials: true,
  });

  // 인증이 필요한 모든 API 요청에 사용
  const axiosInstance: AxiosInstance = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_SERVER_URL,
    withCredentials: true,
  });

  // 1. 요청 인터셉터 (Request Interceptor)
  axiosInstance.interceptors.request.use(
    async (config: AuthRequestConfig) => {
      if (config._retry && config._sessionVersion !== useAuthStore.getState().sessionVersion)
        throw new AuthenticationChangedError();
      const sessionVersion = useAuthStore.getState().sessionVersion;
      const token = await getValidAccessToken();
      const currentAuth = useAuthStore.getState();
      if (
        sessionVersion !== currentAuth.sessionVersion &&
        (token !== null || currentAuth.refreshStatus !== "failed" || currentAuth.isAuthenticated)
      )
        throw new AuthenticationChangedError();
      (config as AuthRequestConfig)._sessionVersion = sessionVersion;
      if (token) {
        config.headers.Authorization = convertToBearer(token);
        return config;
      }
      throw new AuthenticationRequiredError();
    },
    (error) => Promise.reject(error),
  );

  // 2. 응답 인터셉터 (Response Interceptor)
  //    역할: 401 에러 시 access 재발급 1회 재시도 후 실패하면 로그인 페이지로 리다이렉트
  axiosInstance.interceptors.response.use(
    (response) => {
      if ((response.config as AuthRequestConfig)._sessionVersion !== useAuthStore.getState().sessionVersion)
        throw new AuthenticationChangedError();
      return response;
    },
    async (error: AxiosError) => {
      const status = error.response?.status;

      if (status === 401) {
        const originalRequest = error.config as AuthRequestConfig | undefined;
        if (originalRequest?._sessionVersion !== useAuthStore.getState().sessionVersion) {
          return Promise.reject(new AuthenticationChangedError());
        }

        if (originalRequest && !originalRequest._retry && useAuthStore.getState().refreshStatus !== "failed") {
          originalRequest._retry = true;

          try {
            const currentToken = useAuthStore.getState().accessToken;
            const alreadyRefreshed =
              currentToken &&
              !isTokenExpired(currentToken) &&
              originalRequest.headers.Authorization !== convertToBearer(currentToken);
            const reissuedAccessToken = alreadyRefreshed ? currentToken : await refreshAccessToken();

            if (reissuedAccessToken) {
              originalRequest.headers = originalRequest.headers ?? {};
              originalRequest.headers.Authorization = convertToBearer(reissuedAccessToken);
              return axiosInstance(originalRequest);
            }
          } catch (refreshError) {
            // Temporary failures keep the local session and let the caller retry.
            return Promise.reject(refreshError);
          }
        }

        if (useAuthStore.getState().refreshStatus !== "failed") {
          clearAuthState();
          useAuthStore.getState().setRefreshStatus("failed");
        }
      }

      return Promise.reject(error);
    },
  );

  const initializeSession = () => refreshAccessToken(true).catch(() => null);
  return { axiosInstance, publicAxiosInstance, getValidAccessToken, refreshAccessToken, initializeSession };
}
