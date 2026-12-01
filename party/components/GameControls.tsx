"use client";
/* DURING THE GAME, BEHIND YOUR NAME (1 Dec, the owner): two small extras on the panel your name opens, in every setup.
   - The sound: the four switches of Settings' Sound box (MC lines, sounds and effects, clock tick, music), for the
     host and Team A's captain (with 2 teams and no host: Team A's captain). They change the TV's own settings (with no
     TV: the phone running the game's), and show them as it has them.
   - Skip this game: the game on now (a mini-game or a round of questions) stops, its points are taken back, and the
     night goes straight on to the next game. The host's; with 2 teams and no host, either captain asks and the other
     agrees (the same as new scores). Not on the night's intro, a pick, a game's own result, sudden death or the end. */
import { useEffect, useState, type ReactNode } from "react";
import { sendQuiet } from "@/lib/supabase";
import { SOUND_KEYS, type SoundSwitches } from "@/lib/game";
import { useNoTv } from "./NoTv";

const NAMES: Record<keyof SoundSwitches, string> = { mc: "MC lines", sound: "Sounds and effects", tick: "Clock tick", music: "Music" };

/* big: one switch a line, larger (the name panel's Sound tab, 2 Dec); extra: under the switches (the volume slider) */
export function SoundCard({ code, snd, big, extra }: { code: string; snd?: SoundSwitches; big?: boolean; extra?: ReactNode }) {
  const noTv = useNoTv();
  const [pending, setPending] = useState<Partial<SoundSwitches>>({}), [err, setErr] = useState(false);
  /* the TV's word is the last word: a change shows at once, until the TV's own comes back */
  useEffect(() => { if (snd) setPending((p) => Object.fromEntries(Object.entries(p).filter(([k, v]) => snd[k as keyof SoundSwitches] !== v))); }, [snd]);
  if (!snd) return null;
  const set = (k: keyof SoundSwitches, v: boolean) => {
    setPending((p) => ({ ...p, [k]: v })); setErr(false);
    sendQuiet(code, "setup", { sound: { [k]: v } }).catch(() => { setErr(true); setPending((p) => { const n = { ...p }; delete n[k]; return n; }); });
  };
  return (
    <div className="card flex flex-col gap-2">
      <div className="eyebrow" style={{ color: "var(--color-gold)" }}>{noTv ? "Sound on the phone running the game" : "Sound on the TV"}</div>
      <div className={big ? "np-sw" : "grid grid-cols-2 gap-x-3 gap-y-1"}>
        {SOUND_KEYS.map((k) => { const on = pending[k] ?? snd[k];
          return (
            <button key={k} type="button" role="switch" aria-checked={on} onClick={() => set(k, !on)} className="flex items-center justify-between gap-2 text-left min-h-[44px] min-w-0">
              <span className={(big ? "text-16" : "text-14") + " font-bold leading-tight min-w-0"}>{NAMES[k]}</span>
              <span className="relative shrink-0 block w-[40px] h-[24px] rounded-full transition-colors" style={{ background: on ? "var(--color-gold)" : "rgba(255,255,255,.14)" }}>
                <span className="absolute top-[3px] w-[18px] h-[18px] rounded-full bg-white transition-all" style={{ left: on ? 19 : 3, boxShadow: "0 1px 4px rgba(0,0,0,.4)" }} />
              </span>
            </button>); })}
      </div>
      {extra}
      {err && <p className="text-13 font-bold" role="alert" style={{ color: "var(--color-no)" }}>That didn&rsquo;t reach {noTv ? "the phone running the game" : "the TV"}. Try again.</p>}
    </div>);
}

/* name: the game on now ("Guess the Flag", "Round 3"); ask: a captain with no host, the other captain agrees */
export function SkipCard({ name, ask, busy, waiting, go, trigger }: { name?: string; ask?: boolean; busy?: boolean; waiting?: boolean; go: () => void;
  trigger?: (p: { title: string; sub: string; disabled: boolean; ask: () => void }) => ReactNode }) {
  if (!name) return null;
  const sure = () => { if (window.confirm(`Skip ${name}? Its points are taken back, and the night goes straight to the next game.${ask ? " The other captain has to agree." : ""}`)) go(); };
  /* (the name panel's Host row, 2 Dec) */
  if (trigger) return <>{trigger({ title: ask ? "Ask to skip this game" : "Skip this game", sub: waiting ? "One request at a time: wait for the open one first." : `${name}: no points, straight to the next game.`, disabled: !!(busy || waiting), ask: sure })}</>;
  return (
    <div className="flex flex-col items-center gap-1 text-center">
      <button type="button" className="btn btn-sm btn-ghost" disabled={busy || waiting}
        onClick={sure}>
        {ask ? "Ask to skip this game" : "Skip this game"}</button>
      <span className="text-12 text-[var(--color-ink-3)]">{waiting ? "One request at a time: wait for the open one first." : `${name}: no points, straight to the next game.`}</span>
    </div>);
}
