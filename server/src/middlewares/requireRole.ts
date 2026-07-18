import type { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/AppError.js";
import type { UserRole } from "../models/User.model.js";

export function requireRole(...allowedRoles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError("UNAUTHORIZED", "Authentication required"));
      return;
    }
    if (!allowedRoles.includes(req.user.role)) {
      next(new AppError("FORBIDDEN", "You do not have permission to perform this action"));
      return;
    }
    next();
  };
}
