"use client";
import { useEffect, useState } from "react";
import { usePhoneMoments } from "./NoTv";
import { sb } from "@/lib/supabase";
import { LIVE_LINES } from "@/lib/liveLines";

/* Every deadline is the TV's time. A phone whose own clock is set wrong (by
   more than a few seconds) would count down wrong, so phones learn how far
   off they are from each update the TV sends (the smallest gap seen is the
   closest to the truth) and correct for it. */
/* (the smallest of the last 20 gaps, not of the whole night: after the game moves to another TV or phone, whose
   clock may be set differently, the old one's gaps age out. The 4 Nov audit, 1.16) */
let skew = 0;
const gaps: number[] = [];
/* THE SERVER'S CLOCK (16 Nov, the owner's yes): this device asks the server its time a few times and keeps the
   reading that came back fastest (off = server minus this device, within a few hundredths of a second); the TV says
   its own in every update (clk). A phone then knows the TV's time to the same accuracy, and every timer in the room
   shows the same second. Until both are known (or with the live lines switched off), the gaps below, as before. */
let off: number | null = null, bestTrip = Infinity, tvOff: number | null = null, syncing = false;
export async function syncServerClock(tries = 3) {
  if (!LIVE_LINES || syncing) return; syncing = true;
  try {
    for (let i = 0; i < tries; i++) {
      const t0 = Date.now(); const { data, error } = await sb().rpc("qmb_now"); const t1 = Date.now();
      if (!error && typeof data === "number" && t1 - t0 < bestTrip) { bestTrip = t1 - t0; off = data - (t0 + t1) / 2; }
    }
  } catch { /* offline, or the function isn't there: the old way */ } finally { syncing = false; }
}
export const serverOffset = () => off;
/* every few minutes, and on the page coming back (a phone's clock can drift, or the network was slow the first time) */
export function useServerClock(on = true) {
  useEffect(() => {
    if (!on || !LIVE_LINES) return;
    void syncServerClock();
    const t = setInterval(() => { bestTrip = Infinity; void syncServerClock(); }, 5 * 60000);
    const vis = () => { if (document.visibilityState === "visible") void syncServerClock(1); };
    document.addEventListener("visibilitychange", vis);
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", vis); };
  }, [on]);
}
export function noteTvTime(tvNowAt?: number, tvClk?: number) {
  if (typeof tvClk === "number") tvOff = tvClk;
  if (!tvNowAt) return;
  gaps.push(Date.now() - tvNowAt);
  if (gaps.length > 20) gaps.shift();
  const best = Math.min(...gaps);
  /* (three updates first: a phone opening mid-question reads the update already stored, which can be many seconds
   old, and one old gap looked like a wrong clock: its countdown ran long until the next update. 5 Nov review) */
  /* (half a second, not three: a phone 3 s off its TV slipped under the old line and counted 63 while the TV said 60,
     the whole question long: 11 Nov, the owner. A gap is the clocks' difference plus the time an update takes to
     arrive; the smallest of twenty is nearly all difference, so half a second is safe from the arrival time) */
  skew = gaps.length >= 3 && Math.abs(best) > 500 ? best : 0;
}
export const tvNow = () => (off != null && tvOff != null ? Date.now() + off - tvOff : Date.now() - skew);

/* Seconds left, from the TV's deadline. Paused shows the frozen number. */
/* (each number changes just as its second ends, on every screen at once: looked at every quarter second, two screens
   could show different numbers for up to a quarter second, 26 Nov) */
export function useSecondsLeft(deadline?: number | null, left?: number) {
  const [now, setNow] = useState(tvNow());
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const go = () => { const n = tvNow(); setNow(n); const r = deadline ? (deadline - n) % 1000 : 250; t = setTimeout(go, (r > 0 ? r : 1000 + r) + 5); };
    go();
    return () => clearTimeout(t);
  }, [deadline]);
  if (deadline) return Math.max(0, Math.ceil((deadline - now) / 1000));
  return left ? Math.ceil(left) : 0;
}
/* true once the TV's time `at` has passed (re-renders right then) */
export function useAfter(at?: number | null) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!at) { setOn(false); return; }
    const d = at - tvNow();
    if (d <= 0) { setOn(true); return; }
    setOn(false);
    const t = setTimeout(() => setOn(true), d);
    return () => clearTimeout(t);
  }, [at]);
  return on;
}
/* The clock: a ring that drains as the time goes (the full ring is the most time it has shown: a new question,
   or +10 s, fills it again), red for the last 10 seconds, and the number jumps on each of those ticks. */
const TOPS = new Map<number, number>();
const BULBS = 30;
/* the clocks that have shaken the screen at 5 seconds (one shake for each clock, even with two clocks on a screen) */
const SHOOK = new Set<number>();
export function Clock({ deadline, left, timeUp, size = 120 }: { deadline?: number | null; left?: number; timeUp?: boolean; size?: number }) {
  const s = useSecondsLeft(deadline, left);
  const [now, setNow] = useState(tvNow());
  useEffect(() => { if (!deadline) return; const t = setInterval(() => setNow(tvNow()), 250); return () => clearInterval(t); }, [deadline]);
  const ms = timeUp ? 0 : deadline ? Math.max(0, deadline - now) : (left || 0) * 1000;
  /* how long this clock started at, kept by its deadline so a screen built afresh (an answer coming in) doesn't
     start the ring again from full (1 Nov: the host's ring stayed full) */
  const key = deadline ?? -1, top = Math.max(TOPS.get(key) ?? 0, ms);
  TOPS.set(key, top); if (TOPS.size > 40) TOPS.delete(TOPS.keys().next().value!);
  const frac = top ? ms / top : 0;
  const paused = !deadline && !!left;
  const col = timeUp ? "var(--color-no)" : s <= 10 ? "var(--color-no)" : "var(--color-gold)";
  /* no TV, the last 5 seconds: the clock pulses red, and at 5 the phone's screen gives one small shake (the owner, 30
     Nov: "only do one shake at 5 seconds, not every second") */
  const noTv = usePhoneMoments(), last5 = noTv && !paused && !timeUp && s > 0 && s <= 5;
  const at5 = noTv && !paused && !timeUp && s === 5 && !!deadline;
  useEffect(() => {
    if (!at5 || SHOOK.has(deadline!)) return; SHOOK.add(deadline!);
    const el = document.querySelector("main"); if (!el) return;
    el.classList.remove("ph-shake"); void (el as HTMLElement).offsetWidth; el.classList.add("ph-shake");
    const t = setTimeout(() => el.classList.remove("ph-shake"), 600); return () => clearTimeout(t);
  }, [at5, deadline]);
  const w = Math.max(4, size / 22), r = (size - w) / 2, C = 2 * Math.PI * r;
  return (
    <div className={"clock grid place-items-center rounded-full relative" + (last5 ? " clock-last5" : "")} style={{ width: size, height: size, boxShadow: `0 0 30px -6px ${col}` }}>
      <svg className="absolute inset-0" width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,.1)" strokeWidth={w} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={col} strokeWidth={w} strokeLinecap="round"
          strokeDasharray={C} strokeDashoffset={C * (1 - frac)} transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: "stroke-dashoffset .3s linear, stroke .3s" }} />
      </svg>
      {/* the house look (phase 3): the ring is a ring of bulbs, one going out as each part of the time goes */}
      <svg className="clock-bulbs absolute inset-0" width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden>
        {Array.from({ length: BULBS }, (_, i) => { const a = -Math.PI / 2 + (2 * Math.PI * i) / BULBS, br = Math.max(2, w * 0.62), R = size / 2 - br - 1;
          return <circle key={i} cx={size / 2 + R * Math.cos(a)} cy={size / 2 + R * Math.sin(a)} r={br} className={i < Math.round(frac * BULBS) ? "on" : ""} style={i < Math.round(frac * BULBS) ? { fill: s <= 10 || timeUp ? "var(--color-no)" : undefined } : undefined} />; })}
      </svg>
      <div className="text-center leading-none relative">
        <div key={s <= 10 && !paused && !timeUp ? s : "n"} className={"display " + (s <= 10 && s > 0 && !paused && !timeUp ? "tick-pop" : "")} style={{ fontSize: size * 0.42, color: col }}>{timeUp ? "0" : s}</div>
        {size >= 90 && <div className="eyebrow" style={{ fontSize: Math.max(9, size / 9) }}>{timeUp ? "time up" : paused ? "paused" : "seconds"}</div>}
      </div>
    </div>
  );
}
