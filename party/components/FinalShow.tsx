"use client";
/* THE WINNER'S MOMENT (30 Nov, the owner's pick from the final-screen options): before the night's last screen, a few
   seconds where the winning team's mascot takes the whole screen; then today's final screen, as it was.
   - 2 teams: the close-up (option C): rays spinning in the winner's colour, the camera dives in on the winner until it
     fills the screen, then pulls back out; the crown (option A's) is worn, so it moves with the head as it jumps (fitted to each mascot's head: 2 Dec); the
     two teams' scores on the left and the right, as on today's final; the loser, sad, by its score.
   - 3 to 8 teams: the podium (option B) on the close-up's rays: the winner big on the top step with the crown, 2nd and
     3rd on the low steps, the rest along the bottom, each with its name and points.
   The winner happy, everyone else sad. With a TV: on the TV (the phones as today); with no TV: on every phone, the
   whole screen. Once a night on each screen (a reload doesn't play it again). Motion off: the same picture, still. */
import { useLayoutEffect, useRef, useState, useEffect, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { Mascot, mascotOf, useMascotPicks } from "./Mascot";
import { gameCheerOf, wornOf } from "./gameCheers";
import { useShowOn } from "@/lib/showHold";
import { cuePlay } from "@/lib/mcVoice";

export const FINAL_SHOW_MS = 6800;
export type ShowTeam = { name: string; score: number; color: string };

/* true while the moment is on: from the final screen coming up, once per night on this screen */
/* onDone: called in the same moment the show ends, so the screen after it comes in at once, never a frame of the
   screen in between (30 Nov, the owner: today's sign and scores flashed for a second before the chart) */
export function useFinalShow(id: string | null | undefined, on: boolean, onDone?: () => void) {
  const [show, setShow] = useState(false);
  const done = useRef(onDone); done.current = onDone;
  useLayoutEffect(() => {
    if (!on) { setShow(false); return; }
    let seen = false;
    try { if (id) { seen = sessionStorage.getItem("qmb-fs:" + id) === "1"; sessionStorage.setItem("qmb-fs:" + id, "1"); } } catch { /* fine: it plays */ }
    if (seen) return;
    setShow(true);
    const a = setTimeout(() => done.current?.(), FINAL_SHOW_MS - 600), t = setTimeout(() => setShow(false), FINAL_SHOW_MS);
    return () => { clearTimeout(a); clearTimeout(t); };
  }, [on, id]);
  useShowOn("final", show);   // (never cut short: lib/showHold.ts)
  return show;
}

const Conf = ({ c }: { c: string }) => (
  <div className="fs-conf" aria-hidden>{Array.from({ length: 34 }, (_, i) => (
    <i key={i} style={{ left: `${(i * 37) % 100}%`, background: [c, "#f5c518", "#fff6df", c][i % 4], ["--d" as string]: `${2.4 + (i % 5) * 0.45}s`, ["--w" as string]: `${0.8 + (i % 9) * 0.3}s` } as CSSProperties} />))}</div>);

/* the moment itself; order: the teams by place (the winner first) */
export function FinalShow({ teams, order, phone, hold }: { teams: ShowTeam[]; order: { team: number; place: number }[]; phone?: boolean; hold?: boolean }) {
  const picks = useMascotPicks();
  /* its music, the owner's pick C (2 Dec), in place of the fanfare the owner removed; the MC's lines come after it
     (components/McVoice.tsx) */
  useEffect(() => { if (!hold) cuePlay("winner"); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  const w = order[0]?.team ?? 0, W = teams[w], kind = (t: number) => mascotOf(picks, t);
  const two = teams.length === 2;
  const win = <Mascot kind={kind(w)} color={W.color} mood="right" size={0} className="fs-win" crown />;
  const sign = <div className="fs-sign" style={{ color: W.color }}><small>Tonight&rsquo;s winner</small><bdi>{W.name}</bdi></div>;
  const tag = (t: number) => <span className="fs-tag" style={{ borderColor: teams[t].color }}><bdi>{teams[t].name}</bdi><b>{teams[t].score}</b></span>;
  return (
    <div className={"fs" + (two ? " two" : " many") + (phone ? " phone" : "")} style={{ ["--wc" as string]: W.color } as CSSProperties} role="img" aria-label={`Tonight's winner: ${W.name}`}>
      <div className="fs-rays" aria-hidden />
      {two ? (<>
        <div className="fs-cam">{win}</div>
        {/* the scores on the left and the right, as on today's final */}
        {[0, 1].map((t) => (
          <div key={t} className={"fs-side " + (t === 0 ? "l" : "r") + (t === w ? " won" : "")} style={{ ["--c" as string]: teams[t].color } as CSSProperties}>
            <span className="nm"><bdi>{teams[t].name}</bdi></span><span className="sc">{teams[t].score}</span>
            {t !== w && <Mascot kind={kind(t)} color={teams[t].color} mood="idle" size={0} className="sad fs-lose" />}
          </div>))}
        {sign}
      </>) : (<>
        {sign}
        <div className="fs-pod">
          {[1, 0, 2].map((p) => { const o = order[p]; if (!o) return <span key={p} />; return (
            <div key={p} className={"fs-step s" + (p + 1)}>
              {p === 0 ? win : <Mascot kind={kind(o.team)} color={teams[o.team].color} mood="idle" size={0} className="sad fs-mid" />}
              <div className="blk"><span className="pl">{p + 1}</span>{tag(o.team)}</div>
            </div>); })}
        </div>
        {order.length > 3 && <div className="fs-rest">{order.slice(3).map((o) => (
          <div key={o.team} className="fs-r"><Mascot kind={kind(o.team)} color={teams[o.team].color} mood="idle" size={0} className="sad" />{tag(o.team)}</div>))}</div>}
      </>)}
      <Conf c={W.color} />
    </div>);
}

/* on the TV: over the whole stage */
export function FinalShowTv(p: { teams: ShowTeam[]; order: { team: number; place: number }[] }) {
  const [stage, setStage] = useState<HTMLElement | null>(null);
  const [anchor, setAnchor] = useState<HTMLSpanElement | null>(null);
  useEffect(() => { setStage((anchor?.closest(".tv-stage") as HTMLElement | null) ?? null); }, [anchor]);
  return <span ref={setAnchor} hidden>{stage && createPortal(<div className="fs-tv"><FinalShow {...p} /></div>, stage)}</span>;
}
/* on a phone with no TV: the whole screen */
export const FinalShowPhone = (p: { teams: ShowTeam[]; order: { team: number; place: number }[] }) => <div className="fs-ph"><FinalShow {...p} phone /></div>;
