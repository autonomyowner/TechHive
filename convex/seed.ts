import { mutation } from "./_generated/server";
import { Id } from "./_generated/dataModel";
import { requireUser } from "./lib/auth";
import { getSettingsForUser, DEFAULT_SETTINGS } from "./settings";
import {
  nextReading,
  computeHealthStatus,
  Metrics,
  DEFAULT_THRESHOLDS,
} from "./lib/simulate";

// Demo apiaries + hives mirroring the original prototype data (Riyadh area).
const SEED_APIARIES = [
  { name: "المزرعة الشمالية", lat: 24.7145, lng: 46.6762 },
  { name: "المزرعة الجنوبية", lat: 24.7105, lng: 46.675 },
];

const SEED_HIVES = [
  { name: "خلية النحل 1", apiary: 0, lat: 24.7136, lng: 46.6753 },
  { name: "خلية النحل 2", apiary: 0, lat: 24.715, lng: 46.677 },
  { name: "خلية النحل 3", apiary: 1, lat: 24.712, lng: 46.674 },
  { name: "خلية النحل 4", apiary: 0, lat: 24.71, lng: 46.68 },
  { name: "خلية النحل 5", apiary: 1, lat: 24.718, lng: 46.672 },
  { name: "خلية النحل 6", apiary: 1, lat: 24.709, lng: 46.676 },
];

function baseMetrics(): Metrics {
  return {
    temperature: 34 + Math.random() * 2,
    humidity: 58 + Math.random() * 6,
    weight: 44 + Math.random() * 3,
    sound: 70 + Math.random() * 6,
    battery: 80 + Math.random() * 20,
    activity: 70,
  };
}

/**
 * Idempotently seed demo data for the current user so the dashboard is
 * populated immediately on first sign-in. Safe to call repeatedly.
 */
export const ensureSeeded = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await requireUser(ctx);

    const settings = await getSettingsForUser(ctx, userId);
    if (settings?.seeded) return { seeded: false };

    const now = Date.now();
    const th = DEFAULT_THRESHOLDS;

    const apiaryIds: Id<"apiaries">[] = [];
    for (const a of SEED_APIARIES) {
      apiaryIds.push(await ctx.db.insert("apiaries", { userId, ...a }));
    }

    for (const h of SEED_HIVES) {
      let m = baseMetrics();
      const apiaryName = SEED_APIARIES[h.apiary].name;

      // Backfill ~1h of raw readings (every 2 min) so charts aren't empty.
      const POINTS = 30;
      const stepMs = 2 * 60 * 1000;

      // Insert the hive first with a placeholder snapshot.
      const { health, status } = computeHealthStatus(m, th);
      const hiveId = await ctx.db.insert("hives", {
        userId,
        apiaryId: apiaryIds[h.apiary],
        name: h.name,
        location: apiaryName,
        lat: h.lat,
        lng: h.lng,
        status,
        temperature: m.temperature,
        humidity: m.humidity,
        weight: m.weight,
        sound: m.sound,
        battery: m.battery,
        ventilation: true,
        cover: true,
        health,
        production: +(m.weight - 35).toFixed(1),
        alertsCount: 0,
        lastUpdate: now,
      });

      for (let i = POINTS; i >= 0; i--) {
        const t = now - i * stepMs;
        const hour = new Date(t).getUTCHours();
        m = nextReading(m, hour);
        await ctx.db.insert("sensorReadings", {
          hiveId,
          userId,
          t,
          kind: "raw",
          ...m,
        });
      }

      // A week of daily rollups for the daily-trend chart.
      const dayMs = 24 * 60 * 60 * 1000;
      let dm = baseMetrics();
      for (let d = 6; d >= 0; d--) {
        dm = nextReading(dm, 13);
        await ctx.db.insert("sensorReadings", {
          hiveId,
          userId,
          t: now - d * dayMs,
          kind: "daily",
          ...dm,
        });
      }

      // Final snapshot reflects the latest raw reading.
      const final = computeHealthStatus(m, th);
      await ctx.db.patch(hiveId, {
        temperature: m.temperature,
        humidity: m.humidity,
        weight: m.weight,
        sound: m.sound,
        battery: m.battery,
        health: final.health,
        status: final.status,
        production: +(m.weight - 35).toFixed(1),
        lastUpdate: now,
      });
    }

    // Mark seeded.
    if (settings) {
      await ctx.db.patch(settings._id, { seeded: true });
    } else {
      await ctx.db.insert("userSettings", {
        userId,
        ...DEFAULT_SETTINGS,
        seeded: true,
      });
    }

    return { seeded: true };
  },
});
