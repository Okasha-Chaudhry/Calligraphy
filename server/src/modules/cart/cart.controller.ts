import { asyncHandler } from "../../utils/asyncHandler.js";
import { priceCartItems } from "./cart.service.js";

export const validateCart = asyncHandler(async (req, res) => {
  const { items, subtotal, isValid } = await priceCartItems(req.body.items);
  res.status(200).json({ success: true, data: { items, subtotal, isValid } });
});
