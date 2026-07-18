import { asyncHandler } from "../../utils/asyncHandler.js";
import { requireParam } from "../../utils/params.js";
import {
  createCoupon,
  deleteCoupon,
  listCoupons,
  updateCoupon,
  validateCouponForCart,
} from "./coupons.service.js";
import type { ListCouponsQuery } from "./coupons.validation.js";

export const validateCouponHandler = asyncHandler(async (req, res) => {
  const result = await validateCouponForCart(req.body.code, req.body.items);
  res.status(200).json({ success: true, data: result });
});

export const getCoupons = asyncHandler(async (req, res) => {
  const query = req.query as unknown as ListCouponsQuery;
  const { items, total } = await listCoupons(query);
  res.status(200).json({ success: true, data: { coupons: items }, meta: { page: query.page, limit: query.limit, total } });
});

export const createCouponHandler = asyncHandler(async (req, res) => {
  const coupon = await createCoupon(req.body);
  res.status(201).json({ success: true, data: { coupon } });
});

export const updateCouponHandler = asyncHandler(async (req, res) => {
  const coupon = await updateCoupon(requireParam(req, "id"), req.body);
  res.status(200).json({ success: true, data: { coupon } });
});

export const deleteCouponHandler = asyncHandler(async (req, res) => {
  await deleteCoupon(requireParam(req, "id"));
  res.status(200).json({ success: true, data: null });
});
