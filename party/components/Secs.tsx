"use client";
/* A timer's seconds in How to Play, as Settings has them on this device (23 Nov, the owner: the rules match the
   settings, every game). The default until the page has read them, so it never flickers to nothing. */
import { createContext, useContext, useEffect, useState } from "react";
import { DEFAULTS, getSettings, type Settings } from "@/lib/settings";

type TimerKey = { [K in keyof Settings]: Settings[K] extends number ? K : never }[keyof Settings];

/* in a room: the TV's timers (its room state), so every phone's How to Play says what the night will use, not this
   phone's own settings (2 Dec, the owner's yes) */
export const RoomTimers = createContext<Partial<Settings> | null>(null);

export function Secs({ k }: { k: TimerKey }) {
  const room = useContext(RoomTimers);
  const [v, setV] = useState<number>(DEFAULTS[k] as number);
  useEffect(() => { const read = () => setV(getSettings()[k] as number); read(); window.addEventListener("qmb:settings", read); return () => window.removeEventListener("qmb:settings", read); }, [k]);
  const r = room?.[k];
  return <>{typeof r === "number" ? r : v}</>;
}
