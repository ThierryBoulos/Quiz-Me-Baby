"use client";
/* TEAM MASCOTS (28 Nov, the owner's pick, idea 3 option A): each team's little creature, picked by its captain in the
   lobby from eight, in the team's colour. It lives the question with its team on the TV: it bobs and blinks, looks up at
   the clock, hops when its captain sends, jumps with its arms up when the team is right, sinks under a little rain cloud
   when it's wrong, shrugs when there was no answer. Between questions one walks out and hops about (MascotStroll).
   (The players' faces are gone: 28 Nov, the owner, "it just confuses everyone"; a player is their name, a team its
   mascot.) With Motion off in Settings the mascots stand still and only change face. */
import { createContext, Fragment, useContext, useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { CHEER_FREE, CHEER_SAYS, pickCheer, runCheer, type Cheer } from "./cheers";
import { isWorn, takeGameCheer, wornOf, type GameCheer } from "./gameCheers";
import { Crown } from "./Crown";
import { motionOff } from "./Marquee";
import { MASCOT_COUNT, allMascots, mascotOf, pickedOf, takenBy } from "@/lib/mascots";
export { MASCOT_COUNT, allMascots, mascotOf, pickedOf, takenBy };

export type Mood = "idle" | "think" | "sent" | "right" | "wrong" | "none" | "yay";

/* the TV hands its room's picks down to every screen (the screens never carry them: they're the room's, like its names) */
const Picks = createContext<unknown>(null);
export const MascotPicks = Picks.Provider;
export const useMascot = (t: number) => mascotOf(useContext(Picks), t);

/* shade a team's colour: f < 0 darker, f > 0 lighter */
export function shade(hex: string, f: number) {
  const h = hex.replace("#", ""), n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  if (!Number.isFinite(n)) return hex;
  const m = (c: number) => Math.round(f < 0 ? c * (1 + f) : c + (255 - c) * f);
  return `rgb(${m(n >> 16)},${m((n >> 8) & 255)},${m(n & 255)})`;
}

/* the eight bodies: each its own outline and what sits on top (ears, horns, an antenna...), the same face */
const SHAPES: { body: string; top: string; cream?: boolean; one?: boolean }[] = [
  { body: "M50 22 C78 22 88 46 88 66 C88 90 72 100 50 100 C28 100 12 90 12 66 C12 46 22 22 50 22Z", top: "M16 30a10 10 0 1 0 20 0a10 10 0 1 0 -20 0M64 30a10 10 0 1 0 20 0a10 10 0 1 0 -20 0" },
  { body: "M50 18 C80 18 86 50 86 70 C86 92 70 100 50 100 C30 100 14 92 14 70 C14 50 20 18 50 18Z", top: "M30 26 L22 4 L40 20Z M70 26 L78 4 L60 20Z", cream: true },
  { body: "M50 26 C76 26 90 44 90 68 C90 90 74 100 50 100 C26 100 10 90 10 68 C10 44 24 26 50 26Z", top: "M48 27 Q46 12 56 6 L58 9 Q50 14 52 27Z M54 6a5 5 0 1 0 10 0a5 5 0 1 0 -10 0" },
  { body: "M50 20 L58 28 L66 18 L70 30 L82 26 L80 40 C90 52 90 64 88 74 C86 92 72 100 50 100 C28 100 14 92 12 74 C10 64 10 52 20 40 L18 26 L30 30 L34 18 L42 28Z", top: "" },
  { body: "M50 10 C72 10 80 34 80 62 C80 90 68 100 50 100 C32 100 20 90 20 62 C20 34 28 10 50 10Z", top: "M41 9a9 4 0 1 0 18 0a9 4 0 1 0 -18 0", cream: true },
  { body: "M22 28 Q50 20 78 28 Q90 30 90 46 L90 84 Q90 100 74 100 L26 100 Q10 100 10 84 L10 46 Q10 30 22 28Z", top: "M24 28 L30 14 L38 26Z M76 28 L70 14 L62 26Z" },
  { body: "M50 22 C80 22 90 48 90 68 C90 92 72 100 50 100 C28 100 10 92 10 68 C10 48 20 22 50 22Z", top: "", one: true },
  { body: "M50 24 C78 24 86 48 86 68 C86 92 70 100 50 100 C30 100 14 92 14 68 C14 48 22 24 50 24Z", top: "M14 56 Q-6 40 2 22 Q14 38 20 46Z M86 56 Q106 40 98 22 Q86 38 80 46Z" },
];

/* a mascot's own outline and what sits on its top (the lead change's twerk draws it from behind: components/LeadTwerk.tsx) */
export const mascotShape = (kind: number) => SHAPES[((kind % MASCOT_COUNT) + MASCOT_COUNT) % MASCOT_COUNT];

/* a body's own outline (what it wears can be cut to it: the Comeback's sweatband, components/ComebackShow.tsx) */
export const mascotBody = (kind: number) => SHAPES[((kind % MASCOT_COUNT) + MASCOT_COUNT) % MASCOT_COUNT].body;

export function Mascot({ kind, color, mood = "idle", size = 80, delay = 0, className, style, label, wear, under, crown }: {
  kind: number; color: string; mood?: Mood; size?: number; delay?: number; className?: string; style?: CSSProperties; label?: string;
  /* (what it wears, drawn in its own body so it sways, bobs and leans with it: 30 Nov, the owner, "the cap… needs to
     move WITH the mascot's head") */
  wear?: ReactNode;
  /* (and what sits behind its body, moving with it: half-time's ring, its back half, 2 Dec) */
  under?: ReactNode;
  /* (the crown, worn: fitted to its own head and drawn in its body, components/Crown.tsx; a string: the crown's own
     class, for its move: 2 Dec, the owner) */
  crown?: boolean | string;
}) {
  const id = useId().replace(/:/g, ""), s = SHAPES[((kind % MASCOT_COUNT) + MASCOT_COUNT) % MASCOT_COUNT];
  const [still, setStill] = useState(false);
  useEffect(() => setStill(motionOff()), []);
  const dark = shade(color, -0.35), light = shade(color, 0.45), fill = `url(#m${id})`;
  return (
    <span className={`msc ${mood}${still ? " still" : ""}${className ? " " + className : ""}`} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}
      style={{ width: size || undefined, ["--dl" as string]: -delay + "s", ["--bl" as string]: -((delay * 1.7) % 4) + "s", ...style }}>
      <svg viewBox="-6 -14 112 128">
        <defs><radialGradient id={"m" + id} cx="38%" cy="32%" r="75%"><stop offset="0" stopColor={light} /><stop offset=".55" stopColor={color} /><stop offset="1" stopColor={dark} /></radialGradient></defs>
        <ellipse cx="50" cy="108" rx="30" ry="5" fill="rgba(0,0,0,.4)" />
        {/* what goes with each mood: sparkles, the rain cloud, a question mark, the tick */}
        <g className="fx spark" fill="#ffe58a"><path d="M8 18l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" /><path d="M92 8l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" /><path d="M96 40l2 4 4 2-4 2-2 4-2-4-4-2 4-2z" /></g>
        <g className="fx cloud"><path d="M28 -2 a10 10 0 0 1 18 -6 a12 12 0 0 1 22 4 a9 9 0 0 1 4 17 H30 a9 9 0 0 1 -2 -15z" fill="#9aa3c7" />
          <g fill="#5aa9ff"><path className="drop" d="M38 16 q2 4 0 6 q-2 -2 0 -6z" /><path className="drop" d="M50 16 q2 4 0 6 q-2 -2 0 -6z" /><path className="drop" d="M62 16 q2 4 0 6 q-2 -2 0 -6z" /></g></g>
        <g className="fx qm"><circle cx="82" cy="4" r="12" fill="#fff6df" /><text x="82" y="10" textAnchor="middle" fontFamily="Anton, Impact, sans-serif" fontSize="18" fill="#15172a">?</text></g>
        <g className="fx tick"><circle cx="84" cy="6" r="11" fill="#3ddc84" /><path d="M78 6 l4 4 l8 -9" fill="none" stroke="#05200f" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" /></g>
        <g className="bod">
          {under}
          <ellipse cx="36" cy="102" rx="10" ry="5" fill={dark} /><ellipse cx="64" cy="102" rx="10" ry="5" fill={dark} />
          <g className="arm l"><ellipse cx="11" cy="70" rx="6" ry="11" fill={dark} /></g><g className="arm r"><ellipse cx="89" cy="70" rx="6" ry="11" fill={dark} /></g>
          {s.top && <path d={s.top} fill={s.cream ? "#fff1d6" : fill} />}
          <path d={s.body} fill={fill} />
          <ellipse className="bel" cx="50" cy="82" rx="22" ry="14" fill={light} opacity=".55" />
          <ellipse cx="34" cy="36" rx="10" ry="6" fill="#fff" opacity=".22" transform="rotate(-25 34 36)" />
          {s.one ? (<g className="eyes"><circle cx="50" cy="52" r="15" fill="#fff" /><g className="pu"><circle cx="51" cy="53" r="7.5" fill="#15172a" /><circle cx="54" cy="50" r="2.4" fill="#fff" /></g>
            <rect className="lid" x="34" y="36" width="32" height="32" rx="16" fill={color} /></g>)
            : (<g className="eyes"><ellipse cx="38" cy="52" rx="9" ry="10.5" fill="#fff" /><ellipse cx="62" cy="52" rx="9" ry="10.5" fill="#fff" />
              <g className="pu"><circle cx="39" cy="54" r="4.8" fill="#15172a" /><circle cx="63" cy="54" r="4.8" fill="#15172a" /><circle cx="41" cy="52" r="1.6" fill="#fff" /><circle cx="65" cy="52" r="1.6" fill="#fff" /></g>
              <rect className="lid" x="28" y="41" width="20" height="22" rx="10" fill={color} /><rect className="lid" x="52" y="41" width="20" height="22" rx="10" fill={color} /></g>)}
          {/* (the phone's result, 29 Nov: a tear when your team missed, rosy cheeks when it got it) */}
          <g className="fx tear"><path d="M31 61 q4 7 0 10 q-4 -3 0 -10z" fill="#8fd3ff" stroke="#15172a" strokeWidth="1" /></g>
          <g className="fx blush" fill="#ff7aa8"><ellipse cx="24" cy="66" rx="6" ry="3.5" /><ellipse cx="76" cy="66" rx="6" ry="3.5" /></g>
          <g fill="none" stroke="#15172a" strokeWidth="3" strokeLinecap="round"><path className="mo sm" d="M42 70 Q50 77 58 70" /><path className="mo fr" d="M42 75 Q50 68 58 75" /><path className="mo fl" d="M42 72 H58" /></g>
          <ellipse className="mo op" cx="50" cy="72" rx="4.5" ry="5" fill="#15172a" />
          {/* (its back, for the twerk: 30 Nov, the owner) */}
          <g className="bk"><ellipse cx="37" cy="88" rx="15" ry="12.5" fill={fill} stroke="#15172a" strokeOpacity=".5" strokeWidth="2.2" /><ellipse cx="63" cy="88" rx="15" ry="12.5" fill={fill} stroke="#15172a" strokeOpacity=".5" strokeWidth="2.2" /><ellipse cx="33" cy="83" rx="5" ry="3" fill="#fff" opacity=".28" /><ellipse cx="59" cy="83" rx="5" ry="3" fill="#fff" opacity=".28" /><path d="M50 70 V84" stroke="#15172a" strokeOpacity=".45" strokeWidth="2.2" strokeLinecap="round" /></g>
          {crown && <Crown kind={kind} className={typeof crown === "string" ? crown : undefined} />}
          {wear}
          <path className="mo big" d="M38 68 Q50 86 62 68 Z" fill="#15172a" />
        </g>
      </svg>
    </span>);
}

/* true once ms have gone by since key last changed (a mascot reacts when the stamps land, never before) */
export function useLater(key: string, ms: number) {
  const [on, setOn] = useState(false);
  useEffect(() => { setOn(false); const t = window.setTimeout(() => setOn(true), ms); return () => clearTimeout(t); }, [key, ms]);
  return on;
}

/* THE TV, 2 TEAMS: one mascot in each bottom corner of the stage, under its team's side of the score bar; away: the one
   out on a stroll (it isn't in its corner meanwhile) */
export function MascotCorners({ colors, moods, away, size = 116, show = [true, true], low }: { colors: [string, string]; moods: [Mood, Mood]; away?: number | null; size?: number; show?: [boolean, boolean]; low?: boolean }) {
  const k0 = useMascot(0), k1 = useMascot(1), c = low ? " low" : "";
  return (<>
    {show[0] && away !== 0 && <span className={"msc-corner l" + c} aria-hidden><Mascot kind={k0} color={colors[0]} mood={moods[0]} size={size} /></span>}
    {show[1] && away !== 1 && <span className={"msc-corner r" + c} aria-hidden><Mascot kind={k1} color={colors[1]} mood={moods[1]} size={size} delay={0.6} /></span>}
  </>);
}

/* THE WINNERS' WALK (28 Nov, the owner): at an answer, the team that scored walks out from its side along the bottom of
   the stage, celebrates ("Yay!", jumps, a spin) and walks back; nobody scored, nobody walks. With 3 to 8 teams, every
   team that got it walks out together, holding hands, and they celebrate together; more than four, and half come in
   from each side, so it takes no longer with 8 than with 1 (about 5 seconds, the owner: "don't make me wait"). They
   walk at the corners' height where nothing is written there; where something is, right along the bottom, and
   "Waiting for ... to tap Next" fades while they pass ("if there's no room, we need to fix"). Every so often while the
   answer is up. Motion off: nobody walks. */
const STAGE_H = 720, STAGE_W = 1280;
export type Walker = { t: number; kind: number; color: string };
type Group = { side: "l" | "r"; list: Walker[]; from: number; to: number };
/* big: a game's result and the night's winner, where they're the show: a size bigger (29 Nov, the owner, "can we have
   the celebratory mascot slightly bigger?") */
/* (a second sooner than before: 29 Nov, the owner, "the celebratory mascots are entering slightly too late"; game: the
   mini-game's key, or "t:" and a question round's theme, for its own celebration once a night: components/gameCheers) */
/* narrow: how much of the stage's width shows (a phone with no TV: its middle only), the walkers stop in it */
export function MascotParade({ walkers, on, side = "l", first = 3200, every = 15000, onAway, big, game, narrow }: {
  walkers: Walker[]; on: boolean; side?: "l" | "r"; first?: number; every?: number; onAway?: (ts: number[] | null) => void; big?: boolean; game?: string | (string | null)[] | null; narrow?: number;
}) {
  const gameRef = useRef(game); gameRef.current = game;
  /* (it walks on the stage itself, in the stage's own 1280 by 720, wherever this sits in the screen) */
  const anchor = useRef<HTMLSpanElement>(null), boxes = useRef<(HTMLDivElement | null)[]>([]);
  const [stageEl, setStageEl] = useState<HTMLElement | null>(null);
  useEffect(() => { setStageEl((anchor.current?.closest(".tv-stage") as HTMLElement | null) ?? null); }, []);
  const [walk, setWalk] = useState<{ w: number; top: number; low: boolean; groups: Group[]; n: number; free: number; cheer: Cheer; gc?: GameCheer | null } | null>(null);
  const [cheer, setCheer] = useState<Cheer | null>(null);
  const away = useRef(onAway); away.current = onAway;
  const list = useRef(walkers); list.current = walkers;
  const who = walkers.map((x) => x.t).join(",");
  useEffect(() => {
    if (!on || !who || motionOff()) return;
    let n = 0, timer = 0;
    const go = () => {
      const stage = anchor.current?.closest(".tv-stage") as HTMLElement | null, T = list.current;
      if (!stage || !T.length) return;
      const S = stage.getBoundingClientRect(), k = S.height / STAGE_H || 1;
      /* how far down what's written comes, above a line */
      const lowAbove = (floor: number) => { let low = 0;
        stage.querySelectorAll<HTMLElement>("*").forEach((el) => {
          if (el.closest(".msc, .msc-walk, .msc-corner, .op-curtains, .op-lights, .next-hint, .tv-note")) return;
          const own = [...el.childNodes].some((c) => c.nodeType === 3 && (c.textContent || "").trim()) || /^(IMG|svg|CANVAS|VIDEO|BUTTON)$/.test(el.tagName);
          if (!own) return;
          const r = el.getBoundingClientRect(); if (!r.width || !r.height) return;
          const b = (r.bottom - S.top) / k, tp = (r.top - S.top) / k;
          if (tp < floor) low = Math.max(low, b);
        }); return low; };
      /* the corners' height if nothing written comes down to it; else right along the bottom */
      let floor = STAGE_H - 58, room = floor - lowAbove(floor) - 10, low = false;
      if (room * 112 / 128 < 52) { floor = STAGE_H - 4; room = floor - lowAbove(floor) - 6; low = true; }
      /* the groups: one, or (more than four) half from each side; a pyramid of 5 or 6 all come in from one side */
      const layout = (split: boolean) => {
        const groups0 = split ? [{ side: "l" as const, list: T.slice(0, Math.ceil(T.length / 2)) }, { side: "r" as const, list: T.slice(Math.ceil(T.length / 2)) }]
          : [{ side, list: T }];
        const most = Math.max(...groups0.map((g) => g.list.length)), unit = most * 0.86 + 0.14;
        /* (60% of the free height: the rest is headroom for their jumps, a pyramid or a cup held up, 29 Nov; a result
           screen's a size bigger, whatever the room) */
        const w0 = Math.floor(Math.max(big ? (most > 1 ? 70 : 80) : 58, Math.min(most > 1 ? 88 : 116, room * 0.6 * 112 / 128, (STAGE_W * (split ? 0.46 : 0.6)) / unit)));
        const w = narrow ? Math.floor(Math.min(w0, (narrow * 0.92) / (groups0.length * unit))) : w0;   // (a size bigger, 30 Nov, the owner: "slightly bigger and more visible on a TV")
        const h = w * 128 / 112;
        const groups: Group[] = groups0.map((g) => { const len = w * (g.list.length * 0.86 + 0.14);
          const to = narrow ? (groups0.length === 1 ? (STAGE_W - len) / 2 : g.side === "l" ? STAGE_W / 2 - len - 6 : STAGE_W / 2 + 6)
            : g.side === "l" ? Math.max(30, (split ? STAGE_W * 0.25 : STAGE_W * 0.24) - len / 2) : Math.min(STAGE_W - len - 30, STAGE_W * 0.76 - len / 2);
          return { ...g, from: g.side === "l" ? -len - 30 : STAGE_W + 30, to }; });
        /* (the free room above them, in their own heights: what they can jump into without meeting a word) */
        const free = Math.max(0, room - h);
        return { w, h, groups, free };
      };
      const halves = layout(T.length > 4), whole = T.length > 4 ? layout(false) : halves;
      /* (the game's or theme's own, the first time tonight: four at most in a group, as the standard ones) */
      const gc = takeGameCheer(gameRef.current);
      const pick = gc ? { k: "game" as Cheer, whole: false } : pickCheer(T.length, halves.free / halves.h, whole.free / whole.h), L = pick.whole ? whole : halves;
      setWalk({ w: L.w, top: floor - L.h, low, groups: L.groups, n, free: L.free, cheer: pick.k, gc }); n++;
      timer = window.setTimeout(go, every);
    };
    timer = window.setTimeout(go, first);
    return () => { clearTimeout(timer); setWalk(null); away.current?.(null); };
  }, [on, who, side, first, every, big]);
  /* the walk: out to its spot, the celebration (jumps, "Yay!", a spin), then back the way it came; each group at once */
  useEffect(() => {
    if (!walk) return;
    let dead = false;
    const stage = anchor.current?.closest(".tv-stage") as HTMLElement | null;
    away.current?.(walk.groups.flatMap((g) => g.list.map((x) => x.t)));
    if (walk.low) stage?.classList.add("msc-walking");
    const one = async (el: HTMLDivElement, g: Group) => {
      /* (never higher than the free room above them: 29 Nov) */
      const at = (x: number, y = 0, r = 0) => `translate(${x}px, ${walk.top + Math.max(y, -walk.free)}px) rotate(${r}deg)`;
      const step = (frames: Keyframe[], ms: number, easing = "ease-in-out") => el.animate(frames, { duration: ms, easing, fill: "forwards" }).finished;
      /* (which way it faces: data-face, which the page's own redraws leave alone) */
      const face = (d: "l" | null) => { if (d) el.dataset.face = d; else delete el.dataset.face; };
      face(g.side === "r" ? "l" : null);
      await step([{ transform: at(g.from) }, { transform: at(g.to) }], 1600, "cubic-bezier(.3,.1,.4,1)"); if (dead) return;
      setCheer(walk.cheer);
      await runCheer(walk.cheer, { el, svg: [...el.querySelectorAll<SVGElement>(".msc-row > .msc > svg")], w: walk.w, h: walk.w * 128 / 112, side: g.side,
        at: (x = 0, y = 0, r = 0) => at(g.to + x, y, r), dead: () => dead }, walk.gc?.move);
      if (dead) return;
      setCheer(null); face(g.side === "l" ? "l" : null);
      await step([{ transform: at(g.to) }, { transform: at(g.from) }], 1500, "cubic-bezier(.6,0,.7,.9)");
    };
    void Promise.all(walk.groups.map((g, i) => (boxes.current[i] ? one(boxes.current[i]!, g) : Promise.resolve()))).then(() => {
      if (dead) return; stage?.classList.remove("msc-walking"); setWalk(null); away.current?.(null);
    }).catch(() => {});
    const els = [...boxes.current];
    return () => { dead = true; stage?.classList.remove("msc-walking"); els.forEach((el) => el?.getAnimations().forEach((a) => a.cancel())); };
  }, [walk]);
  return (<span ref={anchor} hidden>{stageEl && walk && createPortal(<>
    {walk.groups.map((g, gi) => (
      <div key={gi + ":" + walk.n} ref={(el) => { boxes.current[gi] = el; }} className={"msc-walk" + (g.list.length > 1 ? " linked" : "") + (walk.low ? " low" : "") + (g.side === "r" ? " from-r" : "") + (cheer ? " cheer cheer-" + cheer + (CHEER_FREE.includes(cheer) ? " free" : "") + (cheer === "game" && walk.gc ? " gm-" + walk.gc.move : "") : "")} aria-hidden>
        <div className="msc-row" style={{ ["--w" as string]: walk.w + "px" }}>
          {g.list.map((x, i) => (<Fragment key={x.t}>
            {/* (holding hands: a little joined hand between each two) */}
            {i > 0 && <span className="msc-hand" style={{ background: `linear-gradient(90deg, ${shade(g.list[i - 1].color, -0.35)}, ${shade(x.color, -0.35)})` }} />}
            <Mascot kind={x.kind} color={x.color} mood={cheer ? "yay" : "idle"} size={walk.w} delay={i * 0.11} style={{ ["--i" as string]: i }}
              wear={cheer === "game" && walk.gc && isWorn(walk.gc) ? wornOf(walk.gc, x.color, x.kind) : undefined} />
          </Fragment>))}
          {cheer && CHEER_SAYS[cheer] && <span className="msc-yay">{CHEER_SAYS[cheer]}</span>}
          {/* a game's own: its thing by each mascot (in its hand, on its head, over its face, above it, in front), its line, and what flies off it */}
          {cheer === "game" && walk.gc && <>
            {walk.gc.move === "curtain" ? <span className="msc-curtain" style={{ ["--n" as string]: g.list.length }}><i className="l" /><i className="r" /><span className="sign">{walk.gc.draw("#fff")}</span></span>
              : isWorn(walk.gc) ? null : g.list.map((x, i) => walk.gc!.draw(x.color, x.kind) == null ? null : <span key={"gp" + x.t} className={"msc-gp at-" + walk.gc!.slot + " gp-" + walk.gc!.move} style={{ ["--i" as string]: i }}>{walk.gc!.draw(x.color, x.kind)}</span>)}
            {walk.gc.say && <span className="msc-yay">{walk.gc.say}</span>}
            {walk.gc.fx && <span className={"msc-fx fx-" + walk.gc.fx}>{Array.from({ length: 12 }, (_, i) => <i key={i} style={{ ["--a" as string]: `${(i * 137.5) % 160 - 80}deg`, ["--d" as string]: 0.5 + ((i * 53) % 50) / 100, ["--t" as string]: `${0.2 + (i % 6) * 0.22}s`, ["--c" as string]: g.list[i % g.list.length].color }}>{walk.gc!.fx === "notes" ? (i % 2 ? "♫" : "♪") : FX_CHAR[walk.gc!.fx!]}</i>)}</span>}
          </>}
          {/* the hoops: one round each one's middle, its back half behind it, its front half in front */}
          {cheer === "hoop" && g.list.flatMap((x, i) => ["b", "f"].map((h) => <span key={h + x.t} className={"msc-hoop " + h} style={{ ["--i" as string]: i }}><i /></span>))}
          {cheer === "flip" && <span className="msc-dust" />}
          {/* the graduation cap, the cup, the mirror ball and its lights, the burst where two meet */}
          {cheer === "school" && <svg className="msc-cap" viewBox="0 0 60 40" aria-hidden><path d="M30 2 L58 13 L30 24 L2 13 Z" fill="#15172a" stroke="#3a3f66" strokeWidth="1.2" /><path d="M14 18 V28 Q30 36 46 28 V18 L30 24 Z" fill="#23264a" /><path d="M30 13 L48 19 V30" fill="none" stroke="#f5c518" strokeWidth="1.6" /><circle cx="48" cy="32" r="2.6" fill="#f5c518" /></svg>}
          {cheer === "trophy" && <svg className="msc-cup" viewBox="0 0 60 70" aria-hidden><defs><linearGradient id={"cup" + walk.n} x1="0" x2="1"><stop offset="0" stopColor="#ffe58a" /><stop offset=".5" stopColor="#f5c518" /><stop offset="1" stopColor="#b8860b" /></linearGradient></defs>
            <path d="M14 6 H46 V22 A16 16 0 0 1 14 22 Z" fill={`url(#cup${walk.n})`} /><path d="M14 10 H5 A9 9 0 0 0 16 30 M46 10 H55 A9 9 0 0 1 44 30" fill="none" stroke="#f5c518" strokeWidth="3.4" />
            <rect x="26" y="37" width="8" height="12" fill="#d4a514" /><rect x="17" y="49" width="26" height="7" rx="2" fill="#f5c518" /><rect x="13" y="56" width="34" height="8" rx="2" fill="#8a5a2b" />
            <path className="tw" d="M6 0 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z M54 34 l1.5 4 4 1.5 -4 1.5 -1.5 4 -1.5 -4 -4 -1.5 4 -1.5z" fill="#fff6df" /></svg>}
          {cheer === "disco" && <><span className="msc-ball"><svg viewBox="0 0 40 40" aria-hidden><circle cx="20" cy="20" r="18" fill="#c8cad8" /><g stroke="#7a7d92" strokeWidth=".8"><path d="M2 20H38M5 11H35M5 29H35M20 2V38M11 4V36M29 4V36" /></g><circle cx="14" cy="13" r="3" fill="#fff" /></svg></span><span className="msc-lights">{[0, 1, 2, 3, 4].map((i) => <i key={i} style={{ ["--i" as string]: i }} />)}</span></>}
          {(cheer === "five" || cheer === "bump") && <span className="msc-burst" />}
          {cheer === "pop" && <span className="msc-pop">{Array.from({ length: 10 + 6 * g.list.length }, (_, i) => { const a = (i * 137.5) % 180, d = 0.55 + ((i * 53) % 45) / 100;
            return <i key={i} style={{ ["--a" as string]: `${a - 90}deg`, ["--d" as string]: d, ["--c" as string]: i % 3 === 2 ? "var(--color-gold)" : g.list[i % g.list.length].color, ["--t" as string]: `${(i % 5) * 0.03}s` }} />; })}</span>}
        </div>
      </div>))}
  </>, stageEl)}</span>);
}

/* what flies off a game's own celebration (plain characters, drawn in the game's font, never emoji) */
const FX_CHAR: Record<string, string> = { sparkle: "✦", hearts: "♥", notes: "♪", cash: "$", flash: "●", bolt: "ϟ", bubbles: "○", neon: "●" };
/* the room's picks, for a list of teams */
export const useMascotPicks = () => useContext(Picks);
/* a mascot that waits (thinking) and takes its mood at a set time after it comes up: at a reveal, when its team's stamp
   lands */
export function MascotAt({ kind, color, mood, at, size, delay }: { kind: number; color: string; mood: Mood; at: number; size: number; delay?: number }) {
  const [now, setNow] = useState<Mood>("think");
  useEffect(() => { setNow("think"); const t = window.setTimeout(() => setNow(mood), at * 1000); return () => clearTimeout(t); }, [mood, at]);
  return <Mascot kind={kind} color={color} mood={now} size={size} delay={delay} />;
}

/* the captain's phone, in the lobby: the team's mascot, eight to tap (the one picked hops, with a tick) */
export function MascotPick({ value, color, busy, onPick, taken }: { value: number; color: string; busy?: boolean; onPick: (k: number) => void; taken?: Set<number> }) {
  return (<>
    <div className="field-label !mb-0">Pick your team&rsquo;s mascot</div>
    <div className="grid grid-cols-4 gap-2" role="group" aria-label="Your team’s mascot">
      {Array.from({ length: MASCOT_COUNT }, (_, k) => { const on = value === k, gone = !on && !!taken?.has(k); return (
        <button key={k} type="button" className={"msc-pick" + (gone ? " taken" : "")} aria-pressed={on} aria-label={gone ? `Mascot ${k + 1}, taken` : `Mascot ${k + 1}`} disabled={busy || gone} onClick={() => onPick(k)}>
          <Mascot kind={k} color={color} mood={on ? "sent" : "idle"} size={46} delay={k * 0.3} key={on ? "on" : "off"} /></button>); })}
    </div>
  </>);
}

/* a team's mascot wearing its team's letter (the lobby's boxes, the phones' team buttons) */
export function MascotLetter({ kind, color, letter, size, delay }: { kind: number; color: string; letter: string; size: number; delay?: number }) {
  return (<span className="msc-letter" style={{ width: size }}><Mascot kind={kind} color={color} size={size} delay={delay} />
    <span className="ml" style={{ background: color, fontSize: Math.max(9, Math.round(size * 0.3)) }}>{letter}</span></span>);
}
