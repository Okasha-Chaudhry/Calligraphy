import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import type { CookieOptions } from "express";
import { env, isProduction } from "../config/env.js";
import type { UserRole } from "../models/User.model.js";

export const ACCESS_TOKEN_TTL_SECONDS = 15 * 60;
export const REFRESH_TOKEN_TTL_DAYS = 30;
export const REFRESH_COOKIE_NAME = "refreshToken";

export interface AccessTokenPayload {
  sub: string;
  role: UserRole;
}

export function signAccessToken(payload: AccessTokenPayload): string {
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, { expiresIn: ACCESS_TOKEN_TTL_SECONDS });
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  return jwt.verify(token, env.JWT_ACCESS_SECRET) as AccessTokenPayload;
}

/**
 * Refresh tokens are opaque random values, not JWTs — only their SHA-256 hash is ever
 * persisted (User.refreshTokens[].tokenHash), so a database leak doesn't hand out
 * usable sessions. JWT_REFRESH_SECRET is folded in as an HMAC key purely so the hash
 * can't be brute-forced offline even though the raw token is high-entropy already.
 *
 * The user id is embedded as a plaintext prefix (not secret — it's already visible to
 * an authenticated client) so `POST /auth/refresh` can look up the owning user directly
 * instead of scanning every user's refreshTokens[] for a hash match.
 */
export function generateRefreshToken(userId: string): string {
  return `${userId}.${crypto.randomBytes(48).toString("hex")}`;
}

export function parseRefreshToken(rawToken: string): { userId: string; secret: string } | null {
  const separatorIndex = rawToken.indexOf(".");
  if (separatorIndex === -1) return null;
  return {
    userId: rawToken.slice(0, separatorIndex),
    secret: rawToken.slice(separatorIndex + 1),
  };
}

export function hashRefreshToken(rawToken: string): string {
  return crypto.createHmac("sha256", env.JWT_REFRESH_SECRET).update(rawToken).digest("hex");
}

export function refreshTokenExpiry(): Date {
  return new Date(Date.now() + REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000);
}

export function refreshCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: "strict",
    path: "/api/v1/auth",
    maxAge: REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000,
  };
}

export function hashOpaqueToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

export function generateOpaqueToken(): { raw: string; hash: string } {
  const raw = crypto.randomBytes(32).toString("hex");
  return { raw, hash: hashOpaqueToken(raw) };
}
