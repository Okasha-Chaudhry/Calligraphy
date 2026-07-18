import { apiClient } from "@/lib/api/client";
import type { PublicUser } from "../types";

export interface SessionResponse {
  user: PublicUser;
  accessToken: string;
}

export async function registerRequest(input: {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  newsletterOptIn?: boolean;
}): Promise<SessionResponse> {
  const { data } = await apiClient.post("/auth/register", input);
  return data.data;
}

export async function loginRequest(input: { email: string; password: string }): Promise<SessionResponse> {
  const { data } = await apiClient.post("/auth/login", input);
  return data.data;
}

export async function refreshRequest(): Promise<SessionResponse> {
  const { data } = await apiClient.post("/auth/refresh");
  return data.data;
}

export async function logoutRequest(): Promise<void> {
  await apiClient.post("/auth/logout");
}

export async function forgotPasswordRequest(input: { email: string }): Promise<{ message: string }> {
  const { data } = await apiClient.post("/auth/forgot-password", input);
  return data.data;
}

export async function resetPasswordRequest(input: { token: string; password: string }): Promise<{ message: string }> {
  const { data } = await apiClient.post("/auth/reset-password", input);
  return data.data;
}

export async function verifyEmailRequest(input: { token: string }): Promise<{ message: string }> {
  const { data } = await apiClient.post("/auth/verify-email", input);
  return data.data;
}

export async function resendVerificationRequest(input: { email: string }): Promise<{ message: string }> {
  const { data } = await apiClient.post("/auth/resend-verification", input);
  return data.data;
}
