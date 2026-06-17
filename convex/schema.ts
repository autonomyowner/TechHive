import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

// Language-neutral status keys. The Arabic/English labels live in the i18n
// locale files on the client (ممتاز / جيد / تحذير / خطر).
export const hiveStatus = v.union(
  v.literal("excellent"),
  v.literal("good"),
  v.literal("warning"),
  v.literal("danger"),
);

export const readingKind = v.union(
  v.literal("raw"),
  v.literal("hourly"),
  v.literal("daily"),
);

export const alertSeverity = v.union(
  v.literal("low"),
  v.literal("medium"),
  v.literal("high"),
);

export default defineSchema({
  // Convex Auth tables: users, authAccounts, authSessions, authRefreshTokens, ...
  ...authTables,

  apiaries: defineTable({
    userId: v.id("users"),
    name: v.string(),
    lat: v.number(),
    lng: v.number(),
  }).index("by_user", ["userId"]),

  hives: defineTable({
    userId: v.id("users"),
    apiaryId: v.id("apiaries"),
    name: v.string(),
    location: v.string(), // denormalized apiary name for current UI
    lat: v.number(),
    lng: v.number(),
    status: hiveStatus,
    // Latest snapshot — denormalized so list views need no join to readings.
    temperature: v.number(),
    humidity: v.number(),
    weight: v.number(),
    sound: v.number(),
    battery: v.number(),
    ventilation: v.boolean(),
    cover: v.boolean(),
    health: v.number(), // 0-100
    production: v.number(),
    alertsCount: v.number(), // unread alerts
    lastUpdate: v.number(), // epoch ms
  })
    .index("by_user", ["userId"])
    .index("by_apiary", ["apiaryId"]),

  sensorReadings: defineTable({
    hiveId: v.id("hives"),
    userId: v.id("users"), // denormalized for tenant-scoped queries
    t: v.number(), // epoch ms
    kind: readingKind,
    temperature: v.number(),
    humidity: v.number(),
    weight: v.number(),
    sound: v.number(),
    battery: v.number(),
    activity: v.number(), // 0-100 derived metric (drives activity chart)
  })
    .index("by_hive_and_time", ["hiveId", "kind", "t"])
    .index("by_user", ["userId"]),

  alerts: defineTable({
    userId: v.id("users"),
    hiveId: v.id("hives"),
    hiveName: v.string(), // denormalized for the alerts list
    severity: alertSeverity,
    rule: v.string(), // "high_temp" | "abnormal_sound" | "weight_drop" | "low_battery"
    // i18n keys + params so alerts render in the user's chosen language.
    titleKey: v.string(),
    descKey: v.string(),
    params: v.optional(v.any()),
    detection: v.number(), // 0-100 confidence-style number for UI
    read: v.boolean(),
    createdAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_hive", ["hiveId"])
    .index("by_user_and_read", ["userId", "read"]),

  userSettings: defineTable({
    userId: v.id("users"),
    tempThresholdHigh: v.number(),
    soundThresholdHigh: v.number(),
    weightDropThreshold: v.number(),
    notificationsEnabled: v.boolean(),
    autoMonitoring: v.boolean(),
    autoBackup: v.boolean(),
    powerSaving: v.boolean(),
    language: v.union(v.literal("ar"), v.literal("en")),
    seeded: v.boolean(),
  }).index("by_user", ["userId"]),
});
