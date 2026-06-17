import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

// Generate fresh simulated readings for every hive so the app feels live.
crons.interval(
  "simulate readings",
  { minutes: 2 },
  internal.simulation.tick,
);

// Roll raw readings into hourly/daily aggregates and prune old rows.
crons.interval(
  "rollup and prune",
  { hours: 1 },
  internal.simulation.rollupAndPrune,
);

export default crons;
