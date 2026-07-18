import type { Request, Response } from "express";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { AppError } from "../../utils/AppError.js";
import { REFRESH_COOKIE_NAME, refreshCookieOptions } from "../../lib/tokens.js";
import {
  forgotPassword,
  getUserById,
  googleLogin,
  loginUser,
  logoutAllSessions,
  logoutUser,
  refreshSession,
  registerUser,
  resendVerification,
  resetPassword,
  serializeUser,
  verifyEmail,
  type SessionResult,
} from "./auth.service.js";

function requestMeta(req: Request) {
  return {
    userAgent: req.headers["user-agent"] ?? "",
    ip: req.ip ?? "",
  };
}

function sendSession(res: Response, session: SessionResult): void {
  res.cookie(REFRESH_COOKIE_NAME, session.refreshToken, refreshCookieOptions());
  res.status(200).json({
    success: true,
    data: { user: serializeUser(session.user), accessToken: session.accessToken },
  });
}

export const register = asyncHandler(async (req, res) => {
  const session = await registerUser(req.body, requestMeta(req));
  res.cookie(REFRESH_COOKIE_NAME, session.refreshToken, refreshCookieOptions());
  res.status(201).json({
    success: true,
    data: { user: serializeUser(session.user), accessToken: session.accessToken },
  });
});

export const login = asyncHandler(async (req, res) => {
  const session = await loginUser(req.body, requestMeta(req));
  sendSession(res, session);
});

export const google = asyncHandler(async (req, res) => {
  const session = await googleLogin(req.body, requestMeta(req));
  sendSession(res, session);
});

export const refresh = asyncHandler(async (req, res) => {
  const rawToken = req.cookies[REFRESH_COOKIE_NAME] as string | undefined;
  const session = await refreshSession(rawToken, requestMeta(req));
  sendSession(res, session);
});

export const logout = asyncHandler(async (req, res) => {
  const rawToken = req.cookies[REFRESH_COOKIE_NAME] as string | undefined;
  await logoutUser(rawToken);
  res.clearCookie(REFRESH_COOKIE_NAME, { path: "/api/v1/auth" });
  res.status(200).json({ success: true, data: null });
});

export const logoutAll = asyncHandler(async (req, res) => {
  if (!req.user) throw new AppError("UNAUTHORIZED", "Authentication required");
  await logoutAllSessions(req.user.sub);
  res.clearCookie(REFRESH_COOKIE_NAME, { path: "/api/v1/auth" });
  res.status(200).json({ success: true, data: null });
});

export const forgotPasswordHandler = asyncHandler(async (req, res) => {
  await forgotPassword(req.body);
  res.status(200).json({
    success: true,
    data: { message: "If that email is registered, a reset link has been sent." },
  });
});

export const resetPasswordHandler = asyncHandler(async (req, res) => {
  await resetPassword(req.body);
  res.status(200).json({ success: true, data: { message: "Password updated. Please log in again." } });
});

export const verifyEmailHandler = asyncHandler(async (req, res) => {
  await verifyEmail(req.body);
  res.status(200).json({ success: true, data: { message: "Email verified." } });
});

export const resendVerificationHandler = asyncHandler(async (req, res) => {
  await resendVerification(req.body);
  res.status(200).json({
    success: true,
    data: { message: "If that email is registered and unverified, a new link has been sent." },
  });
});

export const me = asyncHandler(async (req, res) => {
  if (!req.user) throw new AppError("UNAUTHORIZED", "Authentication required");
  const user = await getUserById(req.user.sub);
  res.status(200).json({ success: true, data: { user: serializeUser(user) } });
});
