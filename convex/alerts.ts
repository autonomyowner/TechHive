import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { requireUser } from "./lib/auth";

export const list = query({
  args: { onlyUnread: v.optional(v.boolean()) },
  handler: async (ctx, { onlyUnread }) => {
    const userId = await requireUser(ctx);
    const rows = onlyUnread
      ? await ctx.db
          .query("alerts")
          .withIndex("by_user_and_read", (q) =>
            q.eq("userId", userId).eq("read", false),
          )
          .order("desc")
          .take(100)
      : await ctx.db
          .query("alerts")
          .withIndex("by_user", (q) => q.eq("userId", userId))
          .order("desc")
          .take(100);
    return rows;
  },
});

export const markRead = mutation({
  args: { alertId: v.id("alerts") },
  handler: async (ctx, { alertId }) => {
    const userId = await requireUser(ctx);
    const alert = await ctx.db.get(alertId);
    if (!alert || alert.userId !== userId) throw new Error("NOT_FOUND");
    if (alert.read) return;
    await ctx.db.patch(alertId, { read: true });
    const hive = await ctx.db.get(alert.hiveId);
    if (hive) {
      await ctx.db.patch(hive._id, {
        alertsCount: Math.max(0, hive.alertsCount - 1),
      });
    }
  },
});

export const markAllRead = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await requireUser(ctx);
    const unread = await ctx.db
      .query("alerts")
      .withIndex("by_user_and_read", (q) =>
        q.eq("userId", userId).eq("read", false),
      )
      .collect();
    for (const a of unread) await ctx.db.patch(a._id, { read: true });

    const hives = await ctx.db
      .query("hives")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();
    for (const h of hives) {
      if (h.alertsCount !== 0) await ctx.db.patch(h._id, { alertsCount: 0 });
    }
  },
});
