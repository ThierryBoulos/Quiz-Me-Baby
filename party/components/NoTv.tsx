"use client";
/* A game with no TV (3 Nov): the creator taps "Play without TV" in the TV's lobby, takes a seat on that phone, and
   that phone runs the game for everyone (the room page). Every phone then knows there's no TV: nothing says "Eyes on
   the TV", and a result isn't held back for a reveal nobody is watching. With a TV, nothing changes. */
import { createContext, useContext } from "react";

export const NoTv = createContext(false);
export const useNoTv = () => useContext(NoTv);
/* the room's flag (room.state.notv), set by the TV's lobby */
export const isNoTv = (state: unknown) => !!(state as { notv?: boolean } | null | undefined)?.notv;

/* THREE OF THE NO-TV MOMENTS WITH A TV TOO (1 Dec, the owner: "1, 2, and 5"): ride the points, the clock's last 5
   seconds, and the peeks play on every phone, with a TV in the room or not. True on the room page (a phone), false on
   the TV. The rest stays with no TV only (useNoTv): the moments over the screen (tumbleweed, confetti, the thief, the
   march, each game's opening) and the Majority Rules and Fool Me Twice reveals, which the room watches on the TV, and
   the sound, so a room with a TV doesn't echo. */
export const OnPhone = createContext(false);
export const usePhoneMoments = () => useContext(OnPhone);
