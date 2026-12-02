"use client";
/* The MC's lines and the night's music, where the game's sounds play (the TV; with no TV, the phone running the game):
   each new line the game picks is said (lib/mcVoice.ts); at the end of the night, after the winner's moment and the
   awards have had their time, the end music. Renders nothing. */
import { useEffect } from "react";
import { mcPlay, musicPlay, musicStop } from "@/lib/mcVoice";

export function McVoice({ mc, screen }: { mc?: { id: number; lines: string[] } | null; screen?: string | null }) {
  const id = mc?.id ?? null;
  useEffect(() => { if (mc && mc.lines.length) mcPlay(mc.lines, screen === "final" ? 4500 : 900, true); }, [id]);   // eslint-disable-line react-hooks/exhaustive-deps
  const final = screen === "final";
  useEffect(() => {
    if (!final) { musicStop("end"); return; }
    const t = setTimeout(() => musicPlay("end"), 14000); return () => clearTimeout(t);
  }, [final]);
  useEffect(() => () => musicStop("end"), []);
  return null;
}
