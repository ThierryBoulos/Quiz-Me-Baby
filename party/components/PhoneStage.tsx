"use client";
/* NO TV, THE TV'S MOMENTS ON EVERY PHONE (30 Nov, the owner's picks: "similarly to if it was a TV, I want this to be very
   lively"). With no TV in the room, every phone gets, over its screen, touching nothing:
   - nobody gets it: the tumbleweed rolls across the bottom;
   - everybody gets it: the spotlights and the confetti;
   - a steal (2 teams): the thief in a burglar's mask runs off with the star, quicker than on the TV ("make it short");
   - the end of a game: that game's celebration march, across the bottom;
   - a team locks in: its mascot peeks up over the question (PhonePeeks, in the question's own place).
   The moments are the TV's own (components/Moments.tsx, MascotParade): they're drawn on a see-through copy of the TV's
   1280 by 720 stage, fixed to the bottom of the phone, a little bigger than the phone's width (its far edges just off
   the screen). With a TV in the room, or Motion off, none of this. */
import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useNoTv } from "./NoTv";
import { motionOff } from "./Marquee";
import { Mascot, MascotParade, mascotOf, useMascot, useMascotPicks } from "./Mascot";
import { MomentLayer, type Moment } from "./Moments";
import { withThemes } from "./gameCheers";
import { MANY_COLORS } from "@/lib/many/logic";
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
  if (pub.screen === "answer" && pub.result) return pub.result.by == null ? { k: "none" }
    : pub.result.stolen ? { k: "steal", thief: { kind: pub.result.by ? k1 : k0, color: MANY_COLORS[pub.result.by] }, victim: { kind: pub.result.by ? k0 : k1, color: MANY_COLORS[1 - pub.result.by] } } : null;
  if (/Reveal$/.test(pub.screen) && pub.screen !== "majorityReveal" && pub.screen !== "foolReveal") return pub.reveal?.w === "none" ? { k: "none" } : pub.reveal?.w === "tie" ? { k: "all" } : null;
  return null;
}
export function PhoneMoments2({ pub }: { pub: Pub }) {
  const k0 = useMascot(0), k1 = useMascot(1), key = pub.screen + pub.r + (pub.turn ?? "") + (pub.qid ?? "");
  const m = pub.paused ? null : moment2(pub, k0, k1);
  /* a game's result: its winner marches (both, tied) */
  const w = SUMMARY2(pub.screen) && !pub.paused ? (pub.summary?.winner === 0 || pub.summary?.winner === 1 ? [pub.summary.winner] : [0, 1]) as (0 | 1)[] : [];
  return (<PhoneStage>
    <MomentLayer id={"pmo" + key} m={m} fast={m?.k === "steal"} />
    <MascotParade game={withThemes(gameOf2(pub), pub)} walkers={w.map((t) => ({ t, kind: t ? k1 : k0, color: MANY_COLORS[t] }))} on={w.length > 0} big first={1600} narrow={1280 / 2.2} key={"pwalk" + key} />
  </PhoneStage>);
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
  const w = pub.screen === "summary" && pub.summary && !pub.paused ? shown(pub).filter((t) => pub.summary!.places?.[t.i] === 1) : [];
  return (<PhoneStage>
    <MomentLayer id={"pmo" + key} m={momentMany(pub)} />
    <MascotParade game={g ? (g.key === "quiz" ? (pub.theme ? "t:" + pub.theme : null) : withThemes(g.key, pub)) : null}
      walkers={w.map((t) => ({ t: t.i, kind: mascotOf(picks, t.i), color: t.color }))} on={w.length > 0} big first={1600} narrow={1280 / 2.2} key={"pwalk" + key} />
  </PhoneStage>);
}

/* ---- a team locks in: its mascot peeks up over the question, and stays up (the owner: "it will give the other team
   the information that the other team already answered. Okay, do it"). With no TV only; 3 teams or more, its letter ---- */
export function PhonePeeks({ teams, sent, on }: { teams: { color: string }[]; sent: boolean[]; on: boolean }) {
  const noTv = useNoTv(), picks = useMascotPicks();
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
