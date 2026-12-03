"use client";
/* The MC's lines and the night's music, where the game's sounds play (the TV; with no TV, the phone running the game):
   each new line the game picks is said (lib/mcVoice.ts); at the end of the night, after the winner's moment and the
   awards have had their time, the end music. Renders nothing.
   WHEN EACH LINE COMES (2 Dec, the sound map, docs/SOUND-MAP.md): a beat after its screen is seen, never under one of
   the night's moments (they wait for it to go, lib/showHold.ts), and after the screen's own sounds, not on top of them:
   - a game's title: once its opening has played its sound (the sting's hit, about 2.2 s); the night's first, the
     welcome as the show's opening sting ends (3 s: the owner, "overlapping by milliseconds");
   - an answer card (2 teams): after the stamp's sound, and where points land, after their chime (1.9 s, 2.9 s); a
     steal, after the thief's sound (3.7 s);
   - a game's result, a round's score: after the win sound and the points landing (3.4 s; 3 to 8 teams 2.6 s);
   - a reveal with the tumbleweed or the confetti: after its sound (3 s); time's up, after the bells (1.8 s);
   - the final screen: after the winner's moment (or at 4.5 s with none); the end music once he's done. */
import { useEffect, useRef } from "react";
import { mcContest, mcIdle, mcPlay, musicPlay, musicStop } from "@/lib/mcVoice";
import { MC_POOLS } from "@/lib/mcLines";

const inPool = (id: string | undefined, ...m: string[]) => !!id && m.some((k) => (MC_POOLS[k] || []).includes(id));
export function mcAt(screen: string, lines: string[]) {
  const first = lines[0];
  if (screen === "final") return { delay: 4500, after: 900 };
  /* (time's up: after the bells, 1.8 s) */
  if (inPool(first, "timeup")) return { delay: 1800, after: 1800 };
  if (screen === "intro" || /Intro$/.test(screen)) { const t = inPool(first, "start") ? 3000 : 2600; return { delay: t, after: t }; }
  if (screen === "answer") { const t = inPool(first, "stolen") ? 3700 : inPool(first, "correct") ? 2900 : inPool(first, "wrong", "nosteal", "timeup") ? 1900 : 900; return { delay: t, after: t }; }
  if (/Summary$|^auctionResult$|^roundScore$/.test(screen)) return { delay: 3400, after: 900 };
  if (screen === "summary") return { delay: 2600, after: 900 };
  if (screen === "reveal" || /Reveal$/.test(screen)) { const t = inPool(first, "nobody", "everybody") ? 3000 : 900; return { delay: t, after: t }; }
  return { delay: 900, after: 900 };
}

/* lines older than this when this screen first sees them aren't said: they were said already, or belong to a moment
   gone by (2 Dec night: "Plot twist, new leaders!" on the night's first screen was the last night's, or the last
   screen's before a reload, said again as the screen came up) */
export const MC_STALE_MS = 4000;
export function McVoice({ mc, screen, contest = false }: { mc?: { id: number; lines: string[]; at?: number } | null; screen?: string | null; contest?: boolean }) {
  const id = mc?.id ?? null, first = useRef(true);
  useEffect(() => {
    const wasFirst = first.current; first.current = false;
    if (!mc || !mc.lines.length) return;
    if ((wasFirst || mc.at) && !(mc.at && Math.abs(Date.now() - mc.at) < MC_STALE_MS)) return;
    const a = mcAt(screen || "", mc.lines); mcPlay(mc.lines, a.delay, true, a.after);
  }, [id]);   // eslint-disable-line react-hooks/exhaustive-deps
  /* (a contest open: no wrong-answer line, 2 Dec night) */
  useEffect(() => { mcContest(contest); }, [contest]);
  useEffect(() => () => mcContest(false), []);
  const final = screen === "final";
  useEffect(() => {
    if (!final) { musicStop("end"); return; }
    /* (14 s at the least, and after the MC's last line: the owner's good night isn't talked over by the music coming in) */
    let t = 0;
    const wait = () => { if (mcIdle()) musicPlay("end"); else t = window.setTimeout(wait, 500); };
    t = window.setTimeout(wait, 14000); return () => clearTimeout(t);
  }, [final]);
  useEffect(() => () => musicStop("end"), []);
  return null;
}
