import type { NextFunction, Request, Response } from "express";
import { verifyAccessToken } from "../lib/tokens.js";

/**
 * Like requireAuth, but a missing/invalid/expired token is not an error — used on
 * routes that support both logged-in and guest flows (e.g. order creation/tracking).
 */
export function optionalAuth(req: Request, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    next();
    return;
  }

  try {
    req.user = verifyAccessToken(header.slice("Bearer ".length));
  } catch {
    // Invalid/expired token on an optional-auth route — proceed as a guest.
  }
  next();
}
