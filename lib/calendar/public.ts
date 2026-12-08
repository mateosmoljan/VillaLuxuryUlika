import type { CalendarPatches, DayPatch } from "@/lib/calendarData";
import { dailyPrices } from "@/lib/dailyPrices";
import type { DayRow, RuleRow } from "@/lib/db/types";
import { builtinStayRules, type StayRuleSet } from "@/lib/minStay";

export function asNumber(value: unknown): number | null {
  if (value == null || value === "") return null;
  const number = typeof value === "number" ? value : Number(value);
  return Number.isFinite(number) ? number : null;
}

export function daysToPatches(days: DayRow[]): CalendarPatches {
  const patches: CalendarPatches = {};
  days.forEach((day) => {
    const patch: DayPatch = {};
    const known = day.date in dailyPrices;
    const base = known ? dailyPrices[day.date] : undefined;
    if (!known) {
      if (day.price != null) patch.price = day.price;
    } else if (day.price !== base) {
      patch.price = day.price;
    }
    if (day.closed) patch.closed = true;
    if (day.minNights != null) patch.minNights = day.minNights;
    if (day.note) patch.note = day.note;
    if (patch.price !== undefined || patch.closed || patch.minNights != null || patch.note) {
      patches[day.date] = patch;
    }
  });
  return patches;
}

export function rulesFromRows(rows: RuleRow[]): StayRuleSet {
  const fallback = builtinStayRules();
  if (!rows.length) return fallback;
  const defaults = rows.find((row) => row.kind === "default");
  const easter = rows.find((row) => row.kind === "easter");
  const windows = rows
    .filter((row) => row.kind === "window")
    .sort((a, b) => a.sort - b.sort)
    .map((row) => ({ from: row.from, to: row.to, nights: row.nights }));
  return {
    defaultNights: defaults?.nights ?? fallback.defaultNights,
    easterNights: easter?.nights ?? fallback.easterNights,
    windows: windows.length ? windows : fallback.windows,
  };
}

export function sameRules(rules: StayRuleSet) {
  const builtin = builtinStayRules();
  return JSON.stringify(rules) === JSON.stringify(builtin);
}
