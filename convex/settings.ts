import { query, mutation, QueryCtx } from "./_generated/server";
import { v } from "convex/values";
import { Id } from "./_generated/dataModel";
import { requireUser } from "./lib/auth";
import { DEFAULT_THRESHOLDS } from "./lib/simulate";

export const DEFAULT_SETTINGS = {
  tempThresholdHigh: DEFAULT_THRESHOLDS.tempThresholdHigh,
  soundThresholdHigh: DEFAULT_THRESHOLDS.soundThresholdHigh,
  weightDropThreshold: DEFAULT_THRESHOLDS.weightDropThreshold,
  notificationsEnabled: true,
  autoMonitoring: true,
  autoBackup: false,
  powerSaving: false,
  language: "ar" as const,
  seeded: false,
};

export async function getSettingsForUser(ctx: QueryCtx, userId: Id<"users">) {
  return await ctx.db
    .query("userSettings")
    .withIndex("by_user", (q) => q.eq("userId", userId))
    .unique();
}

export const get = query({
  args: {},
  handler: async (ctx) => {
    const userId = await requireUser(ctx);
    const existing = await getSettingsForUser(ctx, userId);
    if (existing) return existing;
    // Return defaults without writing (queries can't write).
    return { userId, ...DEFAULT_SETTINGS };
  },
});

export const update = mutation({
  args: {
    tempThresholdHigh: v.optional(v.number()),
    soundThresholdHigh: v.optional(v.number()),
    weightDropThreshold: v.optional(v.number()),
    notificationsEnabled: v.optional(v.boolean()),
    autoMonitoring: v.optional(v.boolean()),
    autoBackup: v.optional(v.boolean()),
    powerSaving: v.optional(v.boolean()),
    language: v.optional(v.union(v.literal("ar"), v.literal("en"))),
  },
  handler: async (ctx, args) => {
    const userId = await requireUser(ctx);
    const existing = await getSettingsForUser(ctx, userId);
    if (existing) {
      await ctx.db.patch(existing._id, args);
      return;
    }
    await ctx.db.insert("userSettings", {
      userId,
      ...DEFAULT_SETTINGS,
      ...args,
    });
  },
});
