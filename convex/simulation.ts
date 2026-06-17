import { internalMutation, MutationCtx } from "./_generated/server";
import { Id } from "./_generated/dataModel";
import {
  nextReading,
  computeHealthStatus,
  evaluateRules,
  Metrics,
  Thresholds,
  DEFAULT_THRESHOLDS,
} from "./lib/simulate";

const RAW_RETENTION_MS = 25 * 60 * 60 * 1000; // keep raw 25h
const HOURLY_RETENTION_MS = 30 * 24 * 60 * 60 * 1000; // keep hourly 30d

/**
 * Cron tick: generate a fresh reading for every hive, recompute health/status,
 * raise rule-based alerts, and patch the hive snapshot. Runs every 2 min.
 */
export const tick = internalMutation({
  args: {},
  handler: async (ctx) => {
    const hives = await ctx.db.query("hives").collect();
    const now = Date.now();
    const hour = new Date(now).getUTCHours();

    // Cache per-user thresholds to avoid one settings read per hive.
    const thByUser = new Map<string, Thresholds>();
    async function thresholdsFor(userId: Id<"users">): Promise<Thresholds> {
      const key = userId as unknown as string;
      const cached = thByUser.get(key);
      if (cached) return cached;
      const s = await ctx.db
        .query("userSettings")
        .withIndex("by_user", (q) => q.eq("userId", userId))
        .unique();
      const th: Thresholds = s
        ? {
            tempThresholdHigh: s.tempThresholdHigh,
            soundThresholdHigh: s.soundThresholdHigh,
            weightDropThreshold: s.weightDropThreshold,
          }
        : DEFAULT_THRESHOLDS;
      thByUser.set(key, th);
      return th;
    }

    for (const hive of hives) {
      const th = await thresholdsFor(hive.userId);
      const prev: Metrics = {
        temperature: hive.temperature,
        humidity: hive.humidity,
        weight: hive.weight,
        sound: hive.sound,
        battery: hive.battery,
        activity: 70,
      };
      const m = nextReading(prev, hour);

      await ctx.db.insert("sensorReadings", {
        hiveId: hive._id,
        userId: hive.userId,
        t: now,
        kind: "raw",
        ...m,
      });

      const { health, status } = computeHealthStatus(m, th);

      // Raise alerts, but avoid spamming: skip a rule that already has an
      // unread alert on this hive.
      const existingUnread = await ctx.db
        .query("alerts")
        .withIndex("by_hive", (q) => q.eq("hiveId", hive._id))
        .filter((q) => q.eq(q.field("read"), false))
        .collect();
      const openRules = new Set(existingUnread.map((a) => a.rule));

      const specs = evaluateRules(m, hive.weight, th).filter(
        (s) => !openRules.has(s.rule),
      );
      for (const s of specs) {
        await ctx.db.insert("alerts", {
          userId: hive.userId,
          hiveId: hive._id,
          hiveName: hive.name,
          severity: s.severity,
          rule: s.rule,
          titleKey: s.titleKey,
          descKey: s.descKey,
          params: s.params,
          detection: s.detection,
          read: false,
          createdAt: now,
        });
      }

      await ctx.db.patch(hive._id, {
        temperature: m.temperature,
        humidity: m.humidity,
        weight: m.weight,
        sound: m.sound,
        battery: m.battery,
        health,
        status,
        production: +(m.weight - 35).toFixed(1),
        alertsCount: hive.alertsCount + specs.length,
        lastUpdate: now,
      });
    }
  },
});

/**
 * Hourly cron: roll raw readings into hourly/daily aggregates and prune old
 * rows so sensorReadings stays bounded.
 */
export const rollupAndPrune = internalMutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();
    const hives = await ctx.db.query("hives").collect();
    const hourStart = now - (now % (60 * 60 * 1000));
    const dayStart = now - (now % (24 * 60 * 60 * 1000));

    for (const hive of hives) {
      // Aggregate the last hour of raw readings into one hourly point.
      const rawLastHour = await ctx.db
        .query("sensorReadings")
        .withIndex("by_hive_and_time", (q) =>
          q
            .eq("hiveId", hive._id)
            .eq("kind", "raw")
            .gte("t", hourStart - 60 * 60 * 1000),
        )
        .collect();

      if (rawLastHour.length > 0) {
        const avg = aggregate(rawLastHour);
        await upsertAggregate(ctx, hive._id, hive.userId, "hourly", hourStart, avg);
        await upsertAggregate(ctx, hive._id, hive.userId, "daily", dayStart, avg);
      }

      // Prune.
      await prune(ctx, hive._id, "raw", now - RAW_RETENTION_MS);
      await prune(ctx, hive._id, "hourly", now - HOURLY_RETENTION_MS);
    }
  },
});

type ReadingRow = {
  temperature: number;
  humidity: number;
  weight: number;
  sound: number;
  battery: number;
  activity: number;
};

function aggregate(rows: ReadingRow[]) {
  const n = rows.length;
  const s = rows.reduce(
    (a, r) => ({
      temperature: a.temperature + r.temperature,
      humidity: a.humidity + r.humidity,
      weight: a.weight + r.weight,
      sound: a.sound + r.sound,
      battery: a.battery + r.battery,
      activity: a.activity + r.activity,
    }),
    { temperature: 0, humidity: 0, weight: 0, sound: 0, battery: 0, activity: 0 },
  );
  return {
    temperature: +(s.temperature / n).toFixed(1),
    humidity: +(s.humidity / n).toFixed(0),
    weight: +(s.weight / n).toFixed(1),
    sound: +(s.sound / n).toFixed(0),
    battery: +(s.battery / n).toFixed(0),
    activity: +(s.activity / n).toFixed(0),
  };
}

async function upsertAggregate(
  ctx: MutationCtx,
  hiveId: Id<"hives">,
  userId: Id<"users">,
  kind: "hourly" | "daily",
  t: number,
  m: ReadingRow,
) {
  const existing = await ctx.db
    .query("sensorReadings")
    .withIndex("by_hive_and_time", (q) =>
      q.eq("hiveId", hiveId).eq("kind", kind).eq("t", t),
    )
    .unique();
  if (existing) {
    await ctx.db.patch(existing._id, m);
  } else {
    await ctx.db.insert("sensorReadings", { hiveId, userId, t, kind, ...m });
  }
}

async function prune(
  ctx: MutationCtx,
  hiveId: Id<"hives">,
  kind: "raw" | "hourly",
  cutoff: number,
) {
  const old = await ctx.db
    .query("sensorReadings")
    .withIndex("by_hive_and_time", (q) =>
      q.eq("hiveId", hiveId).eq("kind", kind).lt("t", cutoff),
    )
    .collect();
  for (const row of old) await ctx.db.delete(row._id);
}
