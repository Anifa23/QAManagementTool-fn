import axios, { AxiosError, type AxiosInstance, type InternalAxiosRequestConfig } from "axios";
import { clearApiToken, getApiToken } from "./session-token";
import { API_ORIGIN } from "./site";
import type { ApiErrorBody } from "@/types";

/** Every API call goes through here: it adds the signed-in person's token. */
export const api: AxiosInstance = axios.create({
  baseURL: `${API_ORIGIN}/api/v1`,
  headers: { "Content-Type": "application/json" },
  timeout: 30000,
});

type RetriableConfig = InternalAxiosRequestConfig & { retriedWithFreshToken?: boolean };

api.interceptors.request.use(async (config) => {
  config.headers.Authorization = `Bearer ${await getApiToken()}`;
  return config;
});

// A refused token is usually one that ran out while the tab was asleep. Fetch
// a new one and try once more. If the sign-in itself has ended, getApiToken
// sends the person to the sign-in page.
api.interceptors.response.use(undefined, async (error: AxiosError) => {
  const config = error.config as RetriableConfig | undefined;
  if (error.response?.status === 401 && config && !config.retriedWithFreshToken) {
    clearApiToken();
    config.retriedWithFreshToken = true;
    return api(config);
  }
  return Promise.reject(error);
});

const FALLBACK_MESSAGE = "Something went wrong. Please try again.";
const OFFLINE_MESSAGE = "We couldn't reach the server. Check your connection and try again.";

/**
 * The message to show a person for a failed request. The API already writes
 * its errors in plain words, so prefer its message over a generic one.
 */
export function errorMessage(error: unknown): string {
  if (error instanceof AxiosError) {
    const body = error.response?.data as Partial<ApiErrorBody> | undefined;
    if (body && typeof body.message === "string" && body.message) return body.message;
    if (!error.response) return OFFLINE_MESSAGE;
  }
  return FALLBACK_MESSAGE;
}

/** The HTTP status of a failed request, or undefined if there was no answer. */
export function errorStatus(error: unknown): number | undefined {
  return error instanceof AxiosError ? error.response?.status : undefined;
}
