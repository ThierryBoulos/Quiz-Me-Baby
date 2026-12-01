"use client";
/* THE PANEL BEHIND YOUR NAME, DURING A GAME (2 Dec, the owner's pick: option B, the tabs, with their comments on the
   drawing, 1 Dec). Every setup, TV or no TV.
   - Tabs under your name: Teams · Sound · Host, only the ones you have; with one, no tabs at all.
       The host: Teams · Sound · Host. 2 teams and no host: Team A's captain Teams · Sound · Host, Team B's Teams · Host
       ("Host" with no host too: the owner). 3-8 teams with no host on the night: the captains' Host tab holds Flagged
       and The TV died?. Captains with a host, and players: just the teams.
   - Teams: with 2 teams, no scores bar at the top: each team's card has its score, big, at its far right, in the team's
     colour; the name a little smaller so the longest fits whole, its player count under it; every player shown (the
     list grows and the rest moves down); you in gold with YOU; your captaincy (Step down) in your card. 3-8 teams: the
     teams and scores table, your own name boxed in gold, every player shown, the host's × to take someone out.
   - Sound: the four switches, then one slider for the sounds and effects, the clock tick and the music together (the
     MC stays as it is): the host's; with 2 teams and no host, Team A's captain's.
   - Host: a list, each with its line underneath: Adjust the scores, Skip this game, The TV died?, Stop hosting, Flagged.
     Each opens what it opens today. */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { sendQuiet } from "@/lib/supabase";
import type { SoundNow } from "@/lib/game";
import type { Member, Room } from "@/lib/room";
import { teamName } from "@/lib/room";
import { MANY_COLORS } from "@/lib/many/logic";
import { Mascot, mascotOf } from "./Mascot";
import { FitLine } from "./Fit";
import { useNoTv } from "./NoTv";

export type PanelTab = "teams" | "sound" | "host";

export function PanelTabs({ tabs, on, set }: { tabs: [PanelTab, string][]; on: PanelTab; set: (t: PanelTab) => void }) {
  if (tabs.length < 2) return null;
  return (
    <div className="np-tabs" role="tablist" aria-label="Behind your name">
      {tabs.map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={on === k} className="np-tab" onClick={() => set(k)}>{l}</button>)}
    </div>);
}

/* ---- the Host tab's rows ---- */
const ICONS: Record<string, ReactNode> = {
  score: <path d="M7 5v6M4 8h6M14 16h6M5 19L19 5" />,
  skip: <><path d="M5 5l9 7-9 7z" /><path d="M18 5v14" /></>,
  tv: <><rect x="3" y="5" width="18" height="12" rx="2" /><path d="M8 21h8M10 9l4 4M14 9l-4 4" /></>,
  host: <path d="M4 18l2-10 4 4 2-6 2 6 4-4 2 10z" />,
  flag: <path d="M5 21V4M5 4h11l-2 4 2 4H5" />,
};
export function HostRow({ icon, title, sub, onClick, disabled, red }: { icon: keyof typeof ICONS; title: string; sub?: ReactNode; onClick: () => void; disabled?: boolean; red?: boolean }) {
  return (
    <button type="button" className={"np-row" + (red ? " red" : "")} disabled={disabled} onClick={onClick}>
      <span className="np-ico" aria-hidden><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{ICONS[icon]}</svg></span>
      <span className="min-w-0"><span className="block">{title}</span>{sub && <small>{sub}</small>}</span>
      <span className="np-chev" aria-hidden>›</span>
    </button>);
}
/* Flagged, on one line; tap it for the list (today's, components/PhoneGame.tsx AwayLog) */
export function FlaggedRow({ count, children }: { count: number; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-col gap-2">
      <button type="button" className="np-flag" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className="min-w-0"><b>Flagged</b>{count ? `${count} so far` : "Nobody so far"}</span><span aria-hidden>{open ? "▴" : "▾"}</span>
      </button>
      {open && children}
    </div>);
}

/* ---- the Sound tab's slider: the sounds and effects, the tick and the music together; not the MC ---- */
export function SoundVolume({ code, snd }: { code: string; snd?: SoundNow }) {
  const noTv = useNoTv();
  const tv = snd?.fx ?? 1;
  const [v, setV] = useState(tv), [err, setErr] = useState(false);
  const t = useRef<ReturnType<typeof setTimeout> | null>(null), mine = useRef(0);
  /* the TV's word is the last word, but not while a finger is on the slider (or just after) */
  useEffect(() => { if (Date.now() - mine.current > 1500) setV(tv); }, [tv]);
  useEffect(() => () => { if (t.current) clearTimeout(t.current); }, []);
  if (!snd) return null;
  const off = !snd.sound && !snd.tick && !snd.music;
  const move = (x: number) => {
    setV(x); setErr(false); mine.current = Date.now();
    if (t.current) clearTimeout(t.current);
    t.current = setTimeout(() => { sendQuiet(code, "setup", { sound: { fx: x } }).catch(() => setErr(true)); }, 250);
  };
  return (
    <div className={"np-vol" + (off ? " off" : "")}>
      <label htmlFor="np-vol"><span>Volume: sounds and music</span><b>{Math.round(v * 100)}%</b></label>
      <input id="np-vol" type="range" min={0} max={1} step={0.05} value={v} disabled={off} onChange={(e) => move(Number(e.target.value))} />
      <span className="np-vnote">The MC stays as it is.</span>
      {err && <p className="text-13 font-bold" role="alert" style={{ color: "var(--color-no)" }}>That didn&rsquo;t reach {noTv ? "the phone running the game" : "the TV"}. Try again.</p>}
    </div>);
}

/* ---- 2 teams: each team's card, its score at the far right ---- */
/* scores: the night's totals; me: your user id (null for the host); mine: your team; extra: under your team's players
   (your captaincy); onMove/onRemove: the host's arrows and × */
export function Teams2({ room, members, scores, me, mine, extra, onMove, onRemove }: {
  room: Room | null; members: Member[]; scores: [number, number]; me: string | null; mine: number | null; extra?: ReactNode;
  onMove?: (m: Member, to: 0 | 1) => void; onRemove?: (m: Member) => void;
}) {
  const order = mine === 1 ? [1, 0] : [0, 1];
  return (
    <div className="flex flex-col gap-3">
      {order.map((t) => {
        const side = t === 0 ? "a" : "b", c = `var(--color-${side})`, yours = t === mine;
        const list = members.filter((m) => m.team === t).sort((x, y) => (x.role === "captain" ? 0 : 1) - (y.role === "captain" ? 0 : 1));
        const name = teamName(room, t as 0 | 1);
        return (
          <section key={t} className={"np-team" + (yours ? " mine" : "")} style={{ ["--c" as string]: c }} aria-label={`${name}: ${scores[t]}`}>
            <div className="np-th">
              <Mascot kind={mascotOf(room?.state?.teamMascots, t)} color={MANY_COLORS[t]} size={30} delay={t * 0.6} />
              <FitLine className="np-tn"><bdi>{name}</bdi></FitLine>
              <span className="np-ct">{list.length} {list.length === 1 ? "player" : "players"}</span>
              <b className="np-sc" aria-label={`${scores[t]} points`}>{scores[t]}</b>
            </div>
            {yours && <div className="np-yours">Your team</div>}
            <div className="flex flex-wrap gap-2">
              {list.length === 0 && <span className="text-14 text-[var(--color-ink-3)]">Nobody yet</span>}
              {list.map((m) => { const you = m.user_id === me;
                return (
                  <span key={m.user_id} className={"chip np-pp " + side + (you ? " me" : "")}>
                    <bdi className="np-n">{m.name}</bdi>
                    {(m.role === "captain" || you || onMove || onRemove) && <span className="np-tags">
                      {m.role === "captain" && <span className="cap">Captain</span>}
                      {you && <span className="np-you">You</span>}
                      {onMove && (
                        <button className="np-mv" aria-label={`Move ${m.name} to ${teamName(room, t === 0 ? 1 : 0)}`} onClick={() => onMove(m, t === 0 ? 1 : 0)}>
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{ transform: t === 0 ? undefined : "scaleX(-1)" }}><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                        </button>)}
                      {onRemove && (
                        <button className="np-mv x" aria-label={`Remove ${m.name}`} onClick={() => onRemove(m)}>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg>
                        </button>)}
                    </span>}
                  </span>); })}
            </div>
            {yours && extra}
          </section>);
      })}
    </div>);
}

/* your captaincy, in your team's card (2 teams) or under your row (3-8) */
export function CaptainBar({ busy, stepDown }: { busy: boolean; stepDown: () => void }) {
  return (
    <div className="np-rolebar">
      <span>You&rsquo;re the captain.</span>
      <button type="button" className="btn btn-sm" disabled={busy}
        onClick={() => { if (window.confirm("Step down as captain? Hand over to a teammate: they tap “Make me captain” on their phone.")) stepDown(); }}>Step down</button>
    </div>);
}
