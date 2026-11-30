import { axiosInstance, publicAxiosInstance } from "@/utils/axiosInstance";

export type SignOutResponse = Record<string, never>;

export type SignOutRequest = Record<string, never>;

// Apple Auth Types
export interface RegisteredAppleAuthResponse {
  isRegistered: true;
  accessToken: string;
}

export interface UnregisteredAppleAuthResponse {
  isRegistered: false;
  nickname: null;
  email: string;
  profileImageUrl: null;
  signUpToken: string;
}

export type AppleAuthResponse = RegisteredAppleAuthResponse | UnregisteredAppleAuthResponse;

export interface AppleAuthRequest {
  code: string;
}

export interface RefreshTokenResponse {
  accessToken: string;
}

export type RefreshTokenRequest = Record<string, never>;

export interface EmailLoginResponse {
  accessToken: string;
}

export interface EmailLoginRequest {
  email: string;
  password: string;
}

export type AuthRedirectOptions = {
  redirectPath?: string;
};

export interface EmailVerificationResponse {
  signUpToken: string;
}

export interface EmailVerificationRequest {
  email: string;
  verificationCode: string;
}

// Kakao Auth Types
export interface RegisteredKakaoAuthResponse {
  isRegistered: true;
  accessToken: string;
}

export interface UnregisteredKakaoAuthResponse {
  isRegistered: false;
  nickname: string;
  email: string;
  profileImageUrl: string;
  signUpToken: string;
}

export type KakaoAuthResponse = RegisteredKakaoAuthResponse | UnregisteredKakaoAuthResponse;

export interface KakaoAuthRequest {
  code: string;
}

export type AccountResponse = undefined;

export interface SignUpResponse {
  accessToken: string;
}

export interface SignUpRequest {
  signUpToken: string;
  nickname: string;
  profileImageUrl: string;
  preparationStatus: string;
  interestedRegions: string[];
  interestedCountries: string[];
}

export interface EmailSignUpRequest {
  email: string;
  password: string;
}

export interface EmailSignUpResponse {
  signUpToken: string;
}

const sessionApi = { baseURL: "/api/session" };

export const authApi = {
  postSignOut: async (): Promise<SignOutResponse> => {
    const res = await axiosInstance.post<SignOutResponse>("/sign-out", undefined, sessionApi);
    return res.data;
  },

  postAppleAuth: async (data: AppleAuthRequest): Promise<AppleAuthResponse> => {
    const res = await publicAxiosInstance.post<AppleAuthResponse>("/apple", data, sessionApi);
    return res.data;
  },

  postRefreshToken: async (): Promise<RefreshTokenResponse> => {
    const res = await publicAxiosInstance.post<RefreshTokenResponse>("/reissue", undefined, sessionApi);
    return res.data;
  },

  postEmailLogin: async (data: EmailLoginRequest): Promise<EmailLoginResponse> => {
    const res = await publicAxiosInstance.post<EmailLoginResponse>("/email/sign-in", data, sessionApi);
    return res.data;
  },

  postEmailSignUp: async (data: EmailSignUpRequest): Promise<EmailSignUpResponse> => {
    const res = await publicAxiosInstance.post<EmailSignUpResponse>("/email/sign-up", data, sessionApi);
    return res.data;
  },

  postKakaoAuth: async (data: KakaoAuthRequest): Promise<KakaoAuthResponse> => {
    const res = await publicAxiosInstance.post<KakaoAuthResponse>("/kakao", data, sessionApi);
    return res.data;
  },

  deleteAccount: async (): Promise<AccountResponse> => {
    const res = await axiosInstance.delete<AccountResponse>("/quit", sessionApi);
    return res.data;
  },

  postSignUp: async (data: SignUpRequest): Promise<SignUpResponse> => {
    // 임시 성별, 생년월일 추가. API 변경 시 삭제
    const payload = {
      ...data,
      birth: "2000-01-01",
      gender: "PREFER_NOT_TO_SAY",
    };
    const res = await publicAxiosInstance.post<SignUpResponse>("/sign-up", payload, sessionApi);
    return res.data;
  },
};
