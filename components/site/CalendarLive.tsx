"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { CalendarPatches } from "@/lib/calendarData";
import type { StayRuleSet } from "@/lib/minStay";

const CalendarContext = createContext<{ patches: CalendarPatches; rules: StayRuleSet | null }>({
  patches: {},
  rules: null,
});

export function useCalendarLive() {
  return useContext(CalendarContext);
}

export default function CalendarLive({ children }: { children: React.ReactNode }) {
  const [patches, setPatches] = useState<CalendarPatches>({});
  const [rules, setRules] = useState<StayRuleSet | null>(null);

  useEffect(() => {
    let ignore = false;
    fetch("/api/calendar", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { patches?: CalendarPatches; rules?: StayRuleSet | null } | null) => {
        if (ignore || !data) return;
        if (data.patches && Object.keys(data.patches).length) setPatches(data.patches);
        if (data.rules) setRules(data.rules);
      })
      .catch(() => undefined);
    return () => {
      ignore = true;
    };
  }, []);

  return <CalendarContext.Provider value={{ patches, rules }}>{children}</CalendarContext.Provider>;
}
