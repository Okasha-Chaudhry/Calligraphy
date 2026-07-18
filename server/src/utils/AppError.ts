export type ErrorCode =
  | "VALIDATION_ERROR"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "RATE_LIMITED"
  | "INTERNAL_ERROR";

const STATUS_BY_CODE: Record<ErrorCode, number> = {
  VALIDATION_ERROR: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  RATE_LIMITED: 429,
  INTERNAL_ERROR: 500,
};

export interface FieldErrorDetail {
  field: string;
  message: string;
}

/**
 * Every deliberately-thrown error in the app should be an AppError so the global
 * error middleware can produce the standard envelope from docs/API_ARCHITECTURE.md
 * without route-specific formatting logic.
 */
export class AppError extends Error {
  readonly code: ErrorCode;
  readonly statusCode: number;
  readonly details?: FieldErrorDetail[];
  readonly isOperational = true;

  constructor(code: ErrorCode, message: string, details?: FieldErrorDetail[]) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.statusCode = STATUS_BY_CODE[code];
    this.details = details;
    Error.captureStackTrace(this, this.constructor);
  }
}
