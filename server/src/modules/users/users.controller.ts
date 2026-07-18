import { asyncHandler } from "../../utils/asyncHandler.js";
import { AppError } from "../../utils/AppError.js";
import { getUserById, serializeUser } from "../auth/auth.service.js";
import {
  addAddress,
  changePassword,
  deleteAccount,
  deleteAddress,
  listAddresses,
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  updateAddress,
  updateProfile,
} from "./users.service.js";

function requireUserId(req: { user?: { sub: string } }): string {
  if (!req.user) throw new AppError("UNAUTHORIZED", "Authentication required");
  return req.user.sub;
}

// `validate({ params: ... })` guarantees `:id` is present and well-formed by the time a
// handler runs, but Express's ParamsDictionary type doesn't know that.
function requireParam(req: { params: Record<string, string | undefined> }, name: string): string {
  const value = req.params[name];
  if (!value) throw new AppError("VALIDATION_ERROR", `Missing required param: ${name}`);
  return value;
}

export const getMe = asyncHandler(async (req, res) => {
  const user = await getUserById(requireUserId(req));
  res.status(200).json({ success: true, data: { user: serializeUser(user) } });
});

export const updateMe = asyncHandler(async (req, res) => {
  const user = await updateProfile(requireUserId(req), req.body);
  res.status(200).json({ success: true, data: { user: serializeUser(user) } });
});

export const changeMyPassword = asyncHandler(async (req, res) => {
  await changePassword(requireUserId(req), req.body);
  res.status(200).json({ success: true, data: { message: "Password updated. Please log in again." } });
});

export const deleteMe = asyncHandler(async (req, res) => {
  await deleteAccount(requireUserId(req), req.body);
  res.status(200).json({ success: true, data: { message: "Account deactivated." } });
});

export const getMyAddresses = asyncHandler(async (req, res) => {
  const addresses = await listAddresses(requireUserId(req));
  res.status(200).json({ success: true, data: { addresses } });
});

export const createMyAddress = asyncHandler(async (req, res) => {
  const address = await addAddress(requireUserId(req), req.body);
  res.status(201).json({ success: true, data: { address } });
});

export const updateMyAddress = asyncHandler(async (req, res) => {
  const address = await updateAddress(requireUserId(req), requireParam(req, "id"), req.body);
  res.status(200).json({ success: true, data: { address } });
});

export const deleteMyAddress = asyncHandler(async (req, res) => {
  await deleteAddress(requireUserId(req), requireParam(req, "id"));
  res.status(200).json({ success: true, data: null });
});

export const getMyNotifications = asyncHandler(async (req, res) => {
  const { page, limit } = req.query as unknown as { page: number; limit: number };
  const { items, total } = await listNotifications(requireUserId(req), page, limit);
  res.status(200).json({ success: true, data: { notifications: items }, meta: { page, limit, total } });
});

export const markMyNotificationRead = asyncHandler(async (req, res) => {
  const notification = await markNotificationRead(requireUserId(req), requireParam(req, "id"));
  res.status(200).json({ success: true, data: { notification } });
});

export const markAllMyNotificationsRead = asyncHandler(async (req, res) => {
  await markAllNotificationsRead(requireUserId(req));
  res.status(200).json({ success: true, data: null });
});
