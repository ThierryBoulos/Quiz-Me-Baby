/* Guess the Cocktail or Dish's result, the cocktail bar, full screen (2 Dec, the owner's pick: option A2; the owner's
   change the same day: no rows of little mascots along the top and the bottom, only the winner's mascot comes in at
   the bottom, shakes its cocktail shaker for a few seconds and leaves). Its timing, the same on the TV and on every
   phone, every setup: components/DishBar.tsx draws it.
   - 0.6 s: the shakers go, a glass a beat for every team at once (0.62 s with 2 teams, 0.42 s with 3 to 8, quicker
     when a team got many, so the winner is always in by about 3 s);
   - as each team finishes (in place order, the last place first, the winner last): its place and points under it;
   - the winner: the spotlight, the cherry, the confetti; its mascot comes in at the bottom with its shaker;
   - the line ("Brainiac Beast +10"); then each team's points fly up into its total, its mascot riding them, the
     winner's first and biggest, into the game's own header on top (the TV's, or with no TV the phone's), whose totals
     roll up as they land; the winner's mascot leaves; about 6 s in all. */
import { useEffect, useState, useSyncExternalStore } from "react";

export type DishFacts = { got: number[]; places: number[]; award: number[] };

export function dishPlan(d: DishFacts) {
  const k = d.got.length, top = Math.max(1, ...d.got), beat = Math.min(k === 2 ? 0.62 : 0.42, 2.2 / top), start = 0.6;
  const poured = (t: number) => start + Math.max(1, d.got[t] || 0) * beat + 0.1;
  /* each place comes up once its teams have poured, and never before the place under it (the last place first) */
  const ps = [...new Set(d.places)].sort((a, b) => b - a), at = new Map<number, number>();
  let prev = 0;
  for (const p of ps) { const mine = d.places.map((x, t) => (x === p ? poured(t) : 0)); const v = Math.max(...mine, prev ? prev + 0.15 : 0); at.set(p, v); prev = v; }
  const done = (t: number) => at.get(d.places[t]) ?? prev;
  const win = prev + 0.25, line = win + 0.45, fly = win + 1;
  const flyOf = (t: number) => fly + Math.max(0, d.places[t] - 1) * 0.08, land = (t: number) => flyOf(t) + 0.8;
  const paid = d.award.map((a, t) => (a > 0 ? t : -1)).filter((t) => t >= 0);
  const best = paid.length ? Math.min(...paid.map((t) => d.places[t])) : 0;
  /* the winner's points landing, for the other screens' sounds and waits (the phones' result, the totals on top) */
  const winLand = paid.length ? Math.min(...paid.filter((t) => d.places[t] === best).map(land)) : line;
  const counted = paid.length ? Math.max(...paid.map(land)) + 0.45 : line + 0.5;
  /* the winner's mascot: in with the spotlight, shaking, out again */
  const out = win + 3.3;
  return { k, beat, start, done, win, line, fly, flyOf, land, winLand, counted, out, end: Math.max(counted, out + 0.6) };
}
export type DishPlan = ReturnType<typeof dishPlan>;

/* THE GAME'S OWN HEADER WHILE THE BAR PLAYS (2 Dec, the owner: "Use the headers we currently have during the games. Don't
   create something new"): the bar sits under the header (the TV's, 2 teams or 3 to 8; with no TV, the phone's own) and
   its points fly into that header's totals. Meanwhile each total waits at what it was until its team's points land, then
   rolls up there (components/GameParts.tsx Hud, components/many/PartsMany.tsx HudMany). Set by the bar while it plays
   on this screen (components/DishBar.tsx); nothing set (motion off, no bar on this screen): the header as always. */
type DishHold = { award: number[]; until: number[] };
let hold: DishHold | null = null;
const subs = new Set<() => void>();
export function setDishHold(h: DishHold | null) { hold = h; subs.forEach((f) => f()); }
const sub = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
/* on: the bar is holding the header's totals; held(t): team t's still is; of(t, v): what to show for its total v */
export function useDishHold() {
  const h = useSyncExternalStore(sub, () => hold, () => null), [, tick] = useState(0);
  useEffect(() => {
    if (!h) return;
    const now = Date.now(), ts = h.until.filter((u) => u > now).map((u) => window.setTimeout(() => tick((x) => x + 1), u - now + 5));
    return () => ts.forEach(clearTimeout);
  }, [h]);
  const held = (t: number) => !!h && Date.now() < (h.until[t] ?? 0);
  return { on: !!h, held, of: (t: number, v: number) => (held(t) ? v - (h!.award[t] ?? 0) : v) };
}
