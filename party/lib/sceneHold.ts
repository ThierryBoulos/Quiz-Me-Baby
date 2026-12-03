"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useShowOn } from "./showHold";

/* A game's result scene with no TV, on every phone (3 Dec, the owner: "hold the end of the scene until next is press.
   So keep the last scene of the mascot jumping. Do this for all the games, including the cocktail"): it plays once on
   each phone, then stays, its mascots jumping, until the result goes (Next). A reload doesn't play it again: it comes
   back as its last picture. While it waits, the phone's Next and its reaction taps sit on top of it
   (html.scene-held: app/globals.css). tag: its name for lib/showHold.ts (nothing moves on while it plays);
   store: its sessionStorage prefix; secs: how long it plays */
export type SceneShow = { show: boolean; held: boolean; again: boolean };
const OFF: SceneShow = { show: false, held: false, again: false };
export function useSceneShow(tag: string, store: string, id: string | null, on: boolean, secs: number): SceneShow {
  const [st, setSt] = useState<SceneShow>(OFF);
  useLayoutEffect(() => {
    if (!on) { setSt(OFF); return; }
    let seen = false;
    try { if (id) { seen = sessionStorage.getItem(store + id) === "1"; sessionStorage.setItem(store + id, "1"); } } catch { /* fine: it plays */ }
    if (seen) { setSt({ show: true, held: true, again: true }); return; }
    setSt({ show: true, held: false, again: false });
    const t = window.setTimeout(() => setSt({ show: true, held: true, again: false }), secs * 1000);
    return () => clearTimeout(t);
  }, [on, id]);   // eslint-disable-line react-hooks/exhaustive-deps
  useShowOn(tag, st.show && !st.held);   // (never cut short while it plays: lib/showHold.ts)
  useEffect(() => {
    if (!st.held) return;
    const h = document.documentElement; h.classList.add("scene-held");
    return () => h.classList.remove("scene-held");
  }, [st.held]);
  return st;
}

/* on the TV, the same scene held after its points land (it already stays until Next): its mascots go on jumping */
export function useTvSceneHeld(stage: HTMLElement | null, held: boolean) {
  useEffect(() => {
    if (!stage || !held) return;
    stage.classList.add("scene-held");
    return () => stage.classList.remove("scene-held");
  }, [stage, held]);
}

/* a scene drawn to its box's height (the phone's scenes): once it's held, the phone's Next and reaction taps take the
   bottom of the screen and the box gets shorter. Redrawing it at the new height would play its opening again
   (Majority's stacks of answers grew back up), so while held it keeps the height it was drawn at and only shrinks to
   fit. Turning the phone draws it afresh. */
export function useKeptH() {
  const kept = useRef<{ wide: boolean; H: number } | null>(null);
  return (wide: boolean, H: number) => {
    const held = typeof document !== "undefined" && document.documentElement.classList.contains("scene-held");
    if (held && kept.current && kept.current.wide === wide) return kept.current.H;
    kept.current = { wide, H }; return H;
  };
}
