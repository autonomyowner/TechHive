import { query, mutation, QueryCtx } from "./_generated/server";
import { v } from "convex/values";
import { Id } from "./_generated/dataModel";
import { requireUser } from "./lib/auth";
import { hiveStatus } from "./schema";

/** Fetch a hive and assert the caller owns it. */
async function getOwnedHive(
  ctx: QueryCtx,
  userId: Id<"users">,
  hiveId: Id<"hives">,
) {
  const hive = await ctx.db.get(hiveId);
  if (!hive || hive.userId !== userId) throw new Error("NOT_FOUND");
  return hive;
}

export const list = query({
  args: {},
  handler: async (ctx) => {
    const userId = await requireUser(ctx);
    return await ctx.db
      .query("hives")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();
  },
});

export const get = query({
  args: { hiveId: v.id("hives") },
  handler: async (ctx, { hiveId }) => {
    const userId = await requireUser(ctx);
    const hive = await ctx.db.get(hiveId);
    // Return null (not throw) for missing/foreign hives so the UI can show a
    // graceful "not found" state without leaking existence.
    if (!hive || hive.userId !== userId) return null;
    return hive;
  },
});

/** Server-side replacement for the old getHiveStats() helper. */
export const stats = query({
  args: {},
  handler: async (ctx) => {
    const userId = await requireUser(ctx);
    const hives = await ctx.db
      .query("hives")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    const total = hives.length;
    const healthy = hives.filter(
      (h) => h.status === "excellent" || h.status === "good",
    ).length;
    const warnings = hives.filter((h) => h.status === "warning").length;
    const critical = hives.filter((h) => h.status === "danger").length;
    const sum = (sel: (h: (typeof hives)[number]) => number) =>
      hives.reduce((acc, h) => acc + sel(h), 0);

    return {
      total,
      healthy,
      warnings,
      critical,
      avgTemp: total ? +(sum((h) => h.temperature) / total).toFixed(1) : 0,
      avgHumidity: total ? +(sum((h) => h.humidity) / total).toFixed(1) : 0,
      totalWeight: +sum((h) => h.weight).toFixed(1),
      totalProduction: +sum((h) => h.production).toFixed(1),
      totalAlerts: sum((h) => h.alertsCount),
      ventilationActive: hives.filter((h) => h.ventilation).length,
      coverActive: hives.filter((h) => h.cover).length,
    };
  },
});

export const create = mutation({
  args: {
    apiaryId: v.id("apiaries"),
    name: v.string(),
    location: v.string(),
    lat: v.number(),
    lng: v.number(),
  },
  handler: async (ctx, args) => {
    const userId = await requireUser(ctx);
    const apiary = await ctx.db.get(args.apiaryId);
    if (!apiary || apiary.userId !== userId) throw new Error("NOT_FOUND");
    return await ctx.db.insert("hives", {
      userId,
      ...args,
      status: "good",
      temperature: 35,
      humidity: 60,
      weight: 45,
      sound: 72,
      battery: 100,
      ventilation: true,
      cover: true,
      health: 90,
      production: 0,
      alertsCount: 0,
      lastUpdate: Date.now(),
    });
  },
});

export const update = mutation({
  args: {
    hiveId: v.id("hives"),
    name: v.optional(v.string()),
    location: v.optional(v.string()),
    status: v.optional(hiveStatus),
  },
  handler: async (ctx, { hiveId, ...patch }) => {
    const userId = await requireUser(ctx);
    await getOwnedHive(ctx, userId, hiveId);
    await ctx.db.patch(hiveId, patch);
  },
});

/** Toggle a smart actuator (ventilation / cover). Wires the old dead toggles. */
export const setActuator = mutation({
  args: {
    hiveId: v.id("hives"),
    field: v.union(v.literal("ventilation"), v.literal("cover")),
    value: v.boolean(),
  },
  handler: async (ctx, { hiveId, field, value }) => {
    const userId = await requireUser(ctx);
    await getOwnedHive(ctx, userId, hiveId);
    await ctx.db.patch(hiveId, { [field]: value });
  },
});

export const remove = mutation({
  args: { hiveId: v.id("hives") },
  handler: async (ctx, { hiveId }) => {
    const userId = await requireUser(ctx);
    await getOwnedHive(ctx, userId, hiveId);
    const readings = await ctx.db
      .query("sensorReadings")
      .withIndex("by_hive_and_time", (q) => q.eq("hiveId", hiveId))
      .collect();
    for (const r of readings) await ctx.db.delete(r._id);
    const alerts = await ctx.db
      .query("alerts")
      .withIndex("by_hive", (q) => q.eq("hiveId", hiveId))
      .collect();
    for (const a of alerts) await ctx.db.delete(a._id);
    await ctx.db.delete(hiveId);
  },
});
