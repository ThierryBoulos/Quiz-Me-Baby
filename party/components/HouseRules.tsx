"use client";
import { soundTest } from "@/lib/mcVoice";
import { useEffect, useState, type ReactNode } from "react";
import { DataPrivacy } from "@/components/Privacy";
import { useNoTv } from "./NoTv";
import { DEFAULTS, type Settings } from "@/lib/settings";
import { getMotionPref, setMotionPref } from "./Marquee";

/* THE HOUSE RULES — every setting, on two tabs (General, Timers). The Settings
   page shows them for this device; the host's "Settings" (Setup, Advanced)
   shows the very same controls for the TV, where each change is sent to the TV
   and saved there (remote: no test sounds, as they would play on the phone). */
/* every clock in the game, on its own tab (2 Dec, the owner: as Setup has it now, one list of games, Standard Trivia one
   of them): first the clocks of every game (a contest, typing after a buzz, sudden death), then each game's own, in
   Setup's order */
type Timer = [keyof Settings, string, number[], string?];
const STANDARD_TIMERS: Timer[] = [
  ["tContest", "Answering a contest", [10, 15, 20, 30], "No host: how long a captain has to answer the other captain's contest before the game's call stands."],
  ["tDishType", "Time to type after a buzz", [5, 10, 15, 20], "Guess the Cocktail or Dish, Guess the Airport and sudden death."],
  ["tSudden", "Sudden death: time to answer", [15, 20, 30, 45, 60], "The clock stops at a buzz. No host: also the Battle's tie-breaker question."],
];
const MINI_TIMERS: Timer[] = [
  ["tQuestion", "Standard Trivia: main question", [15, 30, 45, 60, 75, 90, 120]],
  ["tSteal", "Standard Trivia: steal", [10, 15, 20, 30, 45, 60]],
  ["tFriend", "Standard Trivia: Call a Friend", [20, 30, 45, 60, 90]],
  ["tMini", "Closest To Wins", [30, 45, 60, 75, 90, 120]],
  ["tAuction", "The Auction: naming time", [20, 30, 45, 60, 90]],
  ["tSay", "Don't Say the Same as Me", [10, 15, 20, 30, 45]],
  ["tMap", "Guess the Map", [30, 45, 60, 90, 120]],
  ["tFlag", "Guess the Flag", [10, 15, 20, 30]],
  ["tPin", "Drop the Pin", [30, 45, 60, 90]],
  ["tAirport", "Guess the Airport", [20, 30, 45, 60]],
  ["tMajority", "Majority Rules: per question", [10, 15, 20, 30]],
  ["tDishStep", "Guess the Cocktail or Dish: a new ingredient every", [2, 3, 4, 5]],
  ["tSee", "What Do You See?: per picture", [15, 20, 25, 30]],
  ["tFoolWrite", "Fool Me Twice: writing a lie", [30, 45, 60, 75, 90]],
  ["tFoolPick", "Fool Me Twice: picking the truth", [15, 20, 30, 45]],
  ["tRoulette", "Russian Roulette", [30, 45, 60, 75, 90]],
  ["tBattleHost", "Battle, with a host: per question (out loud)", [5, 7, 10, 15]],
  ["tBattleTyped", "Battle, no host: per question (typed)", [10, 15, 20, 30]],
  ["tStakesPick", "Secret Stakes: placing a bet", [10, 15, 20, 30, 45]],
  ["tStakesQ", "Secret Stakes: answering", [30, 45, 60, 75, 90]],
];
const TIMER_KEYS = [...STANDARD_TIMERS, ...MINI_TIMERS].map(([k]) => k);

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return <section className="card flex flex-col gap-4"><h2 className="eyebrow" style={{ color: "var(--color-gold)" }}>{title}</h2>{children}</section>;
}
export function Toggle({ on, set, title, help }: { on: boolean; set: (v: boolean) => void; title: string; help?: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={() => set(!on)} className="flex items-center justify-between gap-4 text-left min-h-[48px]">
      <span><span className="block font-bold text-16">{title}</span>{help && <span className="block text-13 text-[var(--color-ink-2)] mt-0.5">{help}</span>}</span>
      <span className="relative shrink-0 block w-[60px] h-[34px] rounded-full transition-colors" style={{ background: on ? "var(--color-gold)" : "rgba(255,255,255,.14)" }}>
        <span className="absolute top-[3px] w-[28px] h-[28px] rounded-full bg-white transition-all" style={{ left: on ? 29 : 3, boxShadow: "0 2px 6px rgba(0,0,0,.4)" }} />
      </span>
    </button>);
}

/* every animation on this device, on every screen (Marquee.tsx: useMotion, motionOff; the owner, 11 Nov) */
function MotionToggle() {
  const [on, setOn] = useState(true);
  useEffect(() => { setOn(getMotionPref() !== "off"); }, []);
  return <Toggle on={on} set={(v) => { setOn(v); setMotionPref(v ? "auto" : "off"); }} title="Animation" help="The lights, the celebration, the scores adding up: on every screen, always. Off: everything holds still." />;
}

function Timers({ list, s, set }: { list: Timer[]; s: Settings; set: (p: Partial<Settings>) => void }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-4">
      {list.map(([k, label, opts, help]) => {
        const v = Number(s[k]), all = opts.includes(v) ? opts : [...opts, v].sort((x, y) => x - y);
        return (
          <div key={k} className="flex flex-col gap-2 min-w-0">
            <label className="field-label !mb-0 leading-snug" htmlFor={"t-" + k}>{label}</label>
            <select id={"t-" + k} className="input !text-16 cursor-pointer" value={v} onChange={(e) => set({ [k]: Number(e.target.value) } as Partial<Settings>)}>
              {all.map((n) => <option key={n} value={n}>{n} sec{n === DEFAULTS[k] ? " (default)" : ""}</option>)}
            </select>
            {help && <span className="text-12 text-[var(--color-ink-3)] leading-snug">{help}</span>}
          </div>); })}
    </div>);
}


/* the timers on their own: with no host, what the captain who starts the game can change (Setup, Timers) */
export function TimersOnly({ s, set }: { s: Settings; set: (p: Partial<Settings>) => void }) {
  const changed = TIMER_KEYS.some((k) => s[k] !== DEFAULTS[k]);
  return (<>
    <Section title="Every game"><Timers list={STANDARD_TIMERS} s={s} set={set} /></Section>
    <Section title="The games"><Timers list={MINI_TIMERS} s={s} set={set} /></Section>
    <button type="button" className="btn btn-sm btn-ghost self-center" disabled={!changed}
      onClick={() => set(Object.fromEntries(TIMER_KEYS.map((k) => [k, DEFAULTS[k]])) as Partial<Settings>)}>Back to the default timers</button>
  </>);
}
export function HouseRules({ s, set, tab, pick, played, onForget, addQuestion, remote = false }: {
  s: Settings; set: (p: Partial<Settings>) => void; tab: "general" | "timers"; pick: (t: "general" | "timers") => void;
  played: number; onForget: () => void; addQuestion?: ReactNode; remote?: boolean }) {
  /* with no TV, the phone running the game plays the part (the 4 Nov audit, 3.1) */
  const noTv = useNoTv(), the = noTv ? "the phone running the game" : "the TV";
  const changed = TIMER_KEYS.some((k) => s[k] !== DEFAULTS[k]);
  return (<>
      <div className="grid grid-cols-2 gap-2" role="tablist" aria-label="Settings">
        {([["general", "General"], ["timers", "Timers"]] as const).map(([k, label]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} className={"btn " + (tab === k ? "btn-gold" : "btn-ghost")} onClick={() => pick(k)}>{label}</button>))}
      </div>

      {tab === "timers" ? (<>
        <Section title="Every game">
          <Timers list={STANDARD_TIMERS} s={s} set={set} />
        </Section>
        <Section title="The games">
          <Timers list={MINI_TIMERS} s={s} set={set} />
        </Section>
        <button type="button" className="btn btn-sm btn-ghost self-center" disabled={!changed}
          onClick={() => set(Object.fromEntries(TIMER_KEYS.map((k) => [k, DEFAULTS[k]])) as Partial<Settings>)}>Back to the default timers</button>
      </>) : (<>
      <Section title="Gameplay">
        <Toggle on={s.noRepeat} set={(v) => set({ noRepeat: v })} title="New questions first" help={`${noTv ? "The phone running the game" : "The TV"} remembers every question played. Once all new questions are used, played ones return. You can reset anytime from the lobby.`} />
        <Toggle on={s.alternateFirst} set={(v) => set({ alternateFirst: v })} title="In a 2-teams setup, alternate which team answers first each round" help="Off = Team A always goes first." />
        <Toggle on={s.flagAway} set={(v) => set({ flagAway: v })} title="Flag phones that leave the game during a question" help={`Someone switches app or tab while a question is up (a search, a chatbot)? ${noTv ? "The phone running the game says so" : "The TV says so"}, and the host can track that.`} />
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <span className="text-14 text-[var(--color-ink-2)]">{played} question{played === 1 ? "" : "s"} marked as played{remote ? ` on ${the}` : ""}.</span>
          <button type="button" className="btn btn-sm" disabled={!played}
            onClick={() => { if (window.confirm(remote ? `Forget every played question on ${the}?` : "Forget every played question on this device?")) onForget(); }}>Forget played questions</button>
        </div>
      </Section>
      {addQuestion && <Section title="Add a question">{addQuestion}</Section>}
      {/* (1 Dec, the owner: one switch each, as compact as possible; Imad's switch retired, the MC is a voice now) */}
      <Section title="Sound">
        <p className="text-13 text-[var(--color-ink-2)] -mt-2">{noTv ? "On the phone running the game." : "On the TV."}</p>
        {/* (a Test beside each, for that one only: 2 Dec, the owner) */}
        {([["mc", "MC lines"], ["sound", "Sounds and effects"], ["tick", "Clock tick, last 10 seconds"], ["music", "Music"]] as const).map(([k, title]) => (
          <div key={k} className="flex items-center gap-3">
            <div className="flex-1 min-w-0 flex flex-col"><Toggle on={s[k]} set={(v) => set({ [k]: v })} title={title} /></div>
            {!remote && <button type="button" className="btn btn-sm btn-ghost shrink-0" disabled={!s[k]} onClick={() => soundTest(k)}>Test</button>}
          </div>))}
        <div className="flex flex-col gap-2">
          <label className="field-label !mb-0" htmlFor="vol">Volume: {Math.round(s.volume * 100)}%</label>
          <input id="vol" type="range" min={0} max={1} step={0.05} value={s.volume} onChange={(e) => set({ volume: Number(e.target.value) })} className="w-full h-11 accent-[var(--color-gold)]" />
        </div>
      </Section>

      {!remote && <Section title="This screen"><MotionToggle /></Section>}

      </>)}
      <DataPrivacy />
  </>);
}
