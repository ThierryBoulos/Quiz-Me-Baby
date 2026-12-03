"use client";
/* The Auction's count, straight from the counting phone to every screen (3 Nov: "takes 0.5 s or 1 s to update on
   the others' phones"). A +1 goes to the game as before (it's the count that counts, and it goes on the record),
   and the same moment the counting phone says its number on the room's live channel; every other phone, and the
   TV, shows that number at once, until the game's own count catches up (or a few seconds pass). One hop instead
   of two: phone to phone, not phone to game to phones. Nothing is stored, and only a number goes. */
import { useEffect, useState } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { sb } from "./supabase";
import { LIVE_LINES } from "./liveLines";
import { isReact, type ReactId } from "./react";

type Live = { leg: string; n: number; at: number };
const subs = new Set<(l: Live) => void>();
let ch: RealtimeChannel | null = null, room = "", users = 0;

/* the room's live channel, open while a room page or the TV is (one per browser tab) */
export function useLiveRoom(code: string | undefined) {
  useEffect(() => {
    if (!code) return;
    if (room !== code) {
      if (ch) void sb().removeChannel(ch);
      room = code;
      ch = sb().channel("count:" + code, { config: { broadcast: { self: false } } })
        .on("broadcast", { event: "count" }, (m) => { const l = m.payload as Live | undefined; if (l && typeof l.n === "number") subs.forEach((f) => f({ ...l, at: Date.now() })); })
        .on("broadcast", { event: "react" }, (m) => { const x = quick(m.payload); if (x) rxSubs.forEach((f) => f(x)); });
      ch.subscribe();
    }
    users++;
    return () => { if (--users === 0 && ch) { void sb().removeChannel(ch); ch = null; room = ""; } };
  }, [code]);
}

/* the counting phone, on every tap: its number, for this leg */
export function sayCount(leg: string, n: number) {
  if (!ch) return;
  void ch.send({ type: "broadcast", event: "count", payload: { leg, n, at: Date.now() } }).catch(() => { /* the game's count still comes */ });
}

/* what to show for this leg: the counting phone's latest number while it's fresher than the game's, else the game's */
export function useLiveCount(leg: string, official: number) {
  const [live, setLive] = useState<Live | null>(null);
  useEffect(() => { const f = (l: Live) => setLive(l); subs.add(f); return () => { subs.delete(f); }; }, []);
  /* the game has caught up (or moved on to another leg): its count again */
  useEffect(() => { if (live && (live.leg !== leg || live.n === official)) setLive(null); }, [official, leg, live]);
  /* a number that never got confirmed doesn't stay: after 3 s the game's count stands */
  useEffect(() => { if (!live) return; const t = setTimeout(() => setLive(null), 3000); return () => clearTimeout(t); }, [live]);
  return live && live.leg === leg ? live.n : official;
}

/* THE REACTIONS, QUICK (2 Dec, the owner: "one lands on the TV about 2 seconds after the tap"). The same way as the
   count: the tapping phone says its reaction on the room's live channel the moment it's tapped, and the TV (with no TV,
   every phone, and the tapping phone itself at once) puts it up straight away: one hop, about a tenth of a second,
   instead of phone to database to TV, then the TV's next write (a second's wait, so a room full of taps goes out
   together) and back. The tap still goes to the game as before (the TV counts four a player and keeps the record), and
   whichever copy lands first goes up; the other is nothing (its tag). Off with the live lines (LIVE_LINES = false). */
export type QuickReact = { tap: string; r: ReactId; k: string; team: number; name: string };
const rxSubs = new Set<(x: QuickReact) => void>();
function quick(p: unknown): QuickReact | null {
  const x = p as Partial<QuickReact> | undefined;
  if (!x || typeof x.tap !== "string" || !isReact(x.r) || typeof x.k !== "string" || typeof x.team !== "number" || !(x.team >= 0 && x.team < 8) || typeof x.name !== "string") return null;
  return { tap: x.tap.slice(0, 12), r: x.r, k: x.k.slice(0, 80), team: x.team, name: x.name.slice(0, 18) };
}
export function sayReact(x: QuickReact) {
  if (!LIVE_LINES) return;
  rxSubs.forEach((f) => f(x));
  if (!ch) return;
  void ch.send({ type: "broadcast", event: "react", payload: x }).catch(() => { /* the game's copy still comes */ });
}
export function hearReacts(f: (x: QuickReact) => void): () => void {
  rxSubs.add(f);
  return () => { rxSubs.delete(f); };
}
