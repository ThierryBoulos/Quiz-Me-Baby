"use client";
/* THE KICK-OFF SHOW (1 Dec, the owner's pick: option B, the roll call, with the Quiz Me Baby sign in place of
   "Let's play", on a lively moving background). Once a night, right after Start, before the night's plan ("Tonight"),
   while the room is at its most excited: about 8.5 seconds (the sign held 4.4 s to 8.5 s).
   - The background: deep colours shifting, rays turning, a pattern drifting, shapes floating and changing shape.
   - The roll call: one spotlight per team, each team's mascot pops up with its name (8 teams: one every 0.44 s; 2
     teams: one every 1.2 s), always over by 4.0 s.
   - At 4.4 s the home screen's sign slams in and lights up, bulbs and all; everyone jumps; the confetti.
   - The sound (where the game's sound plays: the TV; with no TV, the phone running the game): the kick-off music
     (Settings' Music switch), the MC (MC lines switch): "Are you ready to Quiz Me, Baby?!" as the roll call starts,
     "Let's go!" as the sign lands. The night's welcome line still comes as the first game opens.
   With a TV: on the TV. With no TV: on every phone, the whole screen. Every setup, 2 to 8 teams. Once a night on each
   screen (a reload doesn't play it again). Motion off: the same last picture, still. */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { Mascot, MascotPicks, mascotOf, useMascotPicks } from "./Mascot";
import { Sign } from "./Marquee";
import { cuePlay, mcPlay } from "@/lib/mcVoice";
import { nightStarts } from "@/lib/sound";
import { useShowOn } from "@/lib/showHold";

export const KICK_MS = 8500;   // (the sign held 1.5 s longer: the owner, 2 Dec)
export const KICK_LOGO = 4400;
export type KickTeam = { name: string; color: string };

/* true while the show is on: from the night's plan first coming up, once per night on this screen */
export function useKickoff(id: string | null | undefined, on: boolean) {
  const [show, setShow] = useState(false);
  useLayoutEffect(() => {
    if (!on || !id) return;
    let seen = false;
    try { seen = sessionStorage.getItem("qmb-ko:" + id) === "1"; sessionStorage.setItem("qmb-ko:" + id, "1"); } catch { /* fine: it plays */ }
    if (seen) return;
    setShow(true);
    const t = setTimeout(() => setShow(false), KICK_MS);
    return () => clearTimeout(t);
  }, [on, id]);
  useShowOn("kickoff", show);   // (never cut short: lib/showHold.ts)
  return show;
}

/* the roll call's timing: each team's moment, so the last one is out by 4.0 s */
const rollAt = (i: number, n: number) => { const step = Math.min(1.2, 3.5 / n); return 4.0 - (n - i) * step; };
/* the floating shapes: where, how big, which kind, how fast (the same every night) */
const SHAPES = Array.from({ length: 14 }, (_, i) => ({ x: (i * 37 + 7) % 100, y: (i * 53 + 11) % 100, s: 4 + (i * 7) % 9, k: i % 4, d: 7 + (i * 3) % 6, w: -(i * 1.3) }));

/* hold: no fade at the end (the screen check pictures its last state) */
export function Kickoff({ teams, phone, hold }: { teams: KickTeam[]; phone?: boolean; hold?: boolean }) {
  const picks = useMascotPicks(), n = teams.length;
  /* (the sign lights as it lands; held, or with motion off, it's lit from the start) */
  const [lit, setLit] = useState(!!hold);
  useEffect(() => { const still = document.documentElement.dataset.motion === "off"; const a = setTimeout(() => setLit(true), still ? 0 : KICK_LOGO + 150); return () => clearTimeout(a); }, []);
  const pal = [...teams.map((t) => t.color), "#f5c518", "#ffe58a"];
  return (
    <div className={"ko" + (phone ? " phone" : "") + (n > 4 ? " many" : "") + (hold ? " hold" : "")} role="img" aria-label={`Quiz Me Baby! ${teams.map((t) => t.name).join(", ")}`}>
      {/* (the background's layers, in a frame of their own: they turn and drift past its edges) */}
      <div className="ko-deco" aria-hidden>
        <div className="ko-bg" /><div className="ko-rays" /><div className="ko-pat" />
        <div className="ko-shapes">{SHAPES.map((s, i) => (
          <i key={i} className={"k" + s.k} style={{ left: s.x + "%", top: s.y + "%", width: s.s + "%", ["--c" as string]: pal[i % pal.length], ["--d" as string]: s.d + "s", ["--w" as string]: s.w + "s" } as CSSProperties} />))}</div>
        {/* (each team's spotlight, in the same places as the mascots below) */}
        <div className="ko-row ko-crow">{teams.map((t, i) => <div key={i} className="ko-m" style={{ ["--at" as string]: rollAt(i, n).toFixed(2) + "s" } as CSSProperties}><span className="cone" /></div>)}</div>
      </div>
      <div className={"mq ko-mq" + (lit ? " lit chase" : "")}><Sign neon className="ko-sign">Quiz Me Baby!</Sign></div>
      <div className="ko-row">{teams.map((t, i) => (
        <div key={i} className="ko-m" style={{ ["--c" as string]: t.color, ["--at" as string]: rollAt(i, n).toFixed(2) + "s" } as CSSProperties}>
          <Mascot kind={mascotOf(picks, i)} color={t.color} mood="yay" size={0} className="ko-msc" delay={i * 0.15} />
          <span className="nm"><bdi>{t.name}</bdi></span>
        </div>))}</div>
      <div className="ko-conf" aria-hidden>{Array.from({ length: 36 }, (_, i) => (
        <i key={i} style={{ left: `${(i * 37) % 100}%`, background: pal[i % pal.length], ["--d" as string]: `${1.9 + (i % 5) * 0.35}s`, ["--w" as string]: `${(KICK_LOGO / 1000 + (i % 9) * 0.1).toFixed(2)}s` } as CSSProperties} />))}</div>
    </div>);
}

/* its sound, once, where the game's sound plays (lib/mcVoice.ts checks the switches and this screen) */
function useKickoffSound() {
  const done = useRef(false);
  useEffect(() => {
    if (done.current) return; done.current = true;
    nightStarts();   // (the first game's opening then plays the show's opening sting: lib/sound.ts titleSound)
    cuePlay("kickoff");
    mcPlay(["mc-are-you-ready-to-quiz-me-baby"], 400);
    mcPlay(["mc-let-s-go"], KICK_LOGO + 150);
  }, []);
}

/* on the TV: over the whole stage */
export function KickoffTv({ teams }: { teams: KickTeam[] }) {
  const [stage, setStage] = useState<HTMLElement | null>(null);
  const [anchor, setAnchor] = useState<HTMLSpanElement | null>(null);
  useEffect(() => { setStage((anchor?.closest(".tv-stage") as HTMLElement | null) ?? null); }, [anchor]);
  useKickoffSound();
  return <span ref={setAnchor} hidden>{stage && createPortal(<div className="ko-tv"><Kickoff teams={teams} /></div>, stage)}</span>;
}
/* on a phone with no TV: the whole screen (the sound only on the phone running the game) */
/* (picks: the room's mascots, as the TV gets them from its page) */
export function KickoffPhone({ id, on, teams, picks }: { id: string | null; on: boolean; teams: KickTeam[]; picks?: Parameters<typeof MascotPicks>[0]["value"] }) {
  const show = useKickoff(id, on);
  return show ? <MascotPicks value={picks}><KickoffPhoneShow teams={teams} /></MascotPicks> : null;
}
function KickoffPhoneShow({ teams }: { teams: KickTeam[] }) { useKickoffSound(); return <div className="ko-ph"><Kickoff teams={teams} phone /></div>; }
