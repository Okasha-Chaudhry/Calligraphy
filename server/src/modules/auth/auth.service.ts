import { OAuth2Client } from "google-auth-library";
import { AppError } from "../../utils/AppError.js";
import { logger } from "../../lib/logger.js";
import { sendEmail } from "../../lib/email.js";
import { env } from "../../config/env.js";
import { User, type UserDocument } from "../../models/User.model.js";
import {
  generateOpaqueToken,
  generateRefreshToken,
  hashOpaqueToken,
  hashRefreshToken,
  parseRefreshToken,
  refreshTokenExpiry,
  signAccessToken,
} from "../../lib/tokens.js";
import { verifyEmailTemplate } from "../../emails/templates/verifyEmail.js";
import { resetPasswordTemplate } from "../../emails/templates/resetPassword.js";
import type {
  ForgotPasswordInput,
  GoogleLoginInput,
  LoginInput,
  RegisterInput,
  ResendVerificationInput,
  ResetPasswordInput,
  VerifyEmailInput,
} from "./auth.validation.js";

const EMAIL_VERIFICATION_TTL_MS = 24 * 60 * 60 * 1000;
const PASSWORD_RESET_TTL_MS = 15 * 60 * 1000;

export interface RequestMeta {
  userAgent: string;
  ip: string;
}

export interface SessionResult {
  user: UserDocument;
  accessToken: string;
  refreshToken: string;
}

export interface PublicUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  avatar?: { url: string; publicId: string };
  phone?: string;
  isEmailVerified: boolean;
  preferences: UserDocument["preferences"];
  isActive: boolean;
  lastLoginAt?: Date;
  createdAt: Date;
}

export function serializeUser(user: UserDocument): PublicUser {
  return {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    role: user.role,
    avatar: user.avatar,
    phone: user.phone,
    isEmailVerified: user.isEmailVerified,
    preferences: user.preferences,
    isActive: user.isActive,
    lastLoginAt: user.lastLoginAt,
    createdAt: (user as unknown as { createdAt: Date }).createdAt,
  };
}

async function issueSession(user: UserDocument, meta: RequestMeta): Promise<{ accessToken: string; refreshToken: string }> {
  const accessToken = signAccessToken({ sub: user.id, role: user.role });
  const refreshToken = generateRefreshToken(user.id);

  user.refreshTokens.push({
    tokenHash: hashRefreshToken(refreshToken),
    userAgent: meta.userAgent,
    ip: meta.ip,
    createdAt: new Date(),
    expiresAt: refreshTokenExpiry(),
  });
  await user.save();

  return { accessToken, refreshToken };
}

async function sendVerificationEmail(user: UserDocument): Promise<void> {
  const { raw, hash } = generateOpaqueToken();
  user.emailVerification = { tokenHash: hash, expiresAt: new Date(Date.now() + EMAIL_VERIFICATION_TTL_MS) };
  await user.save();

  const verifyUrl = `${env.CLIENT_URL}/verify-email?token=${raw}`;
  const { subject, html } = verifyEmailTemplate({ firstName: user.firstName, verifyUrl });
  try {
    await sendEmail({ to: user.email, subject, html });
  } catch (err) {
    logger.error({ err, userId: user.id }, "Failed to send verification email");
  }
}

export async function registerUser(input: RegisterInput, meta: RequestMeta): Promise<SessionResult> {
  const existing = await User.findOne({ email: input.email });
  if (existing) {
    throw new AppError("CONFLICT", "An account with this email already exists");
  }

  const user = await User.create({
    firstName: input.firstName,
    lastName: input.lastName,
    email: input.email,
    password: input.password,
    preferences: { newsletterOptIn: input.newsletterOptIn },
  });

  await sendVerificationEmail(user);
  const { accessToken, refreshToken } = await issueSession(user, meta);

  return { user, accessToken, refreshToken };
}

export async function loginUser(input: LoginInput, meta: RequestMeta): Promise<SessionResult> {
  const user = await User.findOne({ email: input.email }).select("+password +refreshTokens");
  if (!user || !user.password || !(await user.comparePassword(input.password))) {
    throw new AppError("UNAUTHORIZED", "Invalid email or password");
  }
  if (!user.isActive) {
    throw new AppError("FORBIDDEN", "This account has been deactivated");
  }

  user.lastLoginAt = new Date();
  const { accessToken, refreshToken } = await issueSession(user, meta);

  return { user, accessToken, refreshToken };
}

export async function googleLogin(input: GoogleLoginInput, meta: RequestMeta): Promise<SessionResult> {
  if (!env.GOOGLE_CLIENT_ID) {
    throw new AppError("VALIDATION_ERROR", "Google login is not configured on this server");
  }

  const client = new OAuth2Client(env.GOOGLE_CLIENT_ID);
  let payload;
  try {
    const ticket = await client.verifyIdToken({ idToken: input.idToken, audience: env.GOOGLE_CLIENT_ID });
    payload = ticket.getPayload();
  } catch {
    throw new AppError("UNAUTHORIZED", "Invalid Google credential");
  }
  if (!payload?.email || !payload.sub) {
    throw new AppError("UNAUTHORIZED", "Invalid Google credential");
  }

  let user = await User.findOne({ $or: [{ googleId: payload.sub }, { email: payload.email.toLowerCase() }] }).select(
    "+refreshTokens"
  );

  if (!user) {
    user = await User.create({
      firstName: payload.given_name ?? "Atelier",
      lastName: payload.family_name ?? "Customer",
      email: payload.email.toLowerCase(),
      googleId: payload.sub,
      isEmailVerified: payload.email_verified ?? true,
      preferences: { newsletterOptIn: false },
    });
  } else if (!user.googleId) {
    user.googleId = payload.sub;
    if (payload.email_verified) user.isEmailVerified = true;
  }

  if (!user.isActive) {
    throw new AppError("FORBIDDEN", "This account has been deactivated");
  }

  user.lastLoginAt = new Date();
  const { accessToken, refreshToken } = await issueSession(user, meta);

  return { user, accessToken, refreshToken };
}

export async function refreshSession(rawToken: string | undefined, meta: RequestMeta): Promise<SessionResult> {
  if (!rawToken) {
    throw new AppError("UNAUTHORIZED", "Missing refresh token");
  }

  const parsed = parseRefreshToken(rawToken);
  if (!parsed) {
    throw new AppError("UNAUTHORIZED", "Invalid refresh token");
  }

  const user = await User.findById(parsed.userId).select("+refreshTokens");
  if (!user) {
    throw new AppError("UNAUTHORIZED", "Invalid refresh token");
  }

  const tokenHash = hashRefreshToken(rawToken);
  const record = user.refreshTokens.find((t) => t.tokenHash === tokenHash);

  if (!record) {
    // Presented hash isn't a live session for this user — either forged or an
    // already-rotated token being replayed. Either way, kill the whole family.
    user.refreshTokens = [];
    await user.save();
    throw new AppError("UNAUTHORIZED", "Session invalid, please log in again");
  }

  user.refreshTokens = user.refreshTokens.filter((t) => t.tokenHash !== tokenHash);

  if (record.expiresAt.getTime() < Date.now()) {
    await user.save();
    throw new AppError("UNAUTHORIZED", "Session expired, please log in again");
  }

  const { accessToken, refreshToken } = await issueSession(user, meta);

  return { user, accessToken, refreshToken };
}

export async function logoutUser(rawToken: string | undefined): Promise<void> {
  if (!rawToken) return;
  const parsed = parseRefreshToken(rawToken);
  if (!parsed) return;

  const tokenHash = hashRefreshToken(rawToken);
  await User.updateOne({ _id: parsed.userId }, { $pull: { refreshTokens: { tokenHash } } });
}

export async function logoutAllSessions(userId: string): Promise<void> {
  await User.updateOne({ _id: userId }, { $set: { refreshTokens: [] } });
}

export async function forgotPassword(input: ForgotPasswordInput): Promise<void> {
  const user = await User.findOne({ email: input.email });
  if (!user) return; // don't reveal whether the email is registered

  const { raw, hash } = generateOpaqueToken();
  user.passwordReset = { tokenHash: hash, expiresAt: new Date(Date.now() + PASSWORD_RESET_TTL_MS) };
  await user.save();

  const resetUrl = `${env.CLIENT_URL}/reset-password?token=${raw}`;
  const { subject, html } = resetPasswordTemplate({ firstName: user.firstName, resetUrl });
  try {
    await sendEmail({ to: user.email, subject, html });
  } catch (err) {
    logger.error({ err, userId: user.id }, "Failed to send password reset email");
  }
}

export async function resetPassword(input: ResetPasswordInput): Promise<void> {
  const tokenHash = hashOpaqueToken(input.token);
  const user = await User.findOne({ "passwordReset.tokenHash": tokenHash }).select(
    "+passwordReset.tokenHash +passwordReset.expiresAt"
  );

  if (!user || !user.passwordReset || user.passwordReset.expiresAt.getTime() < Date.now()) {
    throw new AppError("VALIDATION_ERROR", "Invalid or expired reset token");
  }

  user.password = input.password;
  user.passwordReset = undefined;
  user.refreshTokens = []; // a compromised-password event should kill existing sessions
  await user.save();
}

export async function verifyEmail(input: VerifyEmailInput): Promise<void> {
  const tokenHash = hashOpaqueToken(input.token);
  const user = await User.findOne({ "emailVerification.tokenHash": tokenHash }).select(
    "+emailVerification.tokenHash +emailVerification.expiresAt"
  );

  if (!user || !user.emailVerification || user.emailVerification.expiresAt.getTime() < Date.now()) {
    throw new AppError("VALIDATION_ERROR", "Invalid or expired verification token");
  }

  user.isEmailVerified = true;
  user.emailVerification = undefined;
  await user.save();
}

export async function resendVerification(input: ResendVerificationInput): Promise<void> {
  const user = await User.findOne({ email: input.email });
  if (!user || user.isEmailVerified) return;

  await sendVerificationEmail(user);
}

export async function getUserById(userId: string): Promise<UserDocument> {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError("UNAUTHORIZED", "User no longer exists");
  }
  return user;
}
