import { AuthenticationRequiredError } from "@solid-connect/auth/client";
import { getPageAccess } from "@solid-connect/auth/routes";
import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query";
import type { AxiosError } from "axios";
import { showIconToast } from "@/lib/toast/showIconToast";
import { shouldSkipGlobalErrorToast } from "./errorToastMeta";

type ErrorResponse = {
  message?: string;
};

const DEFAULT_ERROR_MESSAGE = "오류가 발생했습니다. 다시 시도해주세요.";

const isUnauthorized = (status?: number) => status === 401;

const resolveErrorMessage = (error: AxiosError<ErrorResponse>) =>
  error.response?.data?.message || error.message || DEFAULT_ERROR_MESSAGE;

const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error, query) => {
      if (shouldSkipGlobalErrorToast(query.meta)) return;

      const axiosError = error as AxiosError<ErrorResponse>;
      const status = axiosError?.response?.status;
      if (isUnauthorized(status)) return;

      const errorMessage = resolveErrorMessage(axiosError);
      showIconToast("logo", errorMessage);
    },
  }),
  mutationCache: new MutationCache({
    onError: (error, _variables, _context, mutation) => {
      if (shouldSkipGlobalErrorToast(mutation.options.meta)) return;

      const axiosError = error as AxiosError<ErrorResponse>;
      const status = axiosError?.response?.status;

      if (isUnauthorized(status) || error instanceof AuthenticationRequiredError) {
        if (typeof window !== "undefined" && getPageAccess(window.location.pathname) === "public") {
          showIconToast("logo", "로그인이 필요한 작업이에요. 다시 로그인해주세요.");
        }
        return;
      }

      const errorMessage = resolveErrorMessage(axiosError);
      showIconToast("logo", errorMessage);
    },
  }),
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 데이터 신선도(5분)
      gcTime: 30 * 60 * 1000, // 캐시 보존시간(30분)
      retry: (failureCount, error) => {
        const status = (error as AxiosError | undefined)?.response?.status;
        if (status === 401) return false; // 인증 오류는 재시도 X
        return failureCount < 1; // 그 외에는 최대 1회까지 재시도
      },
      refetchOnWindowFocus: false, // 창 포커스 복귀 시 refetch 비활성
    },
  },
});

export default queryClient;
