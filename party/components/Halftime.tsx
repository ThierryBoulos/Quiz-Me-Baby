"use client";
/* HALF-TIME (2 Dec, the owner's pick AB: A's golden-hour advert, with B's ending). Once a night, at its halfway point,
   straight after that game's leaderboard, about 9.5 seconds while people get a drink (when: lib/halftime.ts):
   - 0 s: from black, the close-up in slow motion: a cocktail on the pool's edge at sunset, an ice cube dropping in, the
     drink splashing up in a golden crown; "Some moments / are worth slowing down for."
   - 3 s: a warm flash, the pool wide: the night's leader floats on a gold ring in the infinity pool, in sunglasses, a
     cocktail and a cigarette; the camera pulls back to everyone else (2 teams: the other team on the lounger; 3 to 8:
     the loungers, the floats, the pool bar, the roof terrace; fewer teams, the first spots). Tied at the top: the tied
     teams side by side in the leader's spot, each on its own gold ring (three at most; the rest round the pool).
   - 3.6 s: HALF-TIME. letter by letter in gold (the MC, low and smooth: "Half-time. Take a breather."), Take a breather.
   - 6.9 s: the sun swells and B's blue end card opens out of it: QUIZ ME BABY Holidays, the striped sun, Relax. (the MC,
     the game-show voice: "Quiz Me Baby. Relax.")
   The drawing is the owner's (components/halftimeArt.js, app/halftime.css); the mascots, colours and scores the game's.
   With a TV: on the TV (the phones stay as they are, the intro's screen, so the host's Next is at hand). With no TV: on
   every phone, the whole screen (the sound only on the phone running the game). The screen moving on ends it (the host's
   Next, or the captain's with no host, skips it); else it goes by itself. Once a night on each screen. Motion off: B's
   end card, still, for the same time. */
import "@/app/halftime.css";
import { useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { MASCOT_COUNT, Mascot, MascotPicks, mascotOf, useMascotPicks } from "./Mascot";
import { motionOff } from "./Marquee";
import { OpeningHold } from "./Opening";
import { lbLeft } from "./Leaderboard";
import { cuePlay, mcPlay } from "@/lib/mcVoice";
import { MC_MADE } from "@/lib/mcMade";
import { useShowOn } from "@/lib/showHold";
import { HT_MS, type HtWhen } from "@/lib/halftime";
import { HT_LEAD, htCloseup, htEnd, htScene, htSpots, htSunb, htWear, htWords } from "./halftimeArt";

export type HtTeam = { name: string; score: number; color: string };
/* the MC's two lines (data/voice/mc-lines.json; each said once its file is made) */
const MC_A = "mc-half-time-take-a-breather", MC_B = "mc-quiz-me-baby-relax";
const SEEN = "qmb-ht:";

/* true while it plays on this screen: from the halfway intro, once the leaderboard there has gone (a beat before its fade
   ends); gone when the screen moves on or after HT_MS. Once a night: kept for the tab, cleared at the night's end */
/* when half-time is over on this screen (the Comeback's montage, on the same intro, waits for it: 2 Dec) */
export let htUntil = 0;
export function useHalftime(code: string | null | undefined, w: HtWhen | null, held = false) {
  const [on, setOn] = useState(false);
  const at = w?.at ?? "", atRef = useRef(at); atRef.current = at;
  const go = !!w && w.intro && w.half && !w.hold && !held;
  useEffect(() => {
    if (!code) return;
    if (w?.final) { try { sessionStorage.removeItem(SEEN + code); } catch { /* fine */ } }
    if (!go) return;
    try { if (sessionStorage.getItem(SEEN + code) === "1") return; } catch { /* fine: it plays */ }
    let t2 = 0;
    /* (a beat first, so the leaderboard this intro plays has started and says when it goes) */
    const t1 = window.setTimeout(() => {
      try { sessionStorage.setItem(SEEN + code, "1"); } catch { /* fine */ }
      const wait = Math.max(0, lbLeft() - 300); htUntil = Date.now() + wait + HT_MS;
      t2 = window.setTimeout(() => { if (atRef.current === at) setOn(true); else htUntil = 0; }, wait);
    }, 80);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [code, at, go, w?.final]);
  useEffect(() => { setOn(false); }, [at]);
  useEffect(() => { if (!on) return; const t = window.setTimeout(() => setOn(false), HT_MS); return () => clearTimeout(t); }, [on]);
  useShowOn("halftime", on);   // (never cut short: lib/showHold.ts)
  return on;
}

/* shade a team's colour (its arms: as components/Mascot.tsx draws them) */
function shade(hex: string, f: number) {
  const h = hex.replace("#", ""), n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  if (!Number.isFinite(n)) return hex;
  const m = (c: number) => Math.round(f < 0 ? c * (1 + f) : c + (255 - c) * f);
  return `rgb(${m(n >> 16)},${m((n >> 8) & 255)},${m(n & 255)})`;
}
type Spot = { x: number; y: number; w: number; k: string; r?: number; bd?: number; ring?: [string, string]; shades?: [string, string]; drink?: unknown[]; cig?: boolean };

/* one mascot in the scene, dressed for the pool, placed by its foot (a floater's waterline, a seat, the feet) */
function Guest({ s, t, team, kind, lead, W, H }: { s: Spot; t: number; team: HtTeam; kind: number; lead?: boolean; W: number; H: number }) {
  const o = lead ? { ...s, ...HT_LEAD } : s, one = ((kind % MASCOT_COUNT) + MASCOT_COUNT) % MASCOT_COUNT === 6;
  const wear = htWear(o, one, shade(team.color, -0.35));
  const cls = [o.drink ? "hold" : "", lead ? "chill" : "", o.ring ? "ringed" : ""].filter(Boolean).join(" ");
  return (<div className={"htm " + s.k + (lead ? " lead" : "")} style={{ left: (s.x / W) * 100 + "%", top: (s.y / H) * 100 + "%", width: (s.w / W) * 100 + "cqw", ["--bd" as string]: (s.bd ?? 3) + "s", ["--r" as string]: (s.r ?? -22) + "deg" } as CSSProperties}>
    <div className="htb">{s.k === "fl" && <><i className="rip" /><i className="rip r2" /></>}
      <Mascot kind={kind} color={team.color} size={0} delay={t * 0.37} className={cls}
        under={wear.under ? <g dangerouslySetInnerHTML={{ __html: wear.under }} /> : undefined} wear={<g dangerouslySetInnerHTML={{ __html: wear.over }} />} /></div></div>);
}

/* the advert. phone: drawn upright (a phone held sideways gets the TV's); at: held at that moment, in ms (the screen check) */
export function Halftime({ teams, phone, at }: { teams: HtTeam[]; phone?: boolean; at?: number }) {
  const picks = useMascotPicks(), id = "ht" + useId().replace(/[^a-zA-Z0-9]/g, ""), n = teams.length, root = useRef<HTMLDivElement>(null);
  const [still] = useState(() => motionOff());
  const art = useMemo(() => htScene(n, !!phone, id), [n, phone, id]);
  const shot = useMemo(() => htCloseup(id, !!phone), [id, phone]);
  /* the leader (tied at the top: up to three, side by side), then everyone else, the highest first, round the pool */
  const order = teams.map((_, i) => i).sort((a, b) => teams[b].score - teams[a].score || a - b);
  const top = teams[order[0]]?.score ?? 0, tied = order.filter((i) => teams[i].score === top);
  const leads = top > 0 ? tied.slice(0, 3) : order.slice(0, 1), rest = order.filter((i) => !leads.includes(i));
  const sp = htSpots(n, !!phone) as { lead: Spot; rest: Spot[] }, K = leads.length;
  const lw = sp.lead.w * (K === 1 ? 1 : K === 2 ? 0.74 : 0.6);
  /* (the screen check: every animation held at one moment) */
  useLayoutEffect(() => {
    if (at == null || !root.current) return;
    const hold = () => root.current?.getAnimations({ subtree: true }).forEach((a) => { a.pause(); a.currentTime = at; });
    hold(); const t = window.setTimeout(hold, 300); return () => clearTimeout(t);
  }, [at]);
  return (
    <div ref={root} className={"halftime halftime-AB ht" + (phone ? " phone" : "") + (still ? " still" : " go")} style={{ ["--a" as string]: phone ? "6 / 13" : "16 / 9" } as CSSProperties}
      role="img" aria-label="Half-time. Take a breather.">
      {/* the scene, filling the screen (on a phone of another shape, the sky or the sides give) */}
      <div className="ht-sc">
        <div className="cam" style={{ ["--co" as string]: art.co } as CSSProperties}>
          <div className="ht-x" dangerouslySetInnerHTML={{ __html: art.back }} />
          {leads.map((t, j) => <Guest key={t} t={t} team={teams[t]} kind={mascotOf(picks, t)} lead W={art.W} H={art.H}
            s={{ ...sp.lead, w: lw, x: sp.lead.x + (j - (K - 1) / 2) * lw * 0.92, bd: (sp.lead.bd ?? 3) + j * 0.3 }} />)}
          {rest.map((t, j) => sp.rest[j] ? <Guest key={t} t={t} team={teams[t]} kind={mascotOf(picks, t)} s={sp.rest[j]} W={art.W} H={art.H} /> : null)}
          <div className="ht-x" dangerouslySetInnerHTML={{ __html: art.front }} />
        </div>
        <div className="ht-x" dangerouslySetInnerHTML={{ __html: `<div class="grade" style="${art.sun}"></div>${art.flare}<div class="vig"></div>` }} />
      </div>
      <div className="ht-x" dangerouslySetInnerHTML={{ __html: shot }} />
      <div className="flash" />
      {/* the words, always whole on the screen */}
      <div className="ht-w" dangerouslySetInnerHTML={{ __html: htWords() }} />
      <div className="ht-sun" dangerouslySetInnerHTML={{ __html: htSunb(art.sun) }} />
      <div className="ht-end" dangerouslySetInnerHTML={{ __html: htEnd(art.sun) }} />
      <div className="blk" />
    </div>);
}

/* its sound, where the game's sound plays (lib/mcVoice.ts checks the switches and this screen); each line once its file
   is made; gone with it when it's skipped */
function useHalftimeSound() {
  useEffect(() => {
    /* (its music, the owner's pick C, 2 Dec: from the start; it comes in at about 2.2 s, as the glass splashes) */
    cuePlay("halftime");
    const say = (line: string, ms: number) => window.setTimeout(() => { if (MC_MADE[line]) mcPlay([line], 0); }, ms);
    const a = say(MC_A, 3600), b = say(MC_B, 7400);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, []);
}

/* on the TV: over the whole stage (the 2-team and the 3-8 team TV) */
export function HalftimeTv({ code, when }: { code?: string; when: HtWhen | null }) {
  const held = useContext(OpeningHold), on = useHalftime(code, when, held);
  const [anchor, setAnchor] = useState<HTMLSpanElement | null>(null);
  const stage = (anchor?.closest(".tv-stage") as HTMLElement | null) ?? null;
  return <span ref={setAnchor} hidden>{on && stage && when && createPortal(<div className="ht-tv"><HalftimeShow teams={when.teams} /></div>, stage)}</span>;
}
function HalftimeShow({ teams, phone }: { teams: HtTeam[]; phone?: boolean }) { useHalftimeSound(); return <Halftime teams={teams} phone={phone} />; }

/* on a phone with no TV: the whole screen, upright (held sideways: the TV's drawing) */
export function HalftimePhone({ code, when, picks }: { code: string | null; when: HtWhen | null; picks?: Parameters<typeof MascotPicks>[0]["value"] }) {
  const on = useHalftime(code, when);
  const [up, setUp] = useState(true);
  useEffect(() => { const f = () => setUp(window.innerHeight >= window.innerWidth); f(); window.addEventListener("resize", f); return () => window.removeEventListener("resize", f); }, []);
  if (!on || !when) return null;
  return <MascotPicks value={picks}><div className="ht-ph"><HalftimeShow teams={when.teams} phone={up} /></div></MascotPicks>;
}
