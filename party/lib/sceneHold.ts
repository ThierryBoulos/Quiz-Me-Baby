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
const SCENES = ".skt-ph, .fgs-ph, .ap-ph, .gl-ph, .pn-ph, .ex-ph, .dp-ph, .ir-ph, .ah-ph, .ps-ph, .hn-ph, .qzs-ph, .el-ph, .db-ph";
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
  useHeldRoom(st.held);
  return st;
}

/* while a scene is held on a phone: html.scene-held, and the room its controls take at the bottom */
export function useHeldRoom(held: boolean) {
  useEffect(() => {
    if (!held) return;
    const h = document.documentElement; h.classList.add("scene-held");
    /* the room the scene leaves at the bottom: from the top of the controls over it (Next, the reaction taps) to the
       screen's bottom, measured, as their height changes with the phone, the role and the reactions */
    let raf = 0;
    const measure = () => { raf = 0;
      const sc = document.querySelector(SCENES)?.getBoundingClientRect();
      let top = window.innerHeight;
      document.querySelectorAll(".rx-pad, .dock, .dock-group").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.height > 0 && (!sc || r.right > sc.left + 4)) top = Math.min(top, r.top);
      });
      h.style.setProperty("--sh-room", Math.max(0, Math.round(window.innerHeight - top + (top < window.innerHeight ? 8 : 0))) + "px");
    };
    const soon = () => { if (!raf) raf = requestAnimationFrame(measure); };
    soon();
    const mo = new MutationObserver(soon); mo.observe(document.body, { childList: true, subtree: true });
    window.addEventListener("resize", soon);
    return () => { h.classList.remove("scene-held"); h.style.removeProperty("--sh-room"); mo.disconnect(); window.removeEventListener("resize", soon); if (raf) cancelAnimationFrame(raf); };
  }, [held]);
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
