import { User, type UserDocument } from "../../models/User.model.js";
import { Notification } from "../../models/Notification.model.js";
import { AppError } from "../../utils/AppError.js";
import { getUserById } from "../auth/auth.service.js";
import type { AddressInput, ChangePasswordInput, DeleteAccountInput, UpdateAddressInput, UpdateProfileInput } from "./users.validation.js";

export async function updateProfile(userId: string, input: UpdateProfileInput): Promise<UserDocument> {
  const user = await getUserById(userId);

  if (input.firstName !== undefined) user.firstName = input.firstName;
  if (input.lastName !== undefined) user.lastName = input.lastName;
  if (input.phone !== undefined) user.phone = input.phone;
  if (input.preferences?.newsletterOptIn !== undefined) user.preferences.newsletterOptIn = input.preferences.newsletterOptIn;
  if (input.preferences?.theme !== undefined) user.preferences.theme = input.preferences.theme;
  if (input.preferences?.currency !== undefined) user.preferences.currency = input.preferences.currency;

  await user.save();
  return user;
}

export async function changePassword(userId: string, input: ChangePasswordInput): Promise<void> {
  const user = await User.findById(userId).select("+password");
  if (!user) throw new AppError("UNAUTHORIZED", "User no longer exists");

  if (!user.password) {
    throw new AppError("VALIDATION_ERROR", "This account signed in with Google and has no password to change");
  }
  if (!(await user.comparePassword(input.currentPassword))) {
    throw new AppError("UNAUTHORIZED", "Current password is incorrect");
  }

  user.password = input.newPassword;
  user.refreshTokens = []; // password change kills existing sessions, same as a reset
  await user.save();
}

export async function deleteAccount(userId: string, input: DeleteAccountInput): Promise<void> {
  const user = await User.findById(userId).select("+password");
  if (!user) throw new AppError("UNAUTHORIZED", "User no longer exists");

  if (user.password) {
    if (!input.password || !(await user.comparePassword(input.password))) {
      throw new AppError("UNAUTHORIZED", "Incorrect password");
    }
  }

  user.isActive = false;
  user.refreshTokens = [];
  await user.save();
}

export async function listAddresses(userId: string) {
  const user = await getUserById(userId);
  return user.addresses;
}

export async function addAddress(userId: string, input: AddressInput) {
  const user = await getUserById(userId);

  if (input.isDefault || user.addresses.length === 0) {
    user.addresses.forEach((address) => {
      address.isDefault = false;
    });
    input.isDefault = true;
  }

  user.addresses.push(input);
  await user.save();
  return user.addresses[user.addresses.length - 1];
}

export async function updateAddress(userId: string, addressId: string, input: UpdateAddressInput) {
  const user = await getUserById(userId);
  const address = user.addresses.id(addressId);
  if (!address) throw new AppError("NOT_FOUND", "Address not found");

  if (input.isDefault) {
    user.addresses.forEach((a) => {
      a.isDefault = false;
    });
  }
  Object.assign(address, input);

  await user.save();
  return address;
}

export async function deleteAddress(userId: string, addressId: string): Promise<void> {
  const user = await getUserById(userId);
  const address = user.addresses.id(addressId);
  if (!address) throw new AppError("NOT_FOUND", "Address not found");

  const wasDefault = address.isDefault;
  address.deleteOne();

  const [firstRemaining] = user.addresses;
  if (wasDefault && firstRemaining) {
    firstRemaining.isDefault = true;
  }

  await user.save();
}

export interface NotificationList {
  items: unknown[];
  total: number;
}

export async function listNotifications(userId: string, page: number, limit: number): Promise<NotificationList> {
  const filter = { user: userId };
  const [items, total] = await Promise.all([
    Notification.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Notification.countDocuments(filter),
  ]);
  return { items, total };
}

export async function markNotificationRead(userId: string, notificationId: string) {
  const notification = await Notification.findOneAndUpdate(
    { _id: notificationId, user: userId },
    { isRead: true },
    { new: true }
  );
  if (!notification) throw new AppError("NOT_FOUND", "Notification not found");
  return notification;
}

export async function markAllNotificationsRead(userId: string): Promise<void> {
  await Notification.updateMany({ user: userId, isRead: false }, { isRead: true });
}
