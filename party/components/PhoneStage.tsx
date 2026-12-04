"use client";
/* NO TV, THE TV'S MOMENTS ON EVERY PHONE (30 Nov, the owner's picks: "similarly to if it was a TV, I want this to be very
   lively"). With no TV in the room, every phone gets, over its screen, touching nothing:
   - nobody gets it: the tumbleweed rolls across the bottom;
   - everybody gets it: the spotlights and the confetti;
   - a steal (2 teams): the thief in a burglar's mask runs off with the star, quicker than on the TV ("make it short");
   - the end of a game: that game's celebration march, across the bottom;
   - a team locks in: its mascot peeks up over the question (PhonePeeks, in the question's own place);
   - your team scores: its "+N" flies up into your score at the top with your mascot riding it (PhoneRide);
   - a game opens: the TV's red curtains part (a mini-game), the two spotlights sweep in (a round of questions), shorter,
     over the phone from under its top bar (PhoneOpening; the owner: "Yes, show me a version").
   The moments are the TV's own (components/Moments.tsx, MascotParade): they're drawn on a see-through copy of the TV's
   1280 by 720 stage, fixed to the bottom of the phone, a little bigger than the phone's width (its far edges just off
   the screen). With a TV in the room, none of this (the TV plays them), except ride the points and the peeks, which
   play with a TV too (1 Dec, the owner: "1, 2, and 5"; components/NoTv.tsx, usePhoneMoments). Motion off: none of it. */
import { useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { MyTeam } from "./PhoneMascot";
import { createPortal } from "react-dom";
import { useNoTv, usePhoneMoments } from "./NoTv";
import { motionOff } from "./Marquee";
import { OpeningHold } from "./Opening";
import { useShowsClear } from "@/lib/showHold";
import { titleSound } from "@/lib/sound";
import { Mascot, MascotParade, mascotOf, useMascot, useMascotPicks } from "./Mascot";
import { MomentLayer, type Moment } from "./Moments";
import { withThemes } from "./gameCheers";
import { MANY_COLORS } from "@/lib/many/logic";
import { sktPlan } from "@/lib/stakesTable";
import { fgsPlan } from "@/lib/flagNight";
import { apPlan } from "@/lib/airportNight";
import { glPlan } from "@/lib/galleryNight";
import { pnPlan } from "@/lib/pinNight";
import { mapOfMany, mapOfTwo, mxSecs } from "@/lib/mapNight";
import { fortuneOfMany, fortuneOfTwo, ftSecs } from "@/lib/fortuneTent";
import { dpPlan } from "@/lib/dartsPub";
import { foolOfMany, foolOfTwo, irSecs } from "@/lib/interrogation";
import { ahPlan, auctionOfTwo } from "@/lib/auctionHouse";
import { battleOfTwo, psSecs } from "@/lib/pirateShip";
import { highNoonOfMany, highNoonOfTwo, hnSecs } from "@/lib/highNoon";
import { qzsPlan } from "@/lib/quizShow";
import { electionOfMany, electionOfTwo, elPlan } from "@/lib/electionNight";
import type { Pub } from "@/lib/game";
import type { PubMany } from "@/lib/many/view";
import { Dot } from "./many/PartsMany";
import { gameOf2 } from "./TvGame";

/* the stage, as wide as 2.2 phones (the middle of the TV's stage across the screen, so the mascots are a good size), at
   the bottom; the confetti's cannons are in the stage's corners, so that one is drawn smaller, to fit the phone's width */
export function PhoneStage({ children }: { children: ReactNode }) {
  const noTv = useNoTv(), [s, setS] = useState(0), [off, setOff] = useState(true), [beamTop, setBeamTop] = useState(-80);
  useEffect(() => {
    setOff(motionOff());
    /* (the spotlights hang from just under the phone's header, not from the middle of the screen: 30 Nov, the owner) */
    const fit = () => { const k = Math.min((window.innerWidth * 2.2) / 1280, window.innerHeight / 720); setS(k);
      /* (below the header, the scores and the game's line, the phone's top part: 30 Nov, the owner; held sideways that part
         is a column on the left, so just under the header) */
      const side = document.querySelector(".screen .side")?.getBoundingClientRect();
      const h = side && side.height < window.innerHeight * 0.6 ? side.bottom : document.querySelector("main header, header")?.getBoundingClientRect().bottom ?? 0;
      setBeamTop(Math.round((h + 6 - (window.innerHeight - 720 * k)) / k)); };
    fit(); window.addEventListener("resize", fit); return () => window.removeEventListener("resize", fit);
  }, []);
  if (!noTv || off || !s || typeof document === "undefined") return null;
  return createPortal(<div className="phone-stage-wrap" aria-hidden><div className="tv-stage phone-stage" style={{ transform: `translateX(-50%) scale(${s})`, ["--beam-top" as string]: `${beamTop}px` } as React.CSSProperties}>{children}</div></div>, document.body);
}

/* ---- 2 teams ---- */
const SUMMARY2 = (sc: string) => /Summary$/.test(sc) || sc === "auctionResult";
/* the TV's moment at an answer or a reveal (components/TvGame.tsx, the same rules) */
export function moment2(pub: Pub, k0: number, k1: number): Moment | null {
  if ((pub.screen === "answer" || pub.screen === "suddenMiss") && pub.result) return pub.result.by == null ? { k: "none" }
    : pub.result.stolen ? { k: "steal", thief: { kind: pub.result.by ? k1 : k0, color: MANY_COLORS[pub.result.by] }, victim: { kind: pub.result.by ? k0 : k1, color: MANY_COLORS[1 - pub.result.by] } } : null;
  if (/Reveal$/.test(pub.screen) && pub.screen !== "majorityReveal" && pub.screen !== "foolReveal") return pub.reveal?.w === "none" ? { k: "none" } : pub.reveal?.w === "tie" ? { k: "all" } : null;
  return null;
}
export function PhoneMoments2({ pub }: { pub: Pub }) {
  const k0 = useMascot(0), k1 = useMascot(1), key = pub.screen + pub.r + (pub.turn ?? "") + (pub.qid ?? "");
  const m = pub.paused ? null : moment2(pub, k0, k1);
  /* a game's result: its winner marches (both, tied) */
  /* (not the Cocktail or Dish's: its winner's mascot has its own moment, components/DishBar.tsx, 2 Dec) */
  const w = SUMMARY2(pub.screen) && !pub.paused && pub.screen !== "dishSummary" ? (pub.summary?.winner === 0 || pub.summary?.winner === 1 ? [pub.summary.winner] : [0, 1]) as (0 | 1)[] : [];
  const mine = useContext(MyTeam);
  /* (with no TV, the Cocktail or Dish's cocktail bar flies every team's points into the header itself: components/DishBar.tsx, 2 Dec) */
  const noTv = useNoTv(), dishBar = noTv && pub.screen === "dishSummary";
  /* (and Secret Stakes' casino table, under the header: its points fly into it, and the march waits for it to end:
     components/StakesTable.tsx, 3 Dec) */
  /* (and Standard Trivia's game-show studio at the end of a round: components/QuizShow.tsx, 3 Dec) */
  const skt = noTv && (pub.screen === "stakesSummary" || pub.screen === "roundScore");
  /* (and Guess the Flag's medal night, the same: components/FlagNight.tsx, 3 Dec) */
  const fgs = noTv && pub.screen === "flagSummary" && !!pub.summary && !pub.summary.needsHost;
  /* (and Guess the Airport's departures hall, the same: components/AirportNight.tsx, 3 Dec) */
  const aps = noTv && pub.screen === "airportSummary" && !!pub.summary && !pub.summary.needsHost;
  const gls = noTv && pub.screen === "seeSummary" && !!pub.summary && !pub.summary.needsHost;
  const dps = noTv && pub.screen === "miniSummary" && pub.mini?.key === "closest" && !!pub.summary && !pub.summary.needsHost;   // (Closest To Wins' darts pub: components/DartsPub.tsx, 3 Dec)
  const irs = noTv ? foolOfTwo(pub) : null;   // (Fool Me Twice's interrogation room: components/Interrogation.tsx, 3 Dec)
  const ahs = noTv ? (pub.screen === "auctionResult" ? auctionOfTwo(pub) : null) : null;
  const pss = noTv ? battleOfTwo(pub) : null;   // (Battle of the Captains' pirate ship: components/PirateShip.tsx, 4 Dec)   // (The Auction's auction house: components/AuctionHouse.tsx, 3 Dec)
  const mxs = noTv ? mapOfTwo(pub) : null;   // (Guess the Map's expedition map: components/MapNight.tsx, 4 Dec)
  const fts = noTv ? fortuneOfTwo(pub) : null;   // (Don't Say the Same as Me's fortune teller's tent: components/FortuneTent.tsx, 4 Dec)
  const pns = noTv && pub.screen === "pinSummary" && !!pub.summary && !pub.summary.needsHost;   // (Drop the Pin's skydive: components/PinNight.tsx, 3 Dec)   // (What Do You See?'s gallery: components/GalleryNight.tsx, 3 Dec)
  /* (and Russian Roulette's High Noon, the same way: components/HighNoon.tsx, 3 Dec) */
  const hn = noTv ? highNoonOfTwo(pub) : null;
  /* (and Majority Rules' election night the same: components/ElectionNight.tsx, 3 Dec) */
  const el = noTv && pub.screen === "majoritySummary" ? electionOfTwo(pub) : null;
  /* a game's opening: a round's intro (the spotlights), a mini-game's (the curtains) */
  const open = pub.paused || pub.intro ? null : pub.screen === "roundIntro" ? "lights" : /Intro$/.test(pub.screen) && pub.mini ? "curtains" : null;
  return (<>{open && <PhoneOpening kind={open} key={"op" + key} />}{mine != null && !dishBar && !skt && !fgs && !aps && !gls && !pns && !mxs && !dps && !irs && !ahs && !pss && !hn && !el && <PhoneRide v={pub.teams[mine]?.score} sel={`.hud.phone [data-score="${mine}"]`} color={MANY_COLORS[mine]} />}<PhoneStage>
    <MomentLayer id={"pmo" + key} m={m} fast={m?.k === "steal"} />
    <MascotParade game={withThemes(gameOf2(pub), pub)} walkers={w.map((t) => ({ t, kind: t ? k1 : k0, color: MANY_COLORS[t] }))} on={w.length > 0} big first={skt ? Math.round((pub.screen === "roundScore" ? qzsPlan(2) : sktPlan(2)).end * 1000) + 400 : fgs || aps || gls || pns || dps ? Math.round((fgs ? fgsPlan : aps ? apPlan : gls ? glPlan : pns ? pnPlan : dpPlan)({ places: pub.summary!.winner == null ? [1, 1] : [1, 2], award: pub.summary!.award ?? (pub.summary!.winner == null ? [1, 1] : [1, 0]) }).end * 1000) + 400 : ahs ? Math.round(ahPlan(ahs).end * 1000) + 400 : pss ? Math.round(psSecs(pss) * 1000) + 400 : irs ? Math.round(irSecs(irs) * 1000) + 400 : mxs ? Math.round(mxSecs(mxs) * 1000) + 400 : fts ? Math.round(ftSecs(fts) * 1000) + 400 : hn ? Math.round(hnSecs(hn) * 1000) + 400 : el ? Math.round(elPlan(el).end * 1000) + 400 : 1600} narrow={1280 / 2.2} key={"pwalk" + key} />
  </PhoneStage></>);
}

/* ---- 3 to 8 teams ---- */
const shown = (pub: PubMany) => pub.teams.map((t, i) => ({ i, color: t.color })).filter((t) => (!pub.game?.only || pub.game.only.includes(t.i)) && !pub.comeback?.out[t.i]);
export function momentMany(pub: PubMany): Moment | null {
  const g = pub.game, R = pub.reveal;
  if (pub.screen !== "reveal" || !R || pub.paused || !g || ["majority", "fool", "stakes"].includes(g.key) || !R.winners) return null;
  const T = shown(pub);
  return R.winners.length === 0 ? { k: "none" } : T.length > 1 && T.every((t) => R.winners!.includes(t.i)) ? { k: "all" } : null;
}
export function PhoneMomentsMany({ pub }: { pub: PubMany }) {
  const picks = useMascotPicks(), g = pub.game, key = pub.screen + (g?.key ?? "") + (g?.leg ?? "") + (pub.qid ?? "");
  const w = pub.screen === "summary" && pub.summary && !pub.paused && g?.key !== "dish" ? shown(pub).filter((t) => pub.summary!.places?.[t.i] === 1) : [];
  /* (the number your top bar shows: this game's points during a game (not a share or Sudden Death), else the night's) */
  const mine = useContext(MyTeam), inGame = !!g && g.key !== "sudden" && g.key !== "comeback" && !!g.pts && !g.shares && pub.screen !== "summary";
  const v = mine == null ? null : inGame ? g!.pts[mine] : pub.teams[mine]?.score;
  /* (with no TV, the Cocktail or Dish's cocktail bar flies every team's points into the header itself: components/DishBar.tsx, 2 Dec) */
  const noTv = useNoTv(), dishBar = noTv && pub.screen === "summary" && g?.key === "dish";
  const skt = noTv && pub.screen === "summary" && g?.key === "stakes", hn = noTv ? highNoonOfMany(pub) : null;
  const fgs = noTv && pub.screen === "summary" && g?.key === "flag" && !!pub.summary;
  const aps = noTv && pub.screen === "summary" && g?.key === "airport" && !!pub.summary;
  const gls = noTv && pub.screen === "summary" && g?.key === "see" && !!pub.summary;
  const dps = noTv && pub.screen === "summary" && g?.key === "closest" && !!pub.summary;   // (Closest To Wins' darts pub: components/DartsPub.tsx, 3 Dec)
  const irs = noTv ? foolOfMany(pub) : null;   // (Fool Me Twice's interrogation room: components/Interrogation.tsx, 3 Dec)
  const mxs = noTv ? mapOfMany(pub) : null;   // (Guess the Map's expedition map: components/MapNight.tsx, 4 Dec)
  const fts = noTv ? fortuneOfMany(pub) : null;   // (Don't Say the Same as Me's fortune teller's tent: components/FortuneTent.tsx, 4 Dec)
  const pns = noTv && pub.screen === "summary" && g?.key === "pin" && !!pub.summary;   // (Drop the Pin's skydive: components/PinNight.tsx, 3 Dec)   // (What Do You See?'s gallery: components/GalleryNight.tsx, 3 Dec)   // (Guess the Airport's departures hall: components/AirportNight.tsx, 3 Dec)
  const el = noTv && g?.key === "majority" ? electionOfMany(pub) : null;
  const qzs = noTv && pub.screen === "summary" && g?.key === "quiz";   // (Standard Trivia's game-show studio: components/QuizShow.tsx, 3 Dec)
  const open = pub.paused || pub.intro || pub.screen !== "intro" || !g ? null : g.key === "quiz" ? "lights" : "curtains";
  return (<>{open && <PhoneOpening kind={open} quiet={g?.key === "sudden"} key={"op" + key} />}{mine != null && !dishBar && !skt && !fgs && !aps && !gls && !pns && !mxs && !dps && !irs && !hn && !qzs && !el && <PhoneRide key={inGame ? "g" + (g?.key ?? "") : "n"} v={v} sel={`.hud.phone [data-pscore="${mine}"]`} color={pub.teams[mine]?.color ?? MANY_COLORS[mine]} />}<PhoneStage>
    <MomentLayer id={"pmo" + key} m={momentMany(pub)} />
    <MascotParade game={g ? (g.key === "quiz" ? (pub.theme ? "t:" + pub.theme : null) : withThemes(g.key, pub)) : null}
      walkers={w.map((t) => ({ t: t.i, kind: mascotOf(picks, t.i), color: t.color }))} on={w.length > 0} big first={qzs ? Math.round(qzsPlan(pub.teams.length).end * 1000) + 400 : skt ? Math.round(sktPlan(pub.teams.length).end * 1000) + 400 : fgs ? Math.round(fgsPlan(pub.summary!).end * 1000) + 400 : aps ? Math.round(apPlan(pub.summary!).end * 1000) + 400 : gls ? Math.round(glPlan(pub.summary!).end * 1000) + 400 : pns ? Math.round(pnPlan(pub.summary!).end * 1000) + 400 : dps ? Math.round(dpPlan(pub.summary!).end * 1000) + 400 : irs ? Math.round(irSecs(irs) * 1000) + 400 : mxs ? Math.round(mxSecs(mxs) * 1000) + 400 : fts ? Math.round(ftSecs(fts) * 1000) + 400 : hn ? Math.round(hnSecs(hn) * 1000) + 400 : el ? Math.round(elPlan(el).end * 1000) + 400 : 1600} narrow={1280 / 2.2} key={"pwalk" + key} />
  </PhoneStage></>);
}

/* ---- a team locks in: its mascot peeks up over the question, and stays up (the owner: "it will give the other team
   the information that the other team already answered. Okay, do it"). With a TV too since 1 Dec ("when they answer, they
   can see who already submitted their answer and who's still pending"); 3 teams or more, its letter ---- */
export function PhonePeeks({ teams, sent, on }: { teams: { color: string }[]; sent: boolean[]; on: boolean }) {
  const noTv = usePhoneMoments(), picks = useMascotPicks();
  if (!noTv || !on) return null;
  const k = teams.length, size = k > 4 ? 32 : k > 2 ? 44 : 56;
  return (
    <div className={"ph-peeks" + (k > 4 ? " many" : "")} aria-hidden style={{ height: Math.round(size * 0.8) }}>
      {teams.map((t, i) => (
        <span key={i} className={"ph-peek" + (sent[i] ? " up" : "")} style={{ width: size }}>
          <Mascot kind={mascotOf(picks, i)} color={t.color} size={size} mood={sent[i] ? "sent" : "idle"} delay={i * 0.4} />
          {k > 2 && <span className="ph-peek-l"><Dot t={i} color={t.color} size={12} /></span>}
        </span>))}
    </div>);
}

/* ---- your team scores: the "+N" rides up into your number at the top, your mascot on it (30 Nov, the owner: "Yes, do
   that"; the TV's ride the points, components/Motion.tsx and RideChips.tsx). v: the number your phone's top bar shows
   for your team (sel finds it: [data-score] or, in a 3-8 game, [data-gscore]); when it goes up, a beat later (the
   answer first) the "+N" and the mascot fly from the middle of the screen to it, and the number gives a little pop as
   they land. With a TV too since 1 Dec (the owner's yes); Motion off: nothing. Not your team's: nothing. ---- */
export function PhoneRide({ v, sel, hold = 1400, color }: { v: number | null | undefined; sel: string; hold?: number; color: string }) {
  const noTv = usePhoneMoments(), mine = useContext(MyTeam), picks = useMascotPicks(), last = useRef<number | null | undefined>(v), tpl = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const prev = last.current; last.current = v;
    if (!noTv || mine == null || v == null || prev == null || v <= prev || motionOff()) return;
    const els: HTMLElement[] = [];
    const t = window.setTimeout(() => {
      const dst = document.querySelector<HTMLElement>(sel); if (!dst || typeof dst.animate !== "function") return;
      const b = dst.getBoundingClientRect(); if (!b.width) return;
      const x0 = window.innerWidth / 2, y0 = window.innerHeight * 0.55, x1 = b.left + b.width / 2, y1 = b.top + b.height / 2;
      const mx = x0 + (x1 - x0) * 0.3, my = y0 + (y1 - y0) * 0.75;
      const at = (x: number, y: number, s: number) => `translate(${x - x0}px, ${y - y0}px) translate(-50%, -50%) scale(${s})`;
      const plus = document.createElement("div"); plus.className = "ph-ride-plus"; plus.textContent = `+${v - prev}`; plus.style.color = color;
      plus.style.left = x0 + "px"; plus.style.top = y0 + "px"; document.body.appendChild(plus); els.push(plus);
      plus.animate([{ transform: at(x0, y0, .6), opacity: 0 }, { transform: at(x0, y0 - 14, 1.2), opacity: 1, offset: .2 }, { transform: at(mx, my, 1), opacity: 1, offset: .6 },
        { transform: at(x1, y1, .45), opacity: .3 }], { duration: 1100, easing: "cubic-bezier(.4,0,.6,1)", fill: "both" }).onfinish = () => plus.remove();
      const m = tpl.current?.querySelector(".msc");
      if (m) { const r = document.createElement("div"); r.className = "ph-ride-m"; r.appendChild(m.cloneNode(true));
        r.style.left = x0 + "px"; r.style.top = y0 + "px"; document.body.appendChild(r); els.push(r);
        r.animate([{ transform: at(x0, y0 - 34, .7), opacity: 0 }, { transform: at(x0, y0 - 46, 1), opacity: 1, offset: .2 }, { transform: at(mx, my - 34, 1), opacity: 1, offset: .6 },
          { transform: at(x1, y1 - 14, .9), opacity: 1, offset: .85 }, { transform: at(x1, y1, 0), opacity: 0 }], { duration: 1250, easing: "cubic-bezier(.4,0,.6,1)", fill: "both" }).onfinish = () => r.remove(); }
      dst.animate([{ transform: "scale(1)" }, { transform: "scale(1.35)", offset: .4 }, { transform: "scale(1)" }], { duration: 420, delay: 1050, easing: "ease-out" });
    }, hold);
    return () => { clearTimeout(t); els.forEach((e) => e.remove()); };
  }, [v]);   // eslint-disable-line react-hooks/exhaustive-deps
  if (!noTv || mine == null) return null;
  return <span ref={tpl} className="rider-tpl" aria-hidden><Mascot kind={mascotOf(picks, mine)} color={color} mood="right" size={34} /></span>;
}

/* ---- a game opens, no TV: the TV's opening (components/Opening.tsx), over the phone's screen from under its top bar,
   quicker; once, as the intro comes up. Motion off: nothing ---- */
export function PhoneOpening({ kind, quiet }: { kind: "curtains" | "lights"; quiet?: boolean }) {
  const noTv = useNoTv(), [top, setTop] = useState<number | null>(null);
  /* (it waits while something covers the screen: the last round, 2 Dec; and the night's moments, the leaderboard and
     the rest, with its title's sound as it's seen: lib/showHold.ts, components/Opening.tsx) */
  const hold = useContext(OpeningHold), done = useRef(false), clear = useShowsClear(null);
  useEffect(() => {
    if (!noTv || hold || !clear || done.current) return;
    done.current = true; if (!quiet) titleSound(kind);
    if (motionOff()) return;
    const side = document.querySelector(".screen .side")?.getBoundingClientRect(), hud = document.querySelector(".hud.phone")?.getBoundingClientRect();
    setTop(Math.round(side && side.height < window.innerHeight * 0.6 ? side.bottom : hud?.bottom ?? 0));
  }, [hold, clear]);   // eslint-disable-line react-hooks/exhaustive-deps
  const up = top != null;
  useEffect(() => { if (!up) return; const t = window.setTimeout(() => setTop(null), kind === "curtains" ? 1800 : 3500); return () => clearTimeout(t); }, [up]);   // eslint-disable-line react-hooks/exhaustive-deps
  if (top == null || typeof document === "undefined") return null;
  return createPortal(kind === "curtains"
    ? <div className="op-curtains ph" style={{ top }} aria-hidden><div className="op-rod" /><div className="op-curtain l"><span className="op-fringe" /></div><div className="op-curtain r"><span className="op-fringe" /></div></div>
    : <div className="op-lights ph" style={{ top }} aria-hidden><div className="op-dark" /><div className="op-beam l" /><div className="op-beam r" /></div>, document.body);
}
