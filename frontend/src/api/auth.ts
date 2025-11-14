import apiClient from "./client";
import type { AuthTokens, User } from "./types";

export const login = async (
  username: string,
  password: string,
): Promise<AuthTokens> => {
  const response = await apiClient.post<AuthTokens>("/auth/login/", {
    username,
    password,
  });

  return response.data;
};

export const refreshToken = async (refresh: string): Promise<AuthTokens> => {
  const response = await apiClient.post<Partial<AuthTokens>>("/auth/refresh/", {
    refresh,
  });

  if (!response.data.access) {
    throw new Error("Refresh token response missing access token");
  }

  return {
    access: response.data.access,
    refresh: response.data.refresh ?? refresh,
  };
};

export const getCurrentUser = async (): Promise<User> => {
  const response = await apiClient.get<User>("/auth/me/");
  return response.data;
};
