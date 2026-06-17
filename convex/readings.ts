import { query } from "./_generated/server";
import { v } from "convex/values";
import { requireUser } from "./lib/auth";
import { readingKind } from "./schema";

/**
 * Recent readings for a hive, ordered oldest→newest for charting.
 * `kind` "raw" + sinceMs powers the minute-by-minute (last hour) charts;
 * "daily" powers the daily-trend chart.
 */
export const recent = query({
  args: {
    hiveId: v.id("hives"),
    kind: readingKind,
    sinceMs: v.optional(v.number()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, { hiveId, kind, sinceMs, limit }) => {
    const userId = await requireUser(ctx);
    const hive = await ctx.db.get(hiveId);
    if (!hive || hive.userId !== userId) throw new Error("NOT_FOUND");

    const rows = await ctx.db
      .query("sensorReadings")
      .withIndex("by_hive_and_time", (q) => {
        const base = q.eq("hiveId", hiveId).eq("kind", kind);
        return sinceMs !== undefined ? base.gte("t", sinceMs) : base;
      })
      .order("desc")
      .take(limit ?? 120);

    return rows.reverse(); // oldest → newest
  },
});

/**
 * Aggregated series across ALL of the user's hives, grouped by timestamp.
 * Powers the Overview temperature/humidity trend. Cheap: a few dozen rows.
 */
export const userSeries = query({
  args: { kind: readingKind, sinceMs: v.optional(v.number()) },
  handler: async (ctx, { kind, sinceMs }) => {
    const userId = await requireUser(ctx);
    const rows = await ctx.db
      .query("sensorReadings")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    const buckets = new Map<
      number,
      { t: number; temp: number; humidity: number; activity: number; n: number }
    >();
    for (const r of rows) {
      if (r.kind !== kind) continue;
      if (sinceMs !== undefined && r.t < sinceMs) continue;
      const b = buckets.get(r.t) ?? {
        t: r.t,
        temp: 0,
        humidity: 0,
        activity: 0,
        n: 0,
      };
      b.temp += r.temperature;
      b.humidity += r.humidity;
      b.activity += r.activity;
      b.n += 1;
      buckets.set(r.t, b);
    }

    return [...buckets.values()]
      .sort((a, b) => a.t - b.t)
      .map((b) => ({
        t: b.t,
        temp: +(b.temp / b.n).toFixed(1),
        humidity: +(b.humidity / b.n).toFixed(0),
        activity: +(b.activity / b.n).toFixed(0),
      }));
  },
});
