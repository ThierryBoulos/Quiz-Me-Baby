"use client";
/* THE NIGHT'S MOMENTS ARE NEVER CUT SHORT (2 Dec, the owner: "Don't allow for skips at all across any of the videos
   that we have. Let it show."). One place for all of them, every setup:
   - each moment says here while it plays on this screen (useShowOn, called by the moment's own hook: the kick-off
     show, the leaderboard and the lead change's twerk after it, the last round, the Comeback's montage,
     sudden death's standoff, the Cocktail or Dish bar, the winner's moment at the end);
   - the screen running the game (the TV; with no TV, the phone running it) reads it: while one plays, a tap that would
     move the screen on (Next, Start, Let's go, Spin, Skip, Play again, Exit...) is turned down, "Next comes up once the
     TV has shown it.", and the phones are told (pub.showing), so the host's and the captains' buttons wait, with
     that line in their place, as the Cocktail or Dish's Next did first (components/DishBar.tsx useDishNextHold).
   With no TV, the moment covers every phone, buttons and all, for its length; a tap that slips through is let go. */
import { useEffect, useLayoutEffect, useState } from "react";

const on = new Set<string>();
let offAt = 0;
const tell = () => { try { window.dispatchEvent(new Event("qmb:show")); } catch { /* no window: nothing listens */ } };
/* a moment playing on this screen now (and for a beat after one ends: the next one of a chain, the leaderboard then
   the lead change's twerk, say, starts a moment later, and nothing slips through between them) */
export const SHOW_GAP = 450;
export const showing = () => on.size > 0 || Date.now() - offAt < SHOW_GAP;
/* (name: which moment; active: whether it's playing now) */
export function useShowOn(name: string, active: boolean) {
  useLayoutEffect(() => {
    if (!active) return;
    const id = name + ":" + Math.random().toString(36).slice(2);
    on.add(id); tell();
    return () => { on.delete(id); if (!on.size) offAt = Date.now(); tell(); };
  }, [name, active]);
}
/* the line in a held button's place (the Cocktail or Dish's, 2 Dec) */
export const SHOW_WAIT = "Next comes up once the TV has shown it.";
/* the taps that move the screen on: 2 teams (the engine's moves and the TV's own) and 3 to 8 ("m/…") */
const MOVES_ON = /^(ui\/(next|introGo|again|exit)|round\/(begin|afterAnswer|next)|sudden\/go|comeback\/(start|skip)|tie\/(more|stop)|decided\/stop|mini\/(fun|stop)|battle\/(reviewDone)|m\/(go|start|next|cbSkip|skip|exit|again)|[a-z]+\/(start|done|next|begin|nextLeg))$/;
export const movesOn = (type: unknown) => MOVES_ON.test(String(type || ""));
/* once no moment is playing on this screen (and none starts straight after: a chain, the leaderboard then the twerk),
   cb(saw): saw, whether one was playing (2 Dec: the MC's screen lines and a game's opening sounds wait for them, so they
   come when their screen is seen, not under the leaderboard). Nothing playing: at once (after a first look, a moment's
   own hook having had its chance to say it's on) */
export function afterShows(cb: (saw: boolean) => void, busy?: () => boolean) {
  if (typeof window === "undefined") { cb(false); return; }
  let saw = false, clear = 0;
  const look = () => {
    if (showing() || busy?.()) { saw = true; clear = 0; window.setTimeout(look, 150); return; }
    if (!saw) { cb(false); return; }
    if (!clear) clear = Date.now();
    if (Date.now() - clear >= 300) cb(true); else window.setTimeout(look, 150);
  };
  window.setTimeout(look, 120);
}
/* the moment the one playing goes (a moment that takes over straight from it, so the screen under it isn't seen in
   between: the Comeback's montage after the leaderboard, 2 Dec night) */
export function afterShowsNow(cb: () => void) {
  if (typeof window === "undefined") { cb(); return; }
  const look = () => { if (on.size > 0) window.setTimeout(look, 80); else cb(); };
  window.setTimeout(look, 120);
}
/* the same, as a hook's state: true once nothing covers the screen (for a game's opening, components/Opening.tsx) */
export function useShowsClear(key: unknown) {
  const [clear, setClear] = useState(false);
  useEffect(() => { setClear(false); let live = true; afterShows(() => { if (live) setClear(true); }); return () => { live = false; }; }, [key]);
  return clear;
}
