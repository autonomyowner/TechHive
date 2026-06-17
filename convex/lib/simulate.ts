// Pure simulation helpers — no Convex imports, easy to reason about/test.

export type StatusKey = "excellent" | "good" | "warning" | "danger";

export interface Thresholds {
  tempThresholdHigh: number; // °C
  soundThresholdHigh: number; // dB
  weightDropThreshold: number; // kg drop between readings that's suspicious
}

export const DEFAULT_THRESHOLDS: Thresholds = {
  tempThresholdHigh: 38,
  soundThresholdHigh: 85,
  weightDropThreshold: 1.5,
};

export interface Metrics {
  temperature: number;
  humidity: number;
  weight: number;
  sound: number;
  battery: number;
  activity: number;
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function jitter(range: number) {
  return (Math.random() - 0.5) * 2 * range;
}

/**
 * Random-walk each metric from the hive's previous snapshot into a new,
 * realistic reading. `hourOfDay` (0-23) shapes the activity curve.
 */
export function nextReading(prev: Metrics, hourOfDay: number): Metrics {
  const temperature = clamp(prev.temperature + jitter(1.2), 28, 43);
  const humidity = clamp(prev.humidity + jitter(2.5), 40, 80);
  // Weight slowly drifts up (honey accumulation) with occasional small dips.
  const weight = clamp(prev.weight + jitter(0.4) + 0.02, 30, 70);
  const sound = clamp(prev.sound + jitter(4), 50, 95);
  // Battery slowly drains; tiny chance of a "solar recharge".
  const battery = clamp(
    Math.random() < 0.05 ? prev.battery + 8 : prev.battery - 0.4,
    0,
    100,
  );
  // Bees are most active mid-day: a sine peak around 13:00.
  const dayFactor = Math.sin(((hourOfDay - 6) / 12) * Math.PI);
  const activity = clamp(60 + dayFactor * 30 + jitter(8), 0, 100);

  return {
    temperature: round(temperature, 1),
    humidity: round(humidity, 0),
    weight: round(weight, 1),
    sound: round(sound, 0),
    battery: round(battery, 0),
    activity: round(activity, 0),
  };
}

function round(n: number, dp: number) {
  const f = Math.pow(10, dp);
  return Math.round(n * f) / f;
}

/** Map a reading to a 0-100 health score and a status key. */
export function computeHealthStatus(
  m: Metrics,
  th: Thresholds,
): { health: number; status: StatusKey } {
  let health = 100;

  // Temperature: ideal ~34-36°C.
  const tempDev = Math.abs(m.temperature - 35);
  health -= clamp(tempDev * 4, 0, 35);
  if (m.temperature >= th.tempThresholdHigh) health -= 10;

  // Humidity: ideal ~55-65%.
  const humDev = Math.max(0, Math.abs(m.humidity - 60) - 5);
  health -= clamp(humDev * 1.2, 0, 20);

  // Sound: very high or very low both bad.
  if (m.sound >= th.soundThresholdHigh) health -= 12;
  if (m.sound <= 58) health -= 12;

  // Battery.
  if (m.battery <= 15) health -= 10;

  health = Math.round(clamp(health, 0, 100));

  let status: StatusKey;
  if (health >= 90) status = "excellent";
  else if (health >= 75) status = "good";
  else if (health >= 55) status = "warning";
  else status = "danger";

  return { health, status };
}

export interface AlertSpec {
  severity: "low" | "medium" | "high";
  rule: string;
  titleKey: string;
  descKey: string;
  params?: Record<string, unknown>;
  detection: number;
}

/** Derive rule-based alerts from a reading. */
export function evaluateRules(
  m: Metrics,
  prevWeight: number,
  th: Thresholds,
): AlertSpec[] {
  const alerts: AlertSpec[] = [];

  if (m.temperature >= th.tempThresholdHigh) {
    alerts.push({
      severity: m.temperature >= th.tempThresholdHigh + 2 ? "high" : "medium",
      rule: "high_temp",
      titleKey: "alerts.high_temp.title",
      descKey: "alerts.high_temp.desc",
      params: { value: m.temperature },
      detection: 92,
    });
  }

  if (m.sound >= th.soundThresholdHigh) {
    alerts.push({
      severity: "medium",
      rule: "abnormal_sound_high",
      titleKey: "alerts.abnormal_sound_high.title",
      descKey: "alerts.abnormal_sound_high.desc",
      params: { value: m.sound },
      detection: 85,
    });
  } else if (m.sound <= 56) {
    alerts.push({
      severity: "medium",
      rule: "abnormal_sound_low",
      titleKey: "alerts.abnormal_sound_low.title",
      descKey: "alerts.abnormal_sound_low.desc",
      params: { value: m.sound },
      detection: 83,
    });
  }

  const drop = prevWeight - m.weight;
  if (drop >= th.weightDropThreshold) {
    alerts.push({
      severity: "high",
      rule: "weight_drop",
      titleKey: "alerts.weight_drop.title",
      descKey: "alerts.weight_drop.desc",
      params: { drop: round(drop, 1) },
      detection: 88,
    });
  }

  if (m.battery <= 15) {
    alerts.push({
      severity: "low",
      rule: "low_battery",
      titleKey: "alerts.low_battery.title",
      descKey: "alerts.low_battery.desc",
      params: { value: m.battery },
      detection: 99,
    });
  }

  return alerts;
}
