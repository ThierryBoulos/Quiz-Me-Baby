"use client";
/* MASCOTS PEEKING OVER THINGS (29 Nov, the owner's pick from the jumping options, number 3: "make them peek from some of
   the flags, maps, landmarks etc. as well"; that evening: "every time a team answers or log their answer in, that team
   will peak for just a little bit, just like 1 second, and then disappear again"; "whoever buzzes can come up"; and
   then: "Make them peek left and right as well. And also make them peek, and that's across all games. Make them peek at
   the same time when they answer at the same time. Since each will have their specific spot, I guess that's fine").
   The moment a team's answer is in, its mascot pops up from behind the thing on screen (the theme's poster, the flag,
   the map, the landmark's photo, the picture, the departures board, the recipe; in the games with none of these, the
   clock) for about a second, then ducks back down. Each team has its own spot around the thing: over its top edge or
   out of its left or right side, spread out so teams that answer together pop up together without touching. In the
   buzzer games the team that buzzes comes up and stays up while it answers, and ducks when its answer is done. It
   measures the room around the thing at that moment, so a head never covers a word (too little room on an edge: no
   spots there). Motion off: none. */
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Mascot } from "./Mascot";
import { motionOff } from "./Marquee";

export type Peeker = { t: number; kind: number; color: string; in: boolean; buzz?: boolean };
/* (open: the thing has see-through gaps, the clock's ring of bulbs, the recipe's lines of words: nothing to hide behind,
   so the mascot isn't cut at its edge but comes out whole beside it, fading in: 2 Dec, the owner, a peek beside the
   clock cut off by an invisible line) */
type Spot = { left: number; top: number; size: number; side?: "l" | "r"; open?: boolean };
type Shot = { n: number; p: Peeker; why: "in" | "buzz"; at: Spot; slot: number; down: boolean };

const H = 128 / 112;   // a mascot's height for its width
const UP = 1100, DUCK = 550, READY = 900;
/* the things peeked over, in order; else the clock */
const THINGS = "[data-peek], .tp, .flag-img, .map-frame, .pin-photo, .see-frame, .board";

/* every spot around the thing, measured now, in order round it: up the left side, along the top, down the right side */
function spotsNow(stage: HTMLElement): Spot[] {
  const el = stage.querySelector<HTMLElement>(THINGS) ?? stage.querySelector<HTMLElement>(".clock"); if (!el) return [];
  /* (the clock and the recipe's words aren't solid: a peek there shows whole, beside them) */
  const open = el.matches(".clock, [data-peek]"), show = open ? 1 : 0.65, showUp = open ? 1 : 0.62;
  const S = stage.getBoundingClientRect(), k = S.height / 720 || 1, r = el.getBoundingClientRect();
  const x = (r.left - S.left) / k, y = (r.top - S.top) / k, w = r.width / k, h = r.height / k;
  if (!w || !h) return [];
  /* how close the writing comes: above the object (over its width), and on each side (beside it) */
  let up = 0, left = x, right = 1280 - (x + w);
  stage.querySelectorAll<HTMLElement>("*").forEach((e) => {
    if (e === el || el.contains(e) || e.closest(".msc, .msc-walk, .msc-corner, .moment, .peek, .rider-tpl, .rider, .fly-many, .op-curtains, .op-lights")) return;
    const own = [...e.childNodes].some((c) => c.nodeType === 3 && (c.textContent || "").trim()) || /^(IMG|svg|CANVAS|VIDEO|BUTTON)$/.test(e.tagName);
    if (!own) return;
    const q = e.getBoundingClientRect(); if (!q.width || !q.height) return;
    const qt = (q.top - S.top) / k, qb = (q.bottom - S.top) / k, ql = (q.left - S.left) / k, qr = (q.right - S.left) / k;
    if (qb <= y + 1 && qr > x && ql < x + w) up = Math.max(up, qb);
    if (qb > y && qt < y + h) { if (qr <= x + 1) left = Math.min(left, x - qr); if (ql >= x + w - 1) right = Math.min(right, ql - (x + w)); }
  });
  const out: Spot[] = [];
  /* the sides: each shows 65% of its width, so the room beside it sets the size; as many down the side as fit */
  const side = (room: number, sd: "l" | "r") => {
    /* (the left side, where a buzz comes from, at least 40 beside a single short line: it peeks out from behind the words
       a little above and below them, not as a dot: 2 Dec) */
    const s = Math.min(52, Math.floor((room - 6) / show), Math.max(sd === "l" ? 40 : 0, Math.floor(h / H * 0.92))); if (s < 26) return [];
    const sh = s * H, per = Math.max(1, Math.min(3, Math.floor(h / (sh * 1.1))));
    return Array.from({ length: per }, (_, j) => ({ left: sd === "l" ? x - s : x + w, top: per > 1 ? y + j * (h - sh) / (per - 1) : y + (h - sh) * 0.3, size: s, side: sd, open }));
  };
  const L = side(left, "l"), R = side(right, "r");
  /* over the top: the top 62% of it shows, so the room above sets the size (at most 52, at least 30); as many along it as fit */
  const ts = Math.min(52, Math.floor((y - up - 4) / showUp / H), Math.floor(w - 16));
  const T: Spot[] = [];
  if (ts >= 30) { const m = Math.max(1, Math.min(6, Math.floor((w * 0.9) / (ts * 1.25))));
    for (let j = 0; j < m; j++) T.push({ left: x + (m === 1 ? w * 0.62 - ts / 2 : w * 0.05 + (w * 0.9 - ts) * (j / (m - 1))), top: y - ts * H, size: ts, open }); }
  out.push(...L.reverse(), ...T, ...R);
  return out;
}
/* team number i of n: its own spot, spread evenly round the thing (more teams than spots: they share, one waiting) */
const slotOf = (i: number, n: number, m: number) => (m >= n ? Math.floor((i + 0.5) * m / n) : i % m);

export function PeekLayer({ who, on, id }: { who: Peeker[]; on: boolean; id: string }) {
  const [anchor, setAnchor] = useState<HTMLSpanElement | null>(null);
  const [shots, setShots] = useState<Shot[]>([]);
  const R = useRef({ prev: new Map<number, { in: boolean; buzz: boolean }>(), wait: [] as { t: number; why: "in" | "buzz" }[], ready: false,
    timers: [] as number[], n: 0, who, on, shots: [] as Shot[], stage: null as HTMLElement | null });
  R.current.who = who; R.current.on = on; R.current.shots = shots;
  R.current.stage = (anchor?.closest(".tv-stage") as HTMLElement | null) ?? null;
  const later = (f: () => void, ms: number) => { R.current.timers.push(window.setTimeout(f, ms)); };

  /* up they come: each waiting team at its own spot, unless that spot is taken (then it waits for it) */
  const pump = () => {
    const c = R.current;
    if (!c.ready || !c.on || !c.stage || motionOff() || !c.wait.length) return;
    const spots = spotsNow(c.stage); if (!spots.length) { c.wait = []; return; }
    const busy = new Set(c.shots.map((s) => s.slot)), add: Shot[] = [], keep: typeof c.wait = [];
    for (const w of c.wait) {
      const i = c.who.findIndex((p) => p.t === w.t);
      if (i < 0 || (w.why === "buzz" && !c.who[i].buzz) || c.shots.some((s) => s.p.t === w.t && !s.down)) continue;
      /* (a buzz: always out of the left side, so it comes from behind the words, however short the line beside it: 2 Dec,
         the owner, the Cocktail or Dish's short ingredients; no room there, anywhere round it as before) */
      const left = w.why === "buzz" ? spots.map((s, j) => (s.side === "l" ? j : -1)).filter((j) => j >= 0) : [];
      const slot = left.length ? left[slotOf(i, c.who.length, left.length)] : slotOf(i, c.who.length, spots.length);
      if (busy.has(slot)) { keep.push(w); continue; }
      busy.add(slot); const n = ++c.n;
      add.push({ n, p: c.who[i], why: w.why, at: spots[slot], slot, down: false });
      if (w.why === "in") later(() => duck(n), UP);
    }
    c.wait = keep;
    if (add.length) { c.shots = [...c.shots, ...add]; setShots(c.shots); }
  };
  const duck = (n: number) => {
    const c = R.current; c.shots = c.shots.map((s) => (s.n === n ? { ...s, down: true } : s)); setShots(c.shots);
    later(() => { c.shots = c.shots.filter((s) => s.n !== n); setShots(c.shots); pump(); }, DUCK);
  };

  /* a new screen: start again, counting whoever is in already as seen (a TV coming back mid-question: no peeks) */
  useEffect(() => {
    const c = R.current; c.timers.forEach(clearTimeout); c.timers = []; c.wait = []; c.ready = false; c.shots = []; setShots([]);
    c.prev = new Map(who.map((p) => [p.t, { in: p.in, buzz: !!p.buzz }]));
    if (!on) return;
    /* (after the screen has come in: the thing is in its place) */
    later(() => { R.current.ready = true; pump(); }, READY);
    return () => { c.timers.forEach(clearTimeout); c.timers = []; };
  }, [id, on]);   // eslint-disable-line react-hooks/exhaustive-deps

  /* who has just locked in, or just buzzed; and a buzzer whose answer is done ducks */
  const sig = who.map((p) => p.t + ":" + (p.in ? 1 : 0) + (p.buzz ? 1 : 0)).join(",");
  useEffect(() => {
    const c = R.current;
    for (const p of who) {
      const was = c.prev.get(p.t) ?? { in: false, buzz: false };
      if (p.in && !was.in) c.wait.push({ t: p.t, why: "in" });
      if (p.buzz && !was.buzz) c.wait.unshift({ t: p.t, why: "buzz" });
      c.prev.set(p.t, { in: p.in, buzz: !!p.buzz });
    }
    for (const s of c.shots) if (s.why === "buzz" && !s.down && !who.find((p) => p.t === s.p.t)?.buzz) duck(s.n);
    pump();
  }, [sig]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { R.current.timers.forEach(clearTimeout); }, []);

  const stage = R.current.stage;
  if (!shots.length || !on || !stage) return <span ref={setAnchor} hidden />;
  return <span ref={setAnchor} hidden>{createPortal(<>{shots.map((shot) => { const { at, p } = shot, s = at.size;
    return (<div className={"peek" + (at.open ? " open" : "")} style={{ left: at.left, top: at.top, width: s, height: s * H }} aria-hidden key={shot.n}>
      <span className={"peek-one" + (at.side ? " " + at.side : "") + (shot.down ? " down" : "")} style={{ ["--d" as string]: "0s" }}>
        <span className="peek-dn"><Mascot kind={p.kind} color={p.color} mood={shot.why === "buzz" ? "think" : "sent"} size={s} /></span>
      </span>
    </div>); })}</>, stage)}</span>;
}
