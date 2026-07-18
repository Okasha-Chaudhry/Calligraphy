import { AppError } from "./AppError.js";

/**
 * `validate({ params: ... })` guarantees a route param is present and well-formed by
 * the time a handler runs, but Express's ParamsDictionary type doesn't know that
 * (worse, `noUncheckedIndexedAccess` widens `req.params.x` to `string | undefined`).
 */
export function requireParam(req: { params: Record<string, string | undefined> }, name: string): string {
  const value = req.params[name];
  if (!value) throw new AppError("VALIDATION_ERROR", `Missing required param: ${name}`);
  return value;
}
