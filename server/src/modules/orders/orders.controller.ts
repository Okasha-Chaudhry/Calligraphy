import { asyncHandler } from "../../utils/asyncHandler.js";
import { AppError } from "../../utils/AppError.js";
import { requireParam } from "../../utils/params.js";
import {
  createOrder,
  getInvoiceUrl,
  getOrderByNumber,
  listAllOrders,
  listMyOrders,
  trackOrder,
  updateOrderFulfillment,
  updateOrderPayment,
} from "./orders.service.js";
import type { ListAdminOrdersQuery, ListMyOrdersQuery } from "./orders.validation.js";

export const createOrderHandler = asyncHandler(async (req, res) => {
  const order = await createOrder(req.body, req.user?.sub);
  res.status(201).json({ success: true, data: { order } });
});

export const getMyOrders = asyncHandler(async (req, res) => {
  if (!req.user) throw new AppError("UNAUTHORIZED", "Authentication required");
  const { page, limit } = req.query as unknown as ListMyOrdersQuery;
  const { items, total } = await listMyOrders(req.user.sub, page, limit);
  res.status(200).json({ success: true, data: { orders: items }, meta: { page, limit, total } });
});

export const getOrder = asyncHandler(async (req, res) => {
  const { email } = req.query as unknown as { email?: string };
  if (!req.user && !email) throw new AppError("UNAUTHORIZED", "Authentication or ?email= is required");

  const order = await getOrderByNumber(requireParam(req, "orderNumber"), { userId: req.user?.sub, email });
  res.status(200).json({ success: true, data: { order } });
});

export const trackOrderHandler = asyncHandler(async (req, res) => {
  const { email } = req.query as unknown as { email: string };
  const order = await trackOrder(requireParam(req, "orderNumber"), email.toLowerCase());
  res.status(200).json({ success: true, data: { order } });
});

export const getInvoice = asyncHandler(async (req, res) => {
  const { email } = req.query as unknown as { email?: string };
  if (!req.user && !email) throw new AppError("UNAUTHORIZED", "Authentication or ?email= is required");

  const invoiceUrl = await getInvoiceUrl(requireParam(req, "orderNumber"), { userId: req.user?.sub, email });
  res.status(200).json({ success: true, data: { invoiceUrl } });
});

export const getAdminOrders = asyncHandler(async (req, res) => {
  const query = req.query as unknown as ListAdminOrdersQuery;
  const { items, total } = await listAllOrders(query);
  res.status(200).json({ success: true, data: { orders: items }, meta: { page: query.page, limit: query.limit, total } });
});

export const updateFulfillmentHandler = asyncHandler(async (req, res) => {
  if (!req.user) throw new AppError("UNAUTHORIZED", "Authentication required");
  const order = await updateOrderFulfillment(requireParam(req, "id"), req.body, req.user.sub);
  res.status(200).json({ success: true, data: { order } });
});

export const updatePaymentHandler = asyncHandler(async (req, res) => {
  if (!req.user) throw new AppError("UNAUTHORIZED", "Authentication required");
  const order = await updateOrderPayment(requireParam(req, "id"), req.body, req.user.sub);
  res.status(200).json({ success: true, data: { order } });
});
