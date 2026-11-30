import { publicAxiosInstance } from "@/utils/axiosInstance";
import { isTokenExpired } from "@/utils/jwtUtils";

export default async function postReissueToken(restore = false): Promise<string | null> {
  const { data } = await publicAxiosInstance.post<{ accessToken?: string; authenticated?: false }>(
    restore ? "/restore" : "/reissue",
    undefined,
    { baseURL: "/api/session" },
  );
  if (restore && data.authenticated === false) return null;
  if (!data.accessToken || isTokenExpired(data.accessToken)) throw new Error("유효한 액세스 토큰을 받지 못했습니다.");
  return data.accessToken;
}
