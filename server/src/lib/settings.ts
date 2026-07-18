import { Settings } from "../models/Settings.model.js";

/**
 * Settings is a singleton document (site chrome, shipping rules, tax rate). Creates the
 * default row on first access so callers never have to special-case "not seeded yet".
 */
export async function getSettings() {
  const existing = await Settings.findOne();
  if (existing) return existing;
  return Settings.create({});
}
