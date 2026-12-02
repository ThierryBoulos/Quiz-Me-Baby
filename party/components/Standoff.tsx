"use client";
/* SUDDEN DEATH: THE STANDOFF (2 Dec, the owner's pick: option B). The night has ended tied at the top: before today's
   "Sudden death" card with its rules, about 5 seconds of a western at sunset. A tumbleweed rolls across; the tied teams'
   mascots stand at either end of the street in cowboy hats, a revolver at the hip; black bars, and only their eyes, a
   strip each; back to the street, fingers twitch, they draw, all at the very same moment (tied again); a wooden sign
   drops in on two ropes and swings: SUDDEN DEATH, "Tied at 40 each". With 3 to 8 teams the teams that aren't tied peek
   over a ranch fence and duck when they draw; an odd one out of the tied stands far off in front of the sun.
   - Who: the teams tied at the top (2 teams: both; 3-8: the game's own list, pub.game.only), any number of them: in
     pairs facing each other, the further pairs further back, an odd one in front of the sun.
   - The MC: "This town ain't big enough for the both of you." (2 tied), "…for the three of you." (3), "…for all of
     you." (4 or more), as the tumbleweed rolls; the game's own sudden-death line follows it as today.
   - With a TV: on the TV (2 teams and 3-8). With no TV: on every phone, the whole screen. Once a night on each screen.
     With 3-8 teams it waits for the leaderboard to go. Motion off: the last picture, still.
   Then today's card comes up as it is (the card's opening waits: components/Opening.tsx OpeningHold). */
import { createElement, useLayoutEffect, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Mascot, MascotPicks, mascotOf, useMascotPicks } from "./Mascot";
import { cuePlay, mcPlay } from "@/lib/mcVoice";
import { playSound } from "@/lib/sound";
import { MC_MADE } from "@/lib/mcMade";
import { useShowOn } from "@/lib/showHold";

export const SD_MS = 5000;
export type SdTeam = { name: string; color: string; score: number };

/* true while the standoff is on: from the card first coming up, once a night on this screen; gone the moment the card
   gives way (Start tapped on a phone meanwhile) */
export function useStandoff(id: string | null | undefined, on: boolean) {
  const [show, setShow] = useState(false);
  useLayoutEffect(() => {
    if (!on || !id) { setShow(false); return; }
    const key = "qmb-sd:" + id;
    let seen = false;
    /* (kept 20 minutes: a reload on the card doesn't play it again, another night in the same room does) */
    try { const v = Number(sessionStorage.getItem(key)); seen = v > 0 && Date.now() - v < 20 * 60000; if (!seen) sessionStorage.setItem(key, String(Date.now())); } catch { /* fine: it plays */ }
    if (seen) return;
    setShow(true);
    const t = setTimeout(() => setShow(false), SD_MS);
    return () => clearTimeout(t);
  }, [on, id]);
  useShowOn("standoff", show);   // (never cut short: lib/showHold.ts; Start waits, 2 Dec)
  return show;
}

/* the MC's line, by how many are tied (a line not made yet is skipped) */
const townLine = (k: number) => (k <= 2 ? "mc-town-both" : k === 3 ? "mc-town-three" : "mc-town-all");
/* the moment they fire: the muzzle flashes (app/globals.css, .sdo .bzt and .cyl, 2.98 s) */
export const SD_FIRE = 2.98;
function useStandoffSound(k: number, on = true) {
  /* (its music, the owner's pick A, 2 Dec, from the start; the game's sudden-death line waits for the standoff to end,
     components/McVoice.tsx; the shot as they fire, the cartoon revolver, s-shot: the owner, 2 Dec night) */
  useLayoutEffect(() => { if (!on) return; cuePlay("standoff"); playSound("shot", SD_FIRE); const id = townLine(k); if (MC_MADE[id]) mcPlay([id], 200); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
}

/* ---- the drawing: sizes in cqw of the screen it fills (a TV is 56.25cqw tall); every spot worked out here ---- */
const r2 = (v: number) => +v.toFixed(2);
const hgt = (w: number) => (w * 128) / 112;                  // a mascot's box is 112 x 128 (its viewBox)
function shade(hex: string, f: number) {
  const n = parseInt(hex.replace("#", ""), 16); if (!Number.isFinite(n)) return hex;
  const m = (c: number) => Math.round(c * (1 + f));
  return `rgb(${m(n >> 16)},${m((n >> 8) & 255)},${m(n & 255)})`;
}
/* a cowboy hat, in the mascot's own coordinates, its brim at y = b (each body's brim height, by mascot) */
const BRIM = [27, 25, 33, 24, 16, 21, 31, 26];
const hat = (b: number) => `<g class="hat"><path d="M35 ${b} C34 ${b - 19} 41 ${b - 19} 50 ${b - 14} C59 ${b - 19} 66 ${b - 19} 65 ${b} Z" fill="#8f5d2c"/><path d="M35.4 ${b - 6} H64.6 V${b - 2.4} H35.4 Z" fill="#3b2412"/>`
  + `<path d="M13 ${b - 3} C20 ${b + 7} 80 ${b + 7} 87 ${b - 3} C80 ${b + 1} 70 ${b + 1} 50 ${b + 1} C30 ${b + 1} 20 ${b + 1} 13 ${b - 3} Z" fill="#6e4520"/></g>`;
/* its right arm, redrawn holding a revolver: drawn pointing at the other team, then turned 80 degrees down to hang at
   the hip; the draw turns it back up. The muzzle ends at about 124.5,57 (the flash's lines start there) */
const GUN = '<g transform="translate(98 64) scale(.8)">'
  + '<path d="M-2 -5 L6 -5 L4.5 3 C3.5 7.5 1.5 10.5 -2 11.5 Q-6.5 12.5 -7.5 9.5 C-6.8 4.5 -4.5 0 -2 -5 Z" fill="#9b6430" stroke="#4a2a12" stroke-width="1.1"/>'
  + '<path d="M-3.2 6 C-3.5 7.5 -4.3 9 -5.3 9.8" fill="none" stroke="#c48a4c" stroke-width=".9" stroke-linecap="round"/>'
  + '<path d="M-1 -10 L-5.5 -14 L-3.6 -15.4 L2.5 -10.5 Z" fill="#2c303c"/>'
  + '<path d="M6 -3 Q6 3.5 10.5 3.5 Q14 3.5 14 -3" fill="none" stroke="#2c303c" stroke-width="1.5"/>'
  + '<path d="M-2.5 -10.5 H14.5 V-3 H6 V-5 H-2.5 Z" fill="#3c4150" stroke="#23262f" stroke-width=".8"/>'
  + '<rect x="15" y="-11.2" width="18.5" height="4.2" rx=".8" fill="#4b5162" stroke="#23262f" stroke-width=".8"/>'
  + '<rect x="15" y="-7.2" width="12.5" height="2.3" rx=".7" fill="#373b48" stroke="#23262f" stroke-width=".6"/>'
  + '<path d="M30.5 -11.2 L31.6 -13.6 L32.8 -11.2 Z" fill="#2c303c"/>'
  + '<rect class="cyl" x="16" y="-10.4" width="16" height="1.1" rx=".5" fill="#9aa1b3"/>'
  + '<rect x="3" y="-12.6" width="11.5" height="10" rx="2.2" fill="#727a8d" stroke="#23262f" stroke-width=".8"/>'
  + '<path d="M4.2 -9.4 H13.3 M4.2 -6 H13.3" stroke="#474d5d" stroke-width="1.1" stroke-linecap="round"/>'
  + '<rect x="4.5" y="-11.8" width="8.5" height="1.2" rx=".6" fill="#aab1c2"/></g>';
const gunArm = (dk: string) => `<g class="garm"><g transform="rotate(80 84 64)"><ellipse cx="91.5" cy="64" rx="10.5" ry="6" fill="${dk}"/>${GUN}`
  + `<ellipse cx="98.6" cy="62.2" rx="4.6" ry="4.2" fill="${dk}"/><ellipse cx="103.6" cy="63.4" rx="2.4" ry="1.3" fill="${dk}"/></g></g>`
  + '<g class="bzt" stroke="#ffe58a" stroke-width="2.6" stroke-linecap="round"><line x1="133" y1="57" x2="143" y2="57"/><line x1="131" y1="49" x2="138" y2="41"/><line x1="131" y1="65" x2="138" y2="73"/><line x1="125" y1="45" x2="126" y2="35"/><line x1="125" y1="69" x2="126" y2="79"/></g>';
/* a split-rail ranch fence, drawn to its own size (w x h, in cqw) */
const range = (a: number, b: number) => Array.from({ length: Math.max(0, b - a) }, (_, j) => a + j);
function fence(w: number, h: number, id: string) {
  const W = w * 10, Hh = h * 10, pw = Hh * 0.15, ov = pw * 0.55, gaps = Math.max(2, Math.round((W - 2 * ov) / (Hh * 1.35)));
  const step = (W - 2 * ov - pw) / gaps, rails = [[0.1, 0.24], [0.54, 0.24]];
  const posts = range(0, gaps + 1).map((j) => {
    const x = ov + j * step, cut = Hh * (j % 2 ? 0.05 : 0.03), up = j % 3 === 1 ? Hh * 0.02 : 0;
    return `<path d="M${r2(x)} ${r2(cut + up)} L${r2(x + pw)} ${r2(up)} V${Hh} H${r2(x)} Z" fill="url(#${id}p)" stroke="#2e1a0d" stroke-width="${r2(pw * 0.06)}"/>`
      + `<path d="M${r2(x + pw * 0.3)} ${r2(Hh * 0.08 + up)} V${r2(Hh * 0.95)} M${r2(x + pw * 0.66)} ${r2(Hh * 0.12 + up)} V${r2(Hh * 0.9)}" stroke="#3d2412" stroke-width="${r2(pw * 0.05)}" opacity=".6"/>`
      + rails.map(([y, t]) => `<rect x="${r2(x)}" y="${r2((y + t) * Hh)}" width="${r2(pw)}" height="${r2(Hh * 0.05)}" fill="#1e1009" opacity=".45"/>`).join("");
  }).join("");
  const rl = rails.map(([y, t], k) => {
    const y0 = y * Hh, th = t * Hh, sag = k ? -Hh * 0.008 : Hh * 0.01;
    const grain = [0.32, 0.6, 0.8].map((f, g) => `<path d="M${r2(th * 0.4)} ${r2(y0 + th * f)} ${range(1, 7).map((q) => `Q${r2((q - 0.5) * W / 6)} ${r2(y0 + th * f + ((q + g) % 2) * th * 0.1 - th * 0.05)} ${r2(q * W / 6 - (q === 6 ? th * 0.4 : 0))} ${r2(y0 + th * f)}`).join(" ")}" fill="none" stroke="#4e2d15" stroke-width="${r2(th * 0.045)}" opacity=".55"/>`).join("");
    const knots = [0.27, 0.71].map((f, g) => `<ellipse cx="${r2(W * f + g * step * 0.3 + k * step * 0.4)}" cy="${r2(y0 + th * 0.5)}" rx="${r2(th * 0.2)}" ry="${r2(th * 0.1)}" fill="none" stroke="#4a2a14" stroke-width="${r2(th * 0.05)}"/>`).join("");
    const nails = range(0, gaps + 1).map((j) => `<circle cx="${r2(ov + j * step + pw / 2)}" cy="${r2(y0 + th / 2)}" r="${r2(th * 0.07)}" fill="#24150c"/>`).join("");
    return `<path d="M0 ${r2(y0)} Q${W / 2} ${r2(y0 + sag)} ${W} ${r2(y0)} V${r2(y0 + th)} Q${W / 2} ${r2(y0 + th + sag)} 0 ${r2(y0 + th)} Z" fill="url(#${id}r)" stroke="#2e1a0d" stroke-width="${r2(th * 0.05)}"/>`
      + grain + knots + nails
      + `<ellipse cx="${r2(th * 0.06)}" cy="${r2(y0 + th / 2)}" rx="${r2(th * 0.06)}" ry="${r2(th * 0.47)}" fill="#c08a54"/><ellipse cx="${r2(W - th * 0.06)}" cy="${r2(y0 + th / 2)}" rx="${r2(th * 0.06)}" ry="${r2(th * 0.47)}" fill="#c08a54"/>`;
  }).join("");
  return `<svg viewBox="0 0 ${W} ${Hh}" preserveAspectRatio="none"><defs><linearGradient id="${id}p" x1="0" x2="1"><stop offset="0" stop-color="#5a3519"/><stop offset=".45" stop-color="#7d4c26"/><stop offset="1" stop-color="#4a2a13"/></linearGradient>`
    + `<linearGradient id="${id}r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b07a44"/><stop offset=".35" stop-color="#8f5a2e"/><stop offset="1" stop-color="#5e3519"/></linearGradient></defs>${posts}${rl}</svg>`;
}
const WEED = '<svg viewBox="-50 -50 100 100"><g fill="none" stroke="#c49a5c" stroke-width="5" stroke-linecap="round"><circle r="40" stroke-dasharray="38 12"/><ellipse rx="40" ry="20" transform="rotate(30)"/><ellipse rx="38" ry="17" transform="rotate(-42)"/><ellipse rx="20" ry="37" transform="rotate(12)"/><path d="M-30 12 Q0 -30 30 6 M-18 -26 Q12 0 -6 34"/></g></svg>';
const CACTUS = '<svg viewBox="0 0 40 60"><path d="M16 60 V12 a4 4 0 0 1 8 0 V60 Z M16 35 H9 a3 3 0 0 1 -3 -3 V21 a3 3 0 0 1 6 0 V29 h4 Z M24 29 h6 V17 a3 3 0 0 1 6 0 V32 a3 3 0 0 1 -3 3 H24 Z" fill="#3a1830"/></svg>';
const MESA = '<svg viewBox="0 0 100 10" preserveAspectRatio="none"><path d="M0 10 V4 H6 L8 2 H18 L21 6 H26 L28 10 Z M64 10 L67 5 H72 L74 1.5 H88 L90 4 H95 L97 7 H100 V10 Z" fill="#4a2244"/></svg>';
/* a few lines of SVG as React's own elements (in a mascot's body: kept across a re-render, so its moves carry on) */
const camel = (a: string) => (a === "class" ? "className" : a.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase()));
function svgEls(html: string): ReactNode[] {
  const root: ReactNode[] = [], stack: { kids: ReactNode[]; tag: string; props: Record<string, string> }[] = [];
  const re = /<(\/?)(\w+)([^>]*?)(\/?)>/g; let m: RegExpExecArray | null, n = 0;
  while ((m = re.exec(html))) {
    const [, close, tag, attrs, self] = m, here = stack.length ? stack[stack.length - 1].kids : root;
    if (close) { const top = stack.pop()!; (stack.length ? stack[stack.length - 1].kids : root).push(createElement(top.tag, { ...top.props, key: n++ }, ...top.kids)); continue; }
    const props: Record<string, string> = {}; for (const a of attrs.matchAll(/([\w-]+)="([^"]*)"/g)) props[camel(a[1])] = a[2];
    if (self) here.push(createElement(tag, { ...props, key: n++ })); else stack.push({ tag, props, kids: [] });
  }
  return root;
}
const svg = (html: string, className?: string, style?: CSSProperties, key?: string | number) => <div key={key} className={className} style={style} dangerouslySetInnerHTML={{ __html: html }} />;

type Spot = { t: number; x: number; y: number; w: number; mir: boolean; far: boolean; z: number };
/* where everyone stands: k tied of n teams on a screen H cqw tall (tall: a phone held upright) */
function layout(tied: number[], others: number[], H: number, tall: boolean) {
  const k = tied.length, m = others.length, odd = k % 2 === 1 && k > 1, pairs = Math.floor(k / 2), per = pairs;
  if (tall) {
    const f = H / 216.67, hz = H * 0.545, ground = H - hz, farY = ground * 0.933;
    const X = [22, 36, 12, 38], W = k <= 3 ? [33] : [33, 26, 21, 17], Y = [0, 0.4, 0.7, 0.9];
    const spots: Spot[] = tied.map((t, j) => {
      if (odd && j === k - 1) return { t, x: 50, y: farY, w: 19, mir: false, far: true, z: 3 };
      const d = Math.floor(j / 2), side = j % 2, x = X[d];
      return { t, x: side ? 100 - x : x, y: 40 + (farY - 40) * Y[d], w: W[d] ?? 17, mir: side === 1, far: false, z: 8 - d };
    });
    const fw = 92, pw = m ? Math.min(19.5, (fw / m) * 1.02) : 0;
    return { s: 1, H, hz, ground, sun: 64, mesa: 9, cac: [[12, 10], [86, 8]], weed: [58, 14] as [number, number], spots, fence: m ? { l: 4, w: fw, h: 20 } : null,
      peeks: others.map((t, j) => ({ t, x: 4 + ((j + 0.5) / m) * fw, y: 15, w: pw })), bars: [42 * f, 150 * f] as [number, number], gap: 2.5, signTop: 28 * f };
  }
  /* (wide: the TV, a phone held sideways; a screen shorter than a TV draws everything a little smaller) */
  const s = Math.min(1, H / 56.25), hz = H * 0.64, ground = H - hz, ys = ground / 20.25;
  const front = m === 0 && k <= 3 ? { x: 14, y: 4, w: 18 } : { x: 13, y: 5, w: 15 };
  const X = [front.x, 24, 34, 42], W = [front.w, 12.5, 10.5, 9], Y = [front.y, 8.5, 11.5, 14];
  const spots: Spot[] = tied.map((t, j) => {
    if (odd && j === k - 1) return { t, x: 50, y: ground - 2.05 * ys, w: 8.6 * s, mir: false, far: true, z: 3 };
    const d = Math.floor(j / 2), side = j % 2, x = X[d];
    return { t, x: side ? 100 - x : x, y: Y[d] * ys, w: W[d] * s, mir: side === 1, far: false, z: 8 - d };
  });
  /* the fence between the inner pair; the others peeking over it */
  const inner = per >= 2 ? X[per - 1] + (W[per - 1] * s) / 2 + 2 : 22;
  const fl = inner, fw = 100 - 2 * inner, pw = m ? Math.min(8.5 * s, (fw / m) * 0.95) : 0;
  return { H, hz, ground, sun: 24, mesa: 4, cac: [[29, 7], [72, 5.5]], weed: [6 * ys, 10 * s] as [number, number], spots, fence: m ? { l: fl, w: fw, h: 7 * s } : null,
    peeks: others.map((t, j) => ({ t, x: fl + ((j + 0.5) / m) * fw, y: 4.4 * s, w: pw })), bars: [H * 0.16, H * 0.84] as [number, number], gap: 1.2, signTop: Math.max(H * 0.178, 9), s };
}

/* hold: the last picture, no fade (the screen check pictures it) */
export function Standoff({ teams, tied, phone, hold, H: Hin }: { teams: SdTeam[]; tied: number[]; phone?: boolean; hold?: boolean; H?: number }) {
  const picks = useMascotPicks(), n = teams.length;
  const H = Hin ?? (phone ? 216.67 : 56.25), tall = H > 100;
  const others = range(0, n).filter((t) => !tied.includes(t));
  const L = layout(tied, others, H, tall);
  const kind = (t: number) => mascotOf(picks, t);
  const msc = (t: number, wear?: ReactNode) => <Mascot kind={kind(t)} color={teams[t].color} size={0} delay={t * 0.21} wear={wear} />;
  const score = teams[tied[0]]?.score ?? 0;
  /* the close-up: each one's eyes in a strip, one column (two with more than 4 tied) */
  const k = tied.length, cols = k > 4 ? 2 : 1, rows = Math.ceil(k / cols), room = L.bars[1] - L.bars[0], sh = (room - L.gap * (rows + 1)) / rows;
  const colW = 100 / cols, bw = Math.min(sh * 4.6, colW * 0.96), bh = hgt(bw);
  return (
    <div className={"sdo" + (tall ? " tall" : "") + (hold ? " hold" : "")} style={{ ["--s" as string]: r2(L.s) } as CSSProperties} role="img" aria-label={`Sudden death. Tied at ${score} each. ${tied.map((t) => teams[t].name).join(", ")}`}>
      <div className="sky" style={{ height: L.hz + "cqw" }} />
      <div className="sun" style={{ width: L.sun + "cqw", left: 50 - L.sun / 2 + "cqw", top: L.hz - L.sun / 2 + "cqw" }} />
      {svg(MESA, "mesa", { bottom: r2(L.ground - 0.2) + "cqw", height: L.mesa + "cqw" })}
      <div className="ground" style={{ height: L.ground + "cqw" }} />
      {L.cac.map(([x, hc], i) => svg(CACTUS, "cac", { left: x + "cqw", bottom: r2(L.ground - hc * 0.12) + "cqw", width: r2(hc * 0.66) + "cqw" }, i))}
      {svg(WEED, "weed", { bottom: r2(L.weed[0]) + "cqw", width: r2(L.weed[1]) + "cqw" })}
      {/* the duelists: in pairs facing each other, an odd one far off in front of the sun */}
      {L.spots.map((p) => (
        <div key={p.t} className={"fg duel" + (p.far ? " far" : "")} style={{ ["--x" as string]: r2(p.x) + "cqw", ["--y" as string]: r2(p.y) + "cqw", ["--w" as string]: r2(p.w) + "cqw", zIndex: p.z } as CSSProperties}>
          <div className="sway"><div className={p.mir ? "mir" : undefined}>
            {msc(p.t, <g>{svgEls(hat(BRIM[kind(p.t) % 8]) + gunArm(shade(teams[p.t].color, -0.35)))}</g>)}
          </div></div>
        </div>))}
      {/* the rest, peeking over a fence in front */}
      {L.fence && svg(fence(L.fence.w, L.fence.h, "sdf" + n + k), "fence", { left: r2(L.fence.l) + "cqw", width: r2(L.fence.w) + "cqw", height: r2(L.fence.h) + "cqw" })}
      {L.peeks.map((p, j) => (
        <div key={p.t} className="fg pk" style={{ ["--x" as string]: r2(p.x) + "cqw", ["--y" as string]: r2(p.y) + "cqw", ["--w" as string]: r2(p.w) + "cqw", ["--dl" as string]: r2(j * 0.07) + "s" } as CSSProperties}>{msc(p.t)}</div>))}
      {/* the black bars and the eyes */}
      <i className="bar t" style={{ height: r2(L.bars[0]) + "cqw" }} /><i className="bar b" style={{ height: r2(H - L.bars[1]) + "cqw" }} />
      {L.spots.map((p, j) => { const row = Math.floor(j / cols), col = j % cols; return (
        <div key={"s" + p.t} className="strip" style={{ top: r2(L.bars[0] + L.gap + row * (sh + L.gap)) + "cqw", height: r2(sh) + "cqw", left: r2(col * colW) + "cqw", width: r2(colW) + "cqw", ["--dl" as string]: r2(1.25 + j * 0.12) + "s" } as CSSProperties}>
          <div className={"big" + (p.mir ? " mir" : "")} style={{ width: r2(bw) + "cqw", left: r2(colW / 2 - bw / 2) + "cqw", top: r2(sh / 2 - bh * 0.516) + "cqw" }}>{msc(p.t)}</div>
        </div>); })}
      {/* (no scores of its own along the top: the game's own score bar stays above it, 2 Dec, the owner) */}
      <div className="sign" style={{ top: r2(L.signTop) + "cqw" }}><i className="rope l" /><i className="rope r" /><b>{tall ? <>Sudden<br />death</> : "Sudden death"}</b><small>Tied at {score} each</small></div>
      <div className="flash" />
    </div>);
}

/* on the TV: over the stage, under its score bar (the game's own, 2 teams or 3-8: never covered, as the Comeback's
   montage: 2 Dec, the owner) */
export function StandoffTv({ teams, tied, hold }: { teams: SdTeam[]; tied: number[]; hold?: boolean }) {
  const [at, setAt] = useState<{ el: HTMLElement; top: number; H: number } | null>(null);
  const [anchor, setAnchor] = useState<HTMLSpanElement | null>(null);
  useLayoutEffect(() => {
    const st = anchor?.closest(".tv-stage") as HTMLElement | null; if (!st) return;
    const bar = st.querySelector<HTMLElement>(".hud"), r = st.getBoundingClientRect(), k = r.height / 720 || 1;
    const top = bar ? Math.max(0, Math.floor((bar.getBoundingClientRect().bottom - r.top) / k)) : 0;
    setAt({ el: st, top, H: ((720 - top) / 1280) * 100 });
  }, [anchor]);
  useStandoffSound(tied.length, !hold);
  return <span ref={setAnchor} hidden>{at && createPortal(<div className="sdo-tv" style={{ top: at.top }}><Standoff teams={teams} tied={tied} H={at.H} hold={hold} /></div>, at.el)}</span>;
}
/* on a phone with no TV: the whole screen under the phone's own score bar (held sideways, beside its column), drawn to
   that shape (the sound only on the phone running the game) */
export function StandoffPhone({ id, on, teams, tied, picks }: { id: string | null; on: boolean; teams: SdTeam[]; tied: number[]; picks?: Parameters<typeof MascotPicks>[0]["value"] }) {
  const show = useStandoff(id, on);
  return show && tied.length > 1 ? <MascotPicks value={picks}><StandoffPhoneShow teams={teams} tied={tied} /></MascotPicks> : null;
}
export function StandoffPhoneShow({ teams, tied, hold }: { teams: SdTeam[]; tied: number[]; hold?: boolean }) {
  const box = useBelowBar();
  useStandoffSound(tied.length, !hold);
  return <div className="sdo-ph" style={{ top: box.top, left: box.left }}><Standoff teams={teams} tied={tied} phone H={box.H} hold={hold} /></div>;
}
/* the part of the phone under its score bar (upright), or beside the column it's in (held sideways): where it starts,
   and its height in cqw of its own width (100) */
function useBelowBar() {
  const get = () => {
    if (typeof window === "undefined") return { top: 0, left: 0, H: 216.67 };
    const W = window.innerWidth, Hh = window.innerHeight, bar = document.querySelector<HTMLElement>(".hud")?.getBoundingClientRect();
    const side = !!bar && bar.width > 0 && bar.right < W * 0.6;
    const top = bar && bar.height > 0 && !side ? Math.max(0, Math.round(bar.bottom + 4)) : 0, left = side ? Math.round(bar!.right + 8) : 0;
    /* (too little room left under it, a bar across a phone held sideways: the whole screen, so nothing is cut off) */
    if (!side && (Hh - top) / Math.max(1, W) * 100 < 45) return { top: 0, left: 0, H: (Hh / Math.max(1, W)) * 100 };
    return { top, left, H: ((Hh - top) / Math.max(1, W - left)) * 100 };
  };
  const [box, setBox] = useState(get);
  useLayoutEffect(() => { const on = () => setBox(get()); on(); window.addEventListener("resize", on); return () => window.removeEventListener("resize", on); }, []);
  return box;
}
