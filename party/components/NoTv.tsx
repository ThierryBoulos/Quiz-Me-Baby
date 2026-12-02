"use client";
/* A game with no TV (3 Nov): the creator taps "Play without TV" in the TV's lobby, takes a seat on that phone, and
   that phone runs the game for everyone (the room page). Every phone then knows there's no TV: nothing says "Eyes on
   the TV", and a result isn't held back for a reveal nobody is watching. With a TV, nothing changes. */
import { createContext, useContext, useEffect, useLayoutEffect, useState, type MutableRefObject } from "react";

export const NoTv = createContext(false);
export const useNoTv = () => useContext(NoTv);
/* the room's flag (room.state.notv), set by the TV's lobby */
export const isNoTv = (state: unknown) => !!(state as { notv?: boolean } | null | undefined)?.notv;
/* "Play without TV" tapped (1 Dec): the TV's own lobby writes keep the mark from then on. A write it had on its way,
   such as the count of questions left landing just after the tap, was made from the room as it was before, and
   wiped the mark: the phone running the game then waited for a TV that wasn't there ("The TV hasn't answered").
   The TV page calls markNoTv before it writes the mark; each engine's lobby writes carry what useKeepNoTv keeps. */
const NOTV_EVENT = "qmb:notv";
export function markNoTv(on: boolean) { window.dispatchEvent(new CustomEvent<boolean>(NOTV_EVENT, { detail: on })); }
export function useKeepNoTv(mine: MutableRefObject<{ notv?: true }>) {
  useEffect(() => {
    const on = (e: Event) => { if ((e as CustomEvent<boolean>).detail) mine.current.notv = true; else delete mine.current.notv; };
    window.addEventListener(NOTV_EVENT, on);
    return () => window.removeEventListener(NOTV_EVENT, on);
  }, [mine]);
}

/* THREE OF THE NO-TV MOMENTS WITH A TV TOO (1 Dec, the owner: "1, 2, and 5"): ride the points, the clock's last 5
   seconds, and the peeks play on every phone, with a TV in the room or not. True on the room page (a phone), false on
   the TV. The rest stays with no TV only (useNoTv): the moments over the screen (tumbleweed, confetti, the thief, the
   march, each game's opening) and the Majority Rules and Fool Me Twice reveals, which the room watches on the TV, and
   the sound, so a room with a TV doesn't echo. */
export const OnPhone = createContext(false);
export const usePhoneMoments = () => useContext(OnPhone);

/* WHERE A NO-TV MOMENT GOES ON A PHONE (2 Dec, the owner: "Use the headers we currently have during the games"): under the
   phone's own header (your name, the room, the scores bar), which is never covered; held sideways, beside the header's
   column on the left. top and left: the moment's box's corner on the screen (it runs on to the bottom right). */
export function useUnderHeader(key?: unknown) {
  const [box, setBox] = useState<{ top: number; left: number } | null>(null);
  useLayoutEffect(() => {
    const m = () => {
      const side = document.querySelector(".screen.split > .side")?.getBoundingClientRect();
      if (side && side.width > 0 && side.width < window.innerWidth * 0.6 && side.height > window.innerHeight * 0.6) { setBox({ top: 0, left: Math.round(side.right + 8) }); return; }
      const hd = document.querySelector(".hud.phone") ?? document.querySelector("main header, header");
      setBox({ top: Math.max(0, Math.round(hd?.getBoundingClientRect().bottom ?? 0)), left: 0 });
    };
    m(); window.addEventListener("resize", m);
    const bar = document.querySelector(".hud.phone"), ro = bar && typeof ResizeObserver !== "undefined" ? new ResizeObserver(m) : null; if (bar) ro?.observe(bar);
    return () => { window.removeEventListener("resize", m); ro?.disconnect(); };
  }, [key]);
  return box;
}
