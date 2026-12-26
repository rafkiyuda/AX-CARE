// Plain-language layer: turns signals and rules into sentences a non-engineer can read.
// It only rewords values that already exist in the simulation; it adds no new numbers.
import { hasTier } from "./config";
import { openAlerts, rulText } from "./sim";
import type { Alert, Sample, Severity, Sim, Station } from "./types";

export type Level = "good" | "watch" | "act";
export const LEVEL_LABEL: Record<Level, string> = { good: "Good", watch: "Watch", act: "Act now" };

const HEADLINE: Record<Alert["type"], string> = {
  window: "The protective window is getting dirty",
  power: "Laser power is too low",
  powerDrift: "Laser power is slowly dropping",
  anomaly: "The signals look unusual",
  depth: "Welds are not deep enough",
  gap: "The parts are not fitting together tightly",
  plasma: "The weld light looks unusual",
  backRefl: "Too much laser light is bouncing back",
  optTemp: "The laser optics are too warm",
  chiller: "The cooling water is too warm",
  hours: "The laser is due for service",
};

const WHY: Record<Alert["type"], string> = {
  window: "A dirty window blocks the laser, so welds become weaker.",
  power: "Low power makes shallow welds that can fail inspection.",
  powerDrift: "If it keeps dropping, welds will become too shallow.",
  anomaly: "Several signals moved away from their normal pattern at the same time.",
  depth: "Shallow welds may not hold. The affected modules should be checked.",
  gap: "A gap between parts makes the weld weaker.",
  plasma: "This often means dirt, a wrong focus or a gas problem.",
  backRefl: "Reflected light can damage the laser source.",
  optTemp: "Warm optics move the focus point and change the weld.",
  chiller: "Without enough cooling the laser will stop to protect itself.",
  hours: "Service on time keeps the machine reliable.",
};

const RANK: Record<Severity, number> = { info: 0, warning: 1, critical: 2 };

export function topAlert(sim: Sim, stationId?: string): Alert | undefined {
  return openAlerts(sim)
    .filter((a) => !stationId || a.stationId === stationId)
    // a named cause is more useful than the general "anomaly" alert
    .sort((a, b) => RANK[b.severity] - RANK[a.severity] || Number(a.type === "anomaly") - Number(b.type === "anomaly") || b.detected - a.detected)[0];
}

export const alertHeadline = (a: Alert) => HEADLINE[a.type];
export const alertWhy = (a: Alert) => WHY[a.type];

export function stationStory(sim: Sim, st: Station): { title: string; body: string; alert?: Alert } {
  const alert = hasTier(sim.tier, "CARE+") ? topAlert(sim, st.id) : undefined;
  if (alert) return { title: HEADLINE[alert.type], body: WHY[alert.type], alert };
  if (st.status === "critical") return { title: "This station needs help now", body: "A signal passed its critical limit." };
  if (st.status === "warning") return { title: "Keep an eye on this station", body: "A signal is close to its limit." };
  return { title: "Running normally", body: "All signals are inside their limits. Nothing to do." };
}

export interface PartState {
  key: keyof Omit<Sample, "t">;
  name: string;
  what: string;
  value: string;
  level: Level;
  limit: string;
}

/** State of each machine part, using the same thresholds as the rules engine. */
export function partStates(sim: Sim, st: Station): Record<"source" | "window" | "optics" | "depth" | "cooling", PartState> {
  const th = sim.thresholds;
  const c = st.current;
  const hi = (v: number, w: number, k: number): Level => (v >= k ? "act" : v >= w ? "watch" : "good");
  const lo = (v: number, w: number, k: number): Level => (v <= k ? "act" : v <= w ? "watch" : "good");
  // depth jitters weld by weld, so use the mean of the last 10 welds
  const last = st.recent.slice(-10);
  const depth = last.length ? last.reduce((s, w) => s + w.depthMm, 0) / last.length : c.depth;
  const drifting = st.powerSlopeDay < th.powerSlopeWarn;
  const pl = lo(c.power, th.powerWarn, th.powerCrit);
  const out: Record<"source" | "window" | "optics" | "depth" | "cooling", PartState> = {
    source: { key: "power", name: "Laser power", what: "Makes the heat for the weld", value: `${c.power.toFixed(1)}%`, level: pl === "good" && drifting ? "watch" : pl, limit: `warning below ${th.powerWarn}%` },
    window: { key: "pgm", name: "Protective window", what: "Glass that keeps dirt off the lens", value: `${Math.round(c.pgm)}% dirty`, level: hi(c.pgm, th.pgmWarn, th.pgmCrit), limit: `warning at ${th.pgmWarn}%` },
    optics: { key: "optTemp", name: "Optics temperature", what: "Lens that focuses the laser", value: `${c.optTemp.toFixed(1)} °C`, level: hi(c.optTemp, th.optWarn, th.optCrit), limit: `warning at ${th.optWarn} °C` },
    depth: { key: "depth", name: "Weld depth", what: "How deep the weld goes", value: `${depth.toFixed(2)} mm`, level: depth > th.depthWarnHigh ? "watch" : lo(depth, th.depthWarnLow, th.depthCritLow), limit: "target 1.20 mm" },
    cooling: { key: "chillerTemp", name: "Cooling water", what: "Keeps the laser from overheating", value: `${c.chillerTemp.toFixed(1)} °C`, level: hi(c.chillerTemp, th.chillWarn, th.chillCrit), limit: `warning at ${th.chillWarn} °C` },
  };
  // an open alert on a signal always shows on its part, so the picture and the alert list agree
  if (hasTier(sim.tier, "CARE+"))
    for (const a of openAlerts(sim)) {
      if (a.stationId !== st.id || a.type === "anomaly") continue;
      const part = Object.values(out).find((p) => p.key === a.signal);
      if (part && part.level !== "act") part.level = a.severity === "critical" ? "act" : a.severity === "warning" ? "watch" : part.level;
    }
  return out;
}

export const windowLife = (st: Station) => rulText(st.rulWindow, "h");
