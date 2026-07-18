import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { validate } from "../../middlewares/validate.js";
import { requireAuth } from "../../middlewares/requireAuth.js";
import {
  forgotPasswordHandler,
  google,
  login,
  logout,
  logoutAll,
  me,
  refresh,
  register,
  resendVerificationHandler,
  resetPasswordHandler,
  verifyEmailHandler,
} from "./auth.controller.js";
import {
  forgotPasswordSchema,
  googleLoginSchema,
  loginSchema,
  registerSchema,
  resendVerificationSchema,
  resetPasswordSchema,
  verifyEmailSchema,
} from "./auth.validation.js";

export const authRouter = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
});

const forgotPasswordLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
});

authRouter.post("/register", authLimiter, validate({ body: registerSchema }), register);
authRouter.post("/login", authLimiter, validate({ body: loginSchema }), login);
authRouter.post("/google", authLimiter, validate({ body: googleLoginSchema }), google);
authRouter.post("/refresh", refresh);
authRouter.post("/logout", logout);
authRouter.post("/logout-all", requireAuth, logoutAll);
authRouter.post("/verify-email", validate({ body: verifyEmailSchema }), verifyEmailHandler);
authRouter.post("/resend-verification", validate({ body: resendVerificationSchema }), resendVerificationHandler);
authRouter.post(
  "/forgot-password",
  forgotPasswordLimiter,
  validate({ body: forgotPasswordSchema }),
  forgotPasswordHandler
);
authRouter.post("/reset-password", validate({ body: resetPasswordSchema }), resetPasswordHandler);
authRouter.get("/me", requireAuth, me);
