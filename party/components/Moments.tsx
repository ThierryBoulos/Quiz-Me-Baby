"use client";
/* MOMENTS WITH THEIR OWN SCENE (idea 7, the owner's picks, 29 Nov). On the TV, once, a moment after the answer is up:
   - nobody scores: a tumbleweed rolls across the floor, bouncing, a little dust where it lands, a gust behind it
     ("the stage plays the tumbleweed, but more realistic");
   - every team gets it: two spotlights swing in and confetti cannons fire from both corners (option A);
   - a steal comes off (2 teams: there are no steals with 3 to 8): the stealing team's mascot tiptoes in in a burglar's
     mask, takes the gold star from the other team's mascot and runs off with it in a sack (option B);
   - the lead changing hands: nothing here (it goes with the leaderboard screen, still to come).
   It plays on the stage itself (1280 by 720), over everything, touching nothing; the corner mascots step aside while the
   thief is on. The tumbleweed rolls across the whole screen, edge to edge; if the screen moves on while it rolls, it
   fades out at once, with its dust and its gust, so nothing of it is left over the next screen (2 Dec, the owner).
   Motion off: no moments. */
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { Mascot } from "./Mascot";
import { motionOff } from "./Marquee";
import { hush, playSound } from "@/lib/sound";

export type Moment = { k: "none" } | { k: "all" } | { k: "steal"; thief: { kind: number; color: string }; victim: { kind: number; color: string } };

/* the tumbleweed: a ball of dry twigs, tangled, drawn once (the same every time: a seeded tangle) */
const TWIGS = (() => { let x = 7; const r = () => { x = (x * 16807) % 2147483647; return x / 2147483647; }; const out: string[] = [];
  for (let i = 0; i < 46; i++) { const a = r() * Math.PI * 2, b = a + 1.2 + r() * 2.2, rr = 18 + r() * 30, cx = 60 + Math.cos(a) * r() * 16, cy = 60 + Math.sin(a) * r() * 16;
    const p = (t: number, k: number) => [cx + Math.cos(t) * rr * k, cy + Math.sin(t) * rr * k].map((v) => v.toFixed(1)).join(" ");
    out.push(`M${p(a, 1)} Q${p((a + b) / 2, 1.25 + r() * .35)} ${p(b, 1)}`); }
  return out; })();
function Tumbleweed() {
  return (<svg viewBox="0 0 120 120" className="mo-tw" aria-hidden>
    <g fill="none" strokeLinecap="round">
      {TWIGS.map((d, i) => <path key={i} d={d} stroke={["#b08850", "#8c6a3c", "#c9a46c", "#73552d"][i % 4]} strokeWidth={i % 5 === 0 ? 2.6 : i % 3 === 0 ? 1.2 : 1.8} opacity={.92} />)}
    </g></svg>);
}
const CONF = ["#31c9f7", "#ff4d82", "#3ddc84", "#f5c518", "#b18cff", "#ff9f43", "#ffffff"];
/* the tumbleweed's roll (3.6 s, app/globals.css moRoll) and a breath after it */
const ROLL_MS = 3800;
/* (the screen moving on while it rolls: how long it takes to fade out, app/globals.css .mo-leave) */
const LEAVE_MS = 200;
/* its way across the whole screen, right to left, whatever shape the screen is (2 Dec, the owner: "make the tumbleweed go
   across the entire screen from right to left, not half of it"): from just off the screen's right edge to just off its
   left, in the stage's own px. The TV's stage is the whole screen on a 16:9 TV, narrower in a wide laptop window; a
   phone with no TV shows the middle of its stage (held upright) or a stage narrower than itself (held sideways) */
function across(stage: HTMLElement | null): CSSProperties {
  const r = stage?.getBoundingClientRect(), k = r && r.width ? r.width / 1280 : 1;
  const x0 = r ? -r.left / k : 0, x1 = r ? (window.innerWidth - r.left) / k : 1280;
  const a = Math.round(x1 + 40), d = Math.round(x0 - 84 - 40 - a);   // (84: the tumbleweed's own width)
  return { ["--tw-a" as string]: a + "px", ["--tw-d" as string]: d + "px" } as CSSProperties;
}

/* fast: a phone with no TV, the steal ("make it short", then "it's too fast, slow down", "still way too fast": 30 Nov, the
   owner): slower than the TV's, since a phone shows only the middle of the stage and the thief crosses it sooner */
export function MomentLayer({ m, id, at = 0.9, fast }: { m: Moment | null; id: string; at?: number; fast?: boolean }) {
  const rate = fast ? 0.65 : 1;
  const [stage, setStage] = useState<HTMLElement | null>(null), [on, setOn] = useState(false);
  const [anchor, setAnchor] = useState<HTMLSpanElement | null>(null), [gone, setGone] = useState(false);
  /* (the moment playing: it can outlive its screen, the tumbleweed's; and the tumbleweed's way across the screen) */
  const [shown, setShown] = useState<Moment | null>(null), [path, setPath] = useState<CSSProperties>({});
  const rolling = useRef(0), leave = useRef(0), [leaving, setLeaving] = useState(false), stageRef = useRef<HTMLElement | null>(null), [n, setN] = useState(0);
  stageRef.current = stage;
  useEffect(() => { setStage((anchor?.closest(".tv-stage") as HTMLElement | null) ?? null); }, [anchor]);
  useEffect(() => {
    /* (the screen moving on: a tumbleweed still rolling, its dust and its gust fade out at once, in a fifth of a
       second, never carrying on over the next screen: 2 Dec, the owner, "speed up, or just stop. Don't overlay on the
       next screen") */
    clearTimeout(leave.current); leave.current = 0;
    if (rolling.current) { clearTimeout(rolling.current); rolling.current = 0; setLeaving(true); leave.current = window.setTimeout(() => { leave.current = 0; setOn(false); setLeaving(false); }, LEAVE_MS); }
    else { setOn(false); setLeaving(false); }
    setGone(false);
    /* (a steal's sound, "Sneaky": the owner's pick, 30 Nov; with the thief, or on its own with motion off. The tumbleweed's
       and the confetti's: the owner's picks, 2 Dec. The thief's sound is the steal's whole show: the points' chime,
       which would land in the middle of it, isn't played; a tumbleweed after a WRONG stamp is quiet: lib/sound.ts) */
    const snd = m ? window.setTimeout(() => { if (m.k === "steal") { hush(["s-point"], 3000); playSound("sneaky"); } else playSound(m.k === "none" ? "nobody" : "everybody"); }, at * 1000) : 0;
    if (!m || motionOff()) return () => clearTimeout(snd);
    /* (the thief: the other mascot's face falls the moment its star goes, a little under half way) */
    const a = window.setTimeout(() => {
      clearTimeout(rolling.current); rolling.current = 0; clearTimeout(leave.current); leave.current = 0; setLeaving(false);
      if (m.k === "none") { setPath(across(stageRef.current)); rolling.current = window.setTimeout(() => { rolling.current = 0; setOn(false); }, ROLL_MS); }
      setShown(m); setN((x) => x + 1); setOn(true);
    }, at * 1000);
    const b = m.k === "none" ? 0 : window.setTimeout(() => setOn(false), at * 1000 + (m.k === "steal" ? 4700 : 3800) / rate),
      c = window.setTimeout(() => setGone(true), at * 1000 + 2100 / rate);
    return () => { clearTimeout(a); clearTimeout(b); clearTimeout(c); clearTimeout(snd); };
  }, [id, m?.k, at]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { clearTimeout(rolling.current); clearTimeout(leave.current); }, []);
  /* (the steal is the whole show: the corner mascots step aside when the thief comes in and stay out of sight till the
     next screen, so no sad one and no cheering one after it: 29 Nov, the owner) */
  const [thief, setThief] = useState(false);
  useEffect(() => { setThief(false); }, [id]);
  useEffect(() => { if (on && shown?.k === "steal") setThief(true); }, [on, shown?.k]);
  useEffect(() => { if (!on || rate === 1 || !stage) return; const r = requestAnimationFrame(() => stage.querySelectorAll(".moment, .moment *").forEach((e) => e.getAnimations().forEach((a) => { a.playbackRate = rate; }))); return () => cancelAnimationFrame(r); }, [on, rate, stage]);
  useEffect(() => { if (!stage) return; stage.classList.toggle("moment-thief", thief); return () => stage.classList.remove("moment-thief"); }, [thief, stage]);
  return (<span ref={setAnchor} hidden>{stage && on && shown && createPortal(
    <div key={n} className={"moment mo-" + shown.k + (leaving ? " mo-leave" : "")} style={shown.k === "none" ? path : undefined} aria-hidden>
      {shown.k === "none" && <><div className="mo-gust"><i /><i /><i /></div><div className="mo-roll"><div className="mo-spin"><Tumbleweed /></div></div><div className="mo-dust"><i /><i /><i /></div></>}
      {shown.k === "all" && <>
        <div className="mo-beams"><b className="l" /><b className="r" /></div>
        {(["l", "r"] as const).map((s) => <div key={s} className={"mo-cannon " + s}>{Array.from({ length: 34 }, (_, i) => {
          const ang = (s === "l" ? 1 : -1) * (14 + ((i * 37) % 46)), dist = 380 + ((i * 53) % 260);
          return <i key={i} style={{ ["--ang" as string]: ang + "deg", ["--dist" as string]: dist + "px", ["--c" as string]: CONF[i % CONF.length], ["--t" as string]: (i % 9) * 0.035 + "s", ["--sp" as string]: ((i * 97) % 720 - 360) + "deg" }} />; })}</div>)}
      </>}
      {shown.k === "steal" && <>
        <div className="mo-victim"><Mascot kind={shown.victim.kind} color={shown.victim.color} mood={gone ? "wrong" : "idle"} size={70} key={gone ? "w" : "i"} /><span className="mo-star"><svg viewBox="0 0 40 40"><polygon points="20,2 25,15 39,15 28,24 32,38 20,30 8,38 12,24 1,15 15,15" fill="#f5c518" stroke="#8a6a0a" strokeWidth="1.5" /></svg></span></div>
        <div className="mo-thief"><span className="who"><Mascot kind={shown.thief.kind} color={shown.thief.color} mood="think" size={70} />
          <svg className="mask" viewBox="0 0 60 20"><path d="M2 6 Q30 -2 58 6 L56 14 Q44 18 34 12 L26 12 Q16 18 4 14 Z" fill="#15172a" /><ellipse cx="18" cy="9" rx="6" ry="3.5" fill="#fff" /><ellipse cx="42" cy="9" rx="6" ry="3.5" fill="#fff" /></svg></span>
          <span className="sack"><svg viewBox="0 0 50 56"><path d="M14 14 Q6 30 8 46 Q10 54 25 54 Q40 54 42 46 Q44 30 36 14 Z" fill="#8a6a4a" stroke="#4a3220" strokeWidth="2" /><path d="M14 14 L36 14 L30 6 L20 6 Z" fill="#6b4f33" /><polygon points="25,22 28,30 36,30 30,35 32,43 25,38 18,43 20,35 14,30 22,30" fill="#f5c518" /></svg></span></div>
      </>}
    </div>, stage)}</span>);
}
