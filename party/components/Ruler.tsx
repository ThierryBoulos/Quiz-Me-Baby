"use client";
/* Closest To Wins: the ruler, for two teams or for eight. The answer's gold marker in the middle; a guess under
   the answer sits to its left, over it to its right, the farthest one near the end. Each guess is a dot on the
   track with a card on a lane above or below it, joined by a line; then a band in the team's colour runs from the
   answer out to the dot: the longer the band, the further off. A team that sent nothing sits on the line too,
   at the far right end, past the last tick ("off the scale"), side by side when there are several: a hollow dot and a card that says No answer.
   Two teams: A's card above, B's below, as the two-team TV always drew it. More: the cards are packed on two
   lanes a side, as near their dot as the others let them, a size smaller, and the dots carry the team's letter. */
import { Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { motionOff } from "./Marquee";
import { offBy, showNum } from "@/lib/game";
import { d } from "./TvBits";
import { Mascot, mascotOf, useMascotPicks } from "./Mascot";

/* pts: what the guess pays (more than two teams: points by place), shown at the end of its card */
export type RulerTeam = { name: string; color: string; letter?: string; guess: number | null; win: boolean; pts?: number };
const GAP = 10;

/* scale: a game's points instead of guesses (the many-teams Closest To Wins result, 30 Oct): the line runs from 0 on
   the left to the best score on the right, each team's dot at its points, the band from 0 out to it; no answer
   marker, no "off by"; the winner's card carries the trophy, pts what its place pays the night. The gold ruler (the
   owner's pick, 14 Nov): the line a gold measuring rule, its numbers along it, the winner's card pulsing gold */
/* after (seconds): the answer last (Closest To Wins' reveal, 28 Nov): the guesses' cards drop first, lowest to highest so
   their order gives nothing away; the gold mark, the bands, "off by", the trophy and the points only after that */
export function Ruler({ teams, ans, width, scale, after }: { teams: RulerTeam[]; ans: number; width?: number; scale?: boolean; after?: number }) {
  const [shown, setShown] = useState(after == null);
  const picks = useMascotPicks(), many = teams.length > 4, pair = teams.length === 2;
  useEffect(() => {
    if (after == null) return;
    if (motionOff()) { setShown(true); return; }
    const t = window.setTimeout(() => setShown(true), after * 1000); return () => clearTimeout(t);
  }, [after]);
  const two = teams.length <= 2 && !scale, W = width ?? (two ? 1040 : 1120);
  const best = Math.max(1, ...teams.map((t) => t.guess ?? 0)), x0 = W * 0.04;
  /* the scale: the farthest guess sits 42% (two teams) or 40% out from the middle; no answer at 97% */
  const far = Math.max(0, ...teams.map((t) => (t.guess == null ? 0 : Math.abs(t.guess - ans))));
  /* no answer: the hatched end of the track, wide enough for each of them side by side; the scale stops short of it */
  const nones = teams.map((t, i) => (t.guess == null ? i : -1)).filter((i) => i >= 0), none = nones.length > 0;
  const zone = Math.max(W * 0.06, nones.length * 16 + 22);
  const span = Math.min(two ? 42 : 40, ((W / 2 - zone - 24) / W) * 100);
  const xOf = (t: RulerTeam) => {
    if (scale) return x0 + ((t.guess ?? 0) / best) * W * 0.9;
    if (t.guess == null) { const j = nones.indexOf(teams.indexOf(t)); return W - zone / 2 + (j - (nones.length - 1) / 2) * 16; }
    return (W * (!far ? 50 : 50 + ((t.guess - ans) / far) * span)) / 100;
  };
  /* the order they drop in: the farthest first, the nearest last; no answer before them all */
  const order = useMemo(() => teams.map((_, i) => i).sort((a, b) => {
    if (scale) return (teams[a].guess ?? 0) - (teams[b].guess ?? 0) || b - a;     /* the lowest first, the winner last */
    if (after != null) return (teams[a].guess ?? Infinity) - (teams[b].guess ?? Infinity) || a - b;   /* the answer last: lowest first */
    const da = teams[a].guess == null ? Infinity : Math.abs(teams[a].guess! - ans), db = teams[b].guess == null ? Infinity : Math.abs(teams[b].guess! - ans);
    return db - da || a - b; }), [teams, ans, scale, after]);
  const drop = (i: number) => order.indexOf(i);

  /* the cards are measured, then packed (before the first paint, so nothing jumps) */
  const refs = useRef<(HTMLDivElement | null)[]>([]);
  const [box, setBox] = useState<{ w: number[]; h: number }>({ w: teams.map(() => two ? 300 : 210), h: two ? 54 : 40 });
  const sig = teams.map((t) => `${t.name}|${t.guess}|${t.win}|${t.pts}`).join(",");
  /* the race's progress, 0 to 1 (scale only): a beat, then two seconds, fast off the line and easing in */
  const [p, setP] = useState(scale ? 0 : 1);
  useEffect(() => {
    if (!scale) return;
    if (motionOff()) { setP(1); return; }
    let raf = 0; const t0 = performance.now() + 500, D = 2000;
    const tick = (now: number) => { const k = Math.min(1, Math.max(0, (now - t0) / D)); setP(1 - Math.pow(1 - k, 3)); if (k < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf);
  }, [scale, sig]);
  useLayoutEffect(() => {
    const w = teams.map((_, i) => refs.current[i]?.offsetWidth || 210), h = Math.max(...teams.map((_, i) => refs.current[i]?.offsetHeight || 40));
    setBox((b) => (b.h === h && b.w.join() === w.join() ? b : { w, h }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sig, W]);

  /* (the gold ruler: a little more room between the line and the cards, for its numbers under it) */
  const CH = box.h, G = two ? 42 : scale ? 50 : 36;
  const lay = useMemo(() => {
    /* lanes: 0 above, 1 below (and with more teams 2 above that, 3 below that) */
    const place = (lanes: number) => {
      const right = Array(lanes).fill(-Infinity), at: { x: number; lane: number }[] = teams.map(() => ({ x: 0, lane: 0 }));
      let worst = 0;
      const byX = teams.map((_, i) => i).sort((a, b) => xOf(teams[a]) - xOf(teams[b]) || a - b);
      for (const i of byX) {
        const w = box.w[i], want = Math.min(Math.max(xOf(teams[i]) - w / 2, 0), W - w);
        let best = 0, cost = Infinity, bx = want;
        for (let l = 0; l < lanes; l++) {
          if (two && l !== i) continue;   /* two teams: A above, B below, always */
          const x = Math.max(want, right[l] + GAP), c = x - want + (x + w > W ? 1e6 : 0) + (l >= 2 ? 24 : 0);
          if (c < cost) { cost = c; best = l; bx = x; }
        }
        at[i] = { x: bx, lane: best }; right[best] = bx + w; worst = Math.max(worst, bx - want);
      }
      /* anything pushed past the right end comes back, pushing its neighbours on that lane back too */
      for (let l = 0; l < lanes; l++) {
        let lim = W;
        for (const i of byX.filter((j) => at[j].lane === l).reverse()) { if (at[i].x + box.w[i] > lim) at[i].x = lim - box.w[i]; lim = at[i].x - GAP; }
      }
      return { at, worst };
    };
    if (two) return { ...place(2), lanes: 2 };
    const one = place(2);
    return one.worst <= 60 ? { ...one, lanes: 2 } : { ...place(4), lanes: 4 };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sig, box, W]);

  const deep = lay.lanes > 2;
  const top = (two ? 8 : 4) + (deep ? CH + GAP : 0);              /* where lane 0's card starts */
  const TY = top + CH + G;                                           /* the track's middle */
  const H = TY * 2;
  const th = two ? 14 : 8 + 3 * teams.length;                       /* the track: thicker with a band for each */
  const cardTop = (lane: number) => (lane === 0 ? TY - G - CH : lane === 1 ? TY + G : lane === 2 ? TY - G - 2 * CH - GAP : TY + G + CH + GAP);
  const bandTop = (i: number) => (two ? TY - th / 2 + i * 7 : TY - th / 2 + 4 + i * 3);
  const bandH = two ? 7 : 3;
  /* where a team is drawn: its dot, its card and the line between. The race (scale): every team sets off from the
     left end at once and runs to its points, its card and number with it, the band filling behind it */
  const at = (t: RulerTeam) => (scale ? x0 + (xOf(t) - x0) * p : xOf(t));
  /* the gold ruler's numbers: 0 to the best score, in steps that leave them room */
  const step = best > 24 ? 10 : best > 12 ? 5 : best > 6 ? 2 : 1;
  const marks = scale ? Array.from({ length: Math.floor(best / step) + 1 }, (_, j) => j * step) : [];
  const geo = (t: RulerTeam, i: number) => {
    const x = at(t), a = lay.at[i], w = box.w[i], ct = cardTop(a.lane), up = a.lane % 2 === 0;
    const cx = scale ? Math.max(0, x0 - w / 2) + (a.x - Math.max(0, x0 - w / 2)) * p : a.x;
    return { x, ct, up, cx, lx: Math.min(Math.max(x, cx + 16), cx + w - 16), ly: up ? ct + CH : ct, dy: up ? TY - 12 : TY + 12 };
  };

  return (
    <div className={"ruler relative" + (scale ? " gold" : "")} style={{ width: W, height: H, ["--beat" as string]: ".15s" }} aria-label={(scale ? "Points this game: " : `The answer, ${showNum(ans)}: `) + teams.map((t) => `${t.name} ${t.guess == null ? "no answer" : showNum(t.guess)}`).join(", ")}>
      <div className="ruler-track" style={{ top: TY - th / 2, height: th, borderRadius: th / 2 }}><span className="ruler-ticks" style={none ? { right: zone } : undefined} /></div>
      {none && <div className="ruler-off" style={{ top: TY - th / 2, height: th, width: zone }} aria-hidden />}
      {marks.map((v) => { const x = x0 + (v / best) * W * 0.9; return (
        <Fragment key={"m" + v}><span className="ruler-mark" style={{ left: x - 1, top: TY - th / 2, height: th }} aria-hidden />
          <span className="ruler-num display" style={{ left: x, top: TY + th / 2 + 5, animationDelay: 0.1 + v * 0.01 + "s" }} aria-hidden>{v}</span></Fragment>); })}
      {shown && teams.map((t, i) => { if (t.guess == null) return null; const x = at(t), mid = scale ? x0 : W / 2; return (
        <div key={"b" + i} className="ruler-band" style={{ top: bandTop(i), height: bandH, left: Math.min(x, mid), width: Math.abs(x - mid), background: t.color, transformOrigin: x < mid ? "right" : "left", ...d(0.5 + drop(i) * (two ? 0.12 : 0.07)), ...(scale ? { animation: "none" } : {}) }} />); })}
      {!scale && shown && <div className={"ruler-mid" + (after != null ? " drop-in" : "")} style={{ top: TY - th / 2 - 14, height: th + 28 }}>{two && <span className="lbl" style={{ top: th + 34 }}>answer</span>}</div>}
      {/* the lines first, every card over them (the owner: no line across another team's card) */}
      {teams.map((t, i) => { const g = geo(t, i); return (
        <div key={"l" + i} className="ruler-grp" style={{ ["--drop" as string]: g.up ? "-36px" : "36px", ...d(0.12 + drop(i) * (two ? 0.14 : 0.1)) }} aria-hidden>
          <svg className="absolute inset-0 pointer-events-none" width={W} height={H}><line x1={g.x} y1={g.dy} x2={g.lx} y2={g.ly} stroke={t.color} strokeWidth={2} strokeOpacity={0.8} strokeDasharray={t.guess == null ? "4 4" : undefined} /></svg>
        </div>); })}
      {teams.map((t, i) => {
        const g = geo(t, i), off = t.guess == null ? null : offBy(t.guess, ans);
        return (
          <div key={i} className={"ruler-grp" + (t.win && shown ? " win" : "") + (t.guess == null ? " none" : "")} style={{ ["--c" as string]: t.color, ["--drop" as string]: g.up ? "-36px" : "36px", ...d(0.12 + drop(i) * (two ? 0.14 : 0.1)) }}>
            <span className="ruler-dot" style={{ left: g.x - 12, top: TY - 12 }}>{!two && !pair && t.letter}</span>
            <div ref={(el) => { refs.current[i] = el; }} className={"card-l " + (two ? "" : "sm")} style={{ left: g.cx, top: g.ct }}>
              {/* who it is (29 Nov, the owner): 2 teams, the mascot and the name; 3 or 4, the letter and the name; 5 or more,
                  the mascot and the letter, no name (people can't tell the colours apart, and 8 names crowd the line).
                  The mascot cheers on the card that takes it, once the answer is in */}
              {(two || pair || many) && <Mascot kind={mascotOf(picks, i)} color={t.color} mood={shown && t.win && p >= 1 ? "right" : "idle"} size={two ? 34 : 26} delay={i * 0.37} className="card-msc" />}
              {!two && !pair && t.letter && <span className="dot ltr card-ltr" style={{ background: t.color, width: 22, height: 22, fontSize: 13 }}>{t.letter}</span>}
              {!many && <span className="nm" style={{ color: t.color }}><bdi>{t.name}</bdi></span>}
              {/* who takes it, at a glance, however bunched the cards are (the race: once it's run) */}
              {/* (the race: the number counts up; the trophy and the +points keep their room and show at the finish,
                  so the cards, measured at the start, never grow into each other) */}
              {t.win && <span className={"trophy" + (after != null ? " pop-in" : "")} role="img" aria-label="takes it" style={p < 1 || !shown ? { visibility: "hidden" } : undefined}>🏆</span>}
              {t.guess == null ? <span className="off">no answer</span> : <><span className="v display text-right" style={scale ? { minWidth: showNum(t.guess).length + "ch" } : undefined}>{showNum(scale ? Math.round(t.guess * p) : t.guess)}</span>{!scale && <span className={"off" + (after != null ? " pop-in" : "")} style={shown ? undefined : { visibility: "hidden" }}>{off === 0 ? "spot on!" : "off by " + showNum(off!)}</span>}</>}
              {t.pts != null && t.guess != null && <span data-gain-src={t.pts > 0 ? i : undefined} className={"pts display" + (after != null ? " pop-in" : "")} style={p < 1 || !shown ? { visibility: "hidden" } : undefined}>+{t.pts}</span>}
            </div>
          </div>); })}
    </div>);
}
