import { Router } from "express";
import { requireAuth } from "../../middlewares/requireAuth.js";
import { validate } from "../../middlewares/validate.js";
import {
  changeMyPassword,
  createMyAddress,
  deleteMe,
  deleteMyAddress,
  getMe,
  getMyAddresses,
  getMyNotifications,
  markAllMyNotificationsRead,
  markMyNotificationRead,
  updateMe,
  updateMyAddress,
} from "./users.controller.js";
import {
  addressParamsSchema,
  addressSchema,
  changePasswordSchema,
  deleteAccountSchema,
  listNotificationsQuerySchema,
  notificationParamsSchema,
  updateAddressSchema,
  updateProfileSchema,
} from "./users.validation.js";

export const usersRouter = Router();

usersRouter.use(requireAuth);

usersRouter.get("/me", getMe);
usersRouter.patch("/me", validate({ body: updateProfileSchema }), updateMe);
usersRouter.patch("/me/password", validate({ body: changePasswordSchema }), changeMyPassword);
usersRouter.delete("/me", validate({ body: deleteAccountSchema }), deleteMe);

usersRouter.get("/me/addresses", getMyAddresses);
usersRouter.post("/me/addresses", validate({ body: addressSchema }), createMyAddress);
usersRouter.patch("/me/addresses/:id", validate({ params: addressParamsSchema, body: updateAddressSchema }), updateMyAddress);
usersRouter.delete("/me/addresses/:id", validate({ params: addressParamsSchema }), deleteMyAddress);

usersRouter.get("/me/notifications", validate({ query: listNotificationsQuerySchema }), getMyNotifications);
usersRouter.patch(
  "/me/notifications/:id/read",
  validate({ params: notificationParamsSchema }),
  markMyNotificationRead
);
usersRouter.patch("/me/notifications/read-all", markAllMyNotificationsRead);
