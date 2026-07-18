import axios, { isAxiosError } from "axios";
import { useAuthStore } from "@/features/auth/store/authStore";

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  withCredentials: true,
});

apiClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  try {
    const { data } = await apiClient.post("/auth/refresh");
    useAuthStore.getState().setSession(data.data.user, data.data.accessToken);
    return data.data.accessToken as string;
  } catch {
    useAuthStore.getState().clear();
    return null;
  }
}

apiClient.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config as (typeof error.config & { _retry?: boolean }) | undefined;

    if (error.response?.status === 401 && original && !original._retry && !original.url?.endsWith("/auth/refresh")) {
      original._retry = true;
      refreshPromise ??= refreshAccessToken();
      const newToken = await refreshPromise;
      refreshPromise = null;

      if (newToken) {
        original.headers.Authorization = `Bearer ${newToken}`;
        return apiClient(original);
      }
    }

    return Promise.reject(error);
  }
);

export interface ApiFieldError {
  field: string;
  message: string;
}

export interface ApiErrorShape {
  code: string;
  message: string;
  details?: ApiFieldError[];
}

export function getApiError(err: unknown): ApiErrorShape | null {
  if (isAxiosError(err) && err.response?.data && typeof err.response.data === "object" && "error" in err.response.data) {
    return (err.response.data as { error: ApiErrorShape }).error;
  }
  return null;
}
