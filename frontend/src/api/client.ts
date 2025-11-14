import axios, {
  AxiosError,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from "axios";

type TokenSnapshot = {
  accessToken: string | null;
  refreshToken: string | null;
};

type AuthTokenHandlers = {
  getTokens: () => TokenSnapshot;
  setTokens: (accessToken: string | null, refreshToken: string | null) => void;
  logout: () => void;
};

let authTokenHandlers: AuthTokenHandlers | null = null;

export const registerAuthTokenHandlers = (handlers: AuthTokenHandlers) => {
  authTokenHandlers = handlers;
};

const apiClient = axios.create({
  baseURL: "http://localhost:8000/api",
});

const isRefreshEndpoint = (url?: string) =>
  typeof url === "string" && url.includes("/auth/refresh/");

apiClient.interceptors.request.use((config) => {
  const accessToken = authTokenHandlers?.getTokens().accessToken;

  if (accessToken) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${accessToken}`;
  }

  return config;
});

type RetriableRequest = InternalAxiosRequestConfig & {
  _retry?: boolean;
};

apiClient.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetriableRequest | undefined;
    const status = error.response?.status;

    const shouldAttemptRefresh =
      Boolean(authTokenHandlers) &&
      status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isRefreshEndpoint(originalRequest.url);

    if (shouldAttemptRefresh) {
      originalRequest!._retry = true;

      const { refreshToken } = authTokenHandlers!.getTokens();

      if (!refreshToken) {
        authTokenHandlers?.logout();
        return Promise.reject(error);
      }

      try {
        const refreshResponse = await apiClient.post<{
          access: string;
          refresh?: string;
        }>("/auth/refresh/", {
          refresh: refreshToken,
        });

        const newAccessToken = refreshResponse.data.access;
        const newRefreshToken = refreshResponse.data.refresh ?? refreshToken;

        authTokenHandlers?.setTokens(newAccessToken, newRefreshToken);

        originalRequest.headers = originalRequest.headers ?? {};
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

        return apiClient(originalRequest);
      } catch (refreshError) {
        authTokenHandlers?.logout();
        return Promise.reject(refreshError);
      }
    }

    if (status === 401 && isRefreshEndpoint(originalRequest?.url)) {
      authTokenHandlers?.logout();
    }

    return Promise.reject(error);
  },
);

export default apiClient;
