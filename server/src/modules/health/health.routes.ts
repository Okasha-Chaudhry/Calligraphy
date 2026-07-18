import { Router } from "express";
import mongoose from "mongoose";
import { asyncHandler } from "../../utils/asyncHandler.js";

export const healthRouter = Router();

healthRouter.get(
  "/",
  asyncHandler(async (_req, res) => {
    const dbStates: Record<number, string> = {
      0: "disconnected",
      1: "connected",
      2: "connecting",
      3: "disconnecting",
    };
    res.status(200).json({
      success: true,
      data: {
        status: "ok",
        uptimeSeconds: Math.round(process.uptime()),
        database: dbStates[mongoose.connection.readyState] ?? "unknown",
        timestamp: new Date().toISOString(),
      },
    });
  })
);
