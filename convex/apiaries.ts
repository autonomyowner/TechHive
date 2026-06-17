import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { requireUser } from "./lib/auth";

export const list = query({
  args: {},
  handler: async (ctx) => {
    const userId = await requireUser(ctx);
    return await ctx.db
      .query("apiaries")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();
  },
});

export const create = mutation({
  args: { name: v.string(), lat: v.number(), lng: v.number() },
  handler: async (ctx, args) => {
    const userId = await requireUser(ctx);
    return await ctx.db.insert("apiaries", { userId, ...args });
  },
});

export const update = mutation({
  args: {
    apiaryId: v.id("apiaries"),
    name: v.optional(v.string()),
    lat: v.optional(v.number()),
    lng: v.optional(v.number()),
  },
  handler: async (ctx, { apiaryId, ...patch }) => {
    const userId = await requireUser(ctx);
    const apiary = await ctx.db.get(apiaryId);
    if (!apiary || apiary.userId !== userId) throw new Error("NOT_FOUND");
    await ctx.db.patch(apiaryId, patch);
  },
});

export const remove = mutation({
  args: { apiaryId: v.id("apiaries") },
  handler: async (ctx, { apiaryId }) => {
    const userId = await requireUser(ctx);
    const apiary = await ctx.db.get(apiaryId);
    if (!apiary || apiary.userId !== userId) throw new Error("NOT_FOUND");

    // Cascade: delete child hives and their readings/alerts.
    const hives = await ctx.db
      .query("hives")
      .withIndex("by_apiary", (q) => q.eq("apiaryId", apiaryId))
      .collect();
    for (const hive of hives) {
      const readings = await ctx.db
        .query("sensorReadings")
        .withIndex("by_hive_and_time", (q) => q.eq("hiveId", hive._id))
        .collect();
      for (const r of readings) await ctx.db.delete(r._id);
      const alerts = await ctx.db
        .query("alerts")
        .withIndex("by_hive", (q) => q.eq("hiveId", hive._id))
        .collect();
      for (const a of alerts) await ctx.db.delete(a._id);
      await ctx.db.delete(hive._id);
    }
    await ctx.db.delete(apiaryId);
  },
});
