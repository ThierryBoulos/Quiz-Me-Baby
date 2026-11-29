"use client";
/* MASCOTS PEEKING OVER THINGS (29 Nov, the owner's pick from the jumping options, number 3: "make them peek from some of
   the flags, maps, landmarks etc. as well"; and that evening: "every time a team answers or log their answer in, that team
   will peak for just a little bit, just like 1 second, and then disappear again. But ideally not all the teams at the
   same time"; "whoever buzzes can come up"). While a question is up, the moment a team's answer is in, its mascot pops
   up behind the thing on screen (the theme's poster, the flag, the map, the landmark's photo, the picture, the
   departures board, the recipe) and peeks over its top edge for about a second, then ducks back down. One at a time:
   teams that lock in together wait their turn (a little quicker while others wait). In the buzzer games the team that
   buzzes comes up and stays up while it answers, and ducks when its answer is done. Each team has its own spot along
   the edge, so it isn't always the same place. Where there's no room above the thing (the flag: the game's score line is
   right there), it leans out from the side instead. It looks for the thing by its own class and measures the room
   around it at that moment, so a head never covers a word (too little room: smaller; none: no peek). Motion off: none. */
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Mascot } from "./Mascot";
import { motionOff } from "./Marquee";

export type Peeker = { t: number; kind: number; color: string; in: boolean; buzz?: boolean };
type Spot = { left: number; top: number; size: number; side?: "l" | "r" };
type Shot = { n: number; p: Peeker; why: "in" | "buzz"; at: Spot; down: boolean };

const H = 128 / 112;   // a mascot's height for its width
const UP = 1100, UP_BUSY = 800, DUCK = 550, GAP = 160, READY = 900;

/* where team number i of n peeks, measured now: over the top (at its own spot along the edge), else out of a side */
function spotFor(stage: HTMLElement, i: number, n: number): Spot | null {
  const el = stage.querySelector<HTMLElement>("[data-peek], .tp, .flag-img, .map-frame, .pin-photo, .see-frame, .board"); if (!el) return null;
  const S = stage.getBoundingClientRect(), k = S.height / 720 || 1, r = el.getBoundingClientRect();
  const x = (r.left - S.left) / k, y = (r.top - S.top) / k, w = r.width / k, h = r.height / k;
  if (!w || !h) return null;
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
  /* over the top: the top 62% of it shows, so the room above sets the size (at most 52, at least 30); each team its own
     spot along the edge (one team: a little right of the middle) */
  const top = Math.min(52, Math.floor((y - up - 4) / 0.62 / H), Math.floor(w - 16));
  if (top >= 30) {
    const at = n === 1 ? w * 0.62 - top / 2 : w * 0.06 + (w * 0.88 - top) * (i / (n - 1));
    return { left: x + at, top: y - top * H, size: top };
  }
  /* else out of a side: 2 teams, the first left and the other right (one team: the side with more room); 3 to 8, in turn
     left and right, each at its own height down the side */
  const side: "l" | "r" = n === 1 ? (left >= right ? "l" : "r") : i % 2 ? "r" : "l";
  const per = n === 1 ? 1 : Math.ceil(n / 2), row = n === 1 ? 0 : Math.floor(i / 2);
  const s = Math.min(52, Math.floor(((side === "l" ? left : right) - 6) / 0.65), Math.floor(h / per / H * 0.92));
  if (s < 24) return null;
  const sh = s * H, y0 = per > 1 ? y + row * (h - sh) / (per - 1) : y + (h - sh) * 0.3;
  return { left: side === "l" ? x - s : x + w, top: y0, size: s, side };
}

export function PeekLayer({ who, on, id }: { who: Peeker[]; on: boolean; id: string }) {
  const [anchor, setAnchor] = useState<HTMLSpanElement | null>(null);
  const [shot, setShot] = useState<Shot | null>(null);
  const R = useRef({ prev: new Map<number, { in: boolean; buzz: boolean }>(), queue: [] as { t: number; why: "in" | "buzz" }[], busy: false, ready: false,
    timers: [] as number[], n: 0, who, on, shot: null as Shot | null, stage: null as HTMLElement | null, pump: () => {} });
  R.current.who = who; R.current.on = on; R.current.shot = shot;
  R.current.stage = (anchor?.closest(".tv-stage") as HTMLElement | null) ?? null;
  const later = (f: () => void, ms: number) => { R.current.timers.push(window.setTimeout(f, ms)); };

  /* the next one in the queue, if nobody's up */
  R.current.pump = () => {
    const c = R.current;
    if (c.busy || !c.ready || !c.on || !c.stage || motionOff()) return;
    const next = c.queue.shift(); if (!next) return;
    const i = c.who.findIndex((p) => p.t === next.t); if (i < 0) { c.pump(); return; }
    if (next.why === "buzz" && !c.who[i].buzz) { c.pump(); return; }
    const at = spotFor(c.stage, i, c.who.length); if (!at) { c.pump(); return; }
    c.busy = true; const n = ++c.n;
    setShot({ n, p: c.who[i], why: next.why, at, down: false });
    if (next.why === "in") later(() => duck(n), c.queue.length ? UP_BUSY : UP);
  };
  const duck = (n: number) => {
    setShot((s) => (s && s.n === n ? { ...s, down: true } : s));
    later(() => { setShot((s) => (s && s.n === n ? null : s)); later(() => { R.current.busy = false; R.current.pump(); }, GAP); }, DUCK);
  };

  /* a new screen: start again, counting whoever is in already as seen (a TV coming back mid-question: no peeks) */
  useEffect(() => {
    const c = R.current; c.timers.forEach(clearTimeout); c.timers = []; c.queue = []; c.busy = false; c.ready = false; setShot(null);
    c.prev = new Map(who.map((p) => [p.t, { in: p.in, buzz: !!p.buzz }]));
    if (!on) return;
    /* (after the screen has come in: the thing is in its place) */
    later(() => { R.current.ready = true; R.current.pump(); }, READY);
    return () => { c.timers.forEach(clearTimeout); c.timers = []; };
  }, [id, on]);   // eslint-disable-line react-hooks/exhaustive-deps

  /* who has just locked in, or just buzzed */
  const sig = who.map((p) => p.t + ":" + (p.in ? 1 : 0) + (p.buzz ? 1 : 0)).join(",");
  useEffect(() => {
    const c = R.current;
    for (const p of who) {
      const was = c.prev.get(p.t) ?? { in: false, buzz: false };
      if (p.in && !was.in && !c.queue.some((q) => q.t === p.t && q.why === "in")) c.queue.push({ t: p.t, why: "in" });
      /* (a buzz goes first: it's the moment) */
      if (p.buzz && !was.buzz) c.queue.unshift({ t: p.t, why: "buzz" });
      c.prev.set(p.t, { in: p.in, buzz: !!p.buzz });
    }
    /* the buzzer's answer done: it ducks */
    const s = c.shot; if (s && s.why === "buzz" && !s.down && !who.find((p) => p.t === s.p.t)?.buzz) duck(s.n);
    c.pump();
  }, [sig]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { R.current.timers.forEach(clearTimeout); }, []);

  const stage = R.current.stage;
  if (!shot || !on || !stage) return <span ref={setAnchor} hidden />;
  const { at, p } = shot, s = at.size, sh = s * H;
  return <span ref={setAnchor} hidden>{createPortal(
    <div className="peek" style={{ left: at.left, top: at.top, width: s, height: sh }} aria-hidden key={shot.n}>
      <span className={"peek-one" + (at.side ? " " + at.side : "") + (shot.down ? " down" : "")} style={{ ["--d" as string]: "0s" }}>
        <span className="peek-dn"><Mascot kind={p.kind} color={p.color} mood={shot.why === "buzz" ? "think" : "sent"} size={s} /></span>
      </span>
    </div>, stage)}</span>;
}
