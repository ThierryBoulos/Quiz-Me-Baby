"use client";
/* MASCOTS PEEKING OVER THINGS (29 Nov, the owner's pick from the jumping options, number 3: "make them peek from some of
   the flags, maps, landmarks etc. as well"). While a question is up, the mascots of the teams still answering climb up
   behind the thing on screen (the theme's poster, the flag, the map, the landmark's photo, the picture, the departures
   board) and peek over its top edge; each ducks back down the moment its team's answer is in. Where there's no room
   above it (the flag: the game's score line is right there), they peek out from its sides instead. 2 teams: the team
   whose question it is (both, where both answer); 3 to 8: every team still thinking, in a row (or down both sides). This
   finds the object by its own class and measures the room around it, so a head never covers a word (too little room:
   smaller; none: no peeking). Motion off: none. */
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Mascot } from "./Mascot";
import { motionOff } from "./Marquee";

export type Peeker = { t: number; kind: number; color: string; in: boolean };
type Box = { stage: HTMLElement; x: number; y: number; w: number; h: number; mode: "top" | "side"; size: number; left: number; right: number };

const H = 128 / 112;   // a mascot's height for its width
export function PeekLayer({ who, on, id }: { who: Peeker[]; on: boolean; id: string }) {
  const [anchor, setAnchor] = useState<HTMLSpanElement | null>(null);
  const [box, setBox] = useState<Box | null>(null);
  const n = who.length;
  useEffect(() => {
    setBox(null);
    if (!on || !anchor || motionOff() || !n) return;
    const stage = anchor.closest(".tv-stage") as HTMLElement | null; if (!stage) return;
    /* (after the screen has come in: the object is in its place) */
    const t = window.setTimeout(() => {
      const el = stage.querySelector<HTMLElement>("[data-peek], .tp, .flag-img, .map-frame, .pin-photo, .see-frame, .board"); if (!el) return;
      const S = stage.getBoundingClientRect(), k = S.height / 720 || 1, r = el.getBoundingClientRect();
      const x = (r.left - S.left) / k, y = (r.top - S.top) / k, w = r.width / k, h = r.height / k;
      /* how close the writing comes: above the object (over its width), and on each side (beside it) */
      let up = 0, left = x, right = 1280 - (x + w);
      stage.querySelectorAll<HTMLElement>("*").forEach((e) => {
        if (e === el || el.contains(e) || e.closest(".msc, .msc-walk, .msc-corner, .moment, .peek, .rider-tpl, .op-curtains, .op-lights")) return;
        const own = [...e.childNodes].some((c) => c.nodeType === 3 && (c.textContent || "").trim()) || /^(IMG|svg|CANVAS|VIDEO|BUTTON)$/.test(e.tagName);
        if (!own) return;
        const q = e.getBoundingClientRect(); if (!q.width || !q.height) return;
        const qt = (q.top - S.top) / k, qb = (q.bottom - S.top) / k, ql = (q.left - S.left) / k, qr = (q.right - S.left) / k;
        if (qb <= y + 1 && qr > x && ql < x + w) up = Math.max(up, qb);
        if (qb > y && qt < y + h) { if (qr <= x + 1) left = Math.min(left, x - qr); if (ql >= x + w - 1) right = Math.min(right, ql - (x + w)); }
      });
      /* over the top: the top 62% of each shows, so the room above sets the size (at most 48, at least 30) */
      const topSize = Math.min(48, Math.floor((y - up - 4) / 0.62 / H), Math.floor((w - 16) / n / 1.05));
      if (topSize >= 30) { setBox({ stage, x, y, w, h, mode: "top", size: topSize, left, right }); return; }
      /* else out from the sides: each shows 65% of its width; down the sides, a share of the height each */
      const per = n === 1 ? 1 : Math.ceil(n / 2), sideSize = Math.min(48, Math.floor((Math.min(left, right) - 6) / 0.65), Math.floor(h / per / H * 0.92));
      if (sideSize >= 24) setBox({ stage, x, y, w, h, mode: "side", size: sideSize, left, right });
    }, 900);
    return () => clearTimeout(t);
  }, [on, anchor, id, n]);   // eslint-disable-line react-hooks/exhaustive-deps
  if (!box || !on) return <span ref={setAnchor} hidden />;
  const s = box.size, sh = s * H;
  const one = (p: Peeker, i: number, side?: "l" | "r") => (
    <span key={p.t} className={"peek-one" + (side ? " " + side : "") + (p.in ? " down" : "")} style={{ ["--d" as string]: i * 0.18 + "s",
      ...(side ? {} : { left: n === 1 ? box.w * 0.62 : n === 2 ? (i ? box.w * 0.72 : box.w * 0.1) : (box.w - n * s * 1.05) / 2 + i * s * 1.05 }) }}>
      <span className="peek-dn"><Mascot kind={p.kind} color={p.color} mood="think" size={s} delay={i * 0.4} /></span>
    </span>);
  let body;
  if (box.mode === "top") body = <div className="peek" style={{ left: box.x, top: box.y - sh, width: box.w, height: sh }} aria-hidden>{who.map((p, i) => one(p, i))}</div>;
  else {
    /* the sides: 2 teams, the first team left and the other right (one team: on the side with more room); 3 to 8, in
       turn, left and right, down from the top */
    const L: Peeker[] = [], R: Peeker[] = [];
    if (n === 1) (box.left >= box.right ? L : R).push(who[0]); else who.forEach((p, i) => (i % 2 ? R : L).push(p));
    const per = Math.max(L.length, R.length), gap = per > 1 ? (box.h - per * sh) / (per - 1) : 0, top0 = per > 1 ? 0 : (box.h - sh) * 0.3;
    const col = (list: Peeker[], side: "l" | "r") => list.map((p, j) => (
      <div key={p.t} className="peek" style={{ left: side === "l" ? box.x - s : box.x + box.w, top: box.y + top0 + j * (sh + gap), width: s, height: sh }} aria-hidden>{one(p, j, side)}</div>));
    body = <>{col(L, "l")}{col(R, "r")}</>;
  }
  return <span ref={setAnchor} hidden>{createPortal(body, box.stage)}</span>;
}
