import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { AppError, type FieldErrorDetail } from "../utils/AppError.js";
import { isProduction } from "../config/env.js";
import { logger } from "../lib/logger.js";

function zodToDetails(error: ZodError): FieldErrorDetail[] {
  return error.issues.map((issue) => ({
    field: issue.path.join(".") || "(root)",
    message: issue.message,
  }));
}

/**
 * Single global error middleware — this is the only place that shapes an error
 * response. Routes/services never format their own error JSON; they throw AppError
 * (or let a ZodError / Mongoose error bubble up) and this translates it.
 */
export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof AppError) {
    if (err.statusCode >= 500) logger.error({ err, path: req.originalUrl }, err.message);
    res.status(err.statusCode).json({
      success: false,
      error: { code: err.code, message: err.message, details: err.details },
    });
    return;
  }

  if (err instanceof ZodError) {
    res.status(400).json({
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Request validation failed",
        details: zodToDetails(err),
      },
    });
    return;
  }

  logger.error({ err, path: req.originalUrl }, "Unhandled error");
  res.status(500).json({
    success: false,
    error: {
      code: "INTERNAL_ERROR",
      message: isProduction ? "Something went wrong. Please try again." : String(err),
    },
  });
}
