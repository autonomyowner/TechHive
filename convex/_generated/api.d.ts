/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as alerts from "../alerts.js";
import type * as apiaries from "../apiaries.js";
import type * as auth from "../auth.js";
import type * as crons from "../crons.js";
import type * as hives from "../hives.js";
import type * as http from "../http.js";
import type * as lib_auth from "../lib/auth.js";
import type * as lib_simulate from "../lib/simulate.js";
import type * as readings from "../readings.js";
import type * as seed from "../seed.js";
import type * as settings from "../settings.js";
import type * as simulation from "../simulation.js";
import type * as users from "../users.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  alerts: typeof alerts;
  apiaries: typeof apiaries;
  auth: typeof auth;
  crons: typeof crons;
  hives: typeof hives;
  http: typeof http;
  "lib/auth": typeof lib_auth;
  "lib/simulate": typeof lib_simulate;
  readings: typeof readings;
  seed: typeof seed;
  settings: typeof settings;
  simulation: typeof simulation;
  users: typeof users;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
