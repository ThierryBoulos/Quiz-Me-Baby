"use client";
/* A game with no TV (3 Nov): the creator taps "Play without TV" in the TV's lobby, takes a seat on that phone, and
   that phone runs the game for everyone (the room page). Every phone then knows there's no TV: nothing says "Eyes on
   the TV", and a result isn't held back for a reveal nobody is watching. With a TV, nothing changes. */
import { createContext, useContext } from "react";

export const NoTv = createContext(false);
export const useNoTv = () => useContext(NoTv);
/* the room's flag (room.state.notv), set by the TV's lobby */
export const isNoTv = (state: unknown) => !!(state as { notv?: boolean } | null | undefined)?.notv;

/* THE TV'S MOMENTS ON A PHONE (30 Nov with no TV; 1 Dec, the owner: "we'll do 1 to 5 now", with a TV too): the moments
   over the phone's screen (tumbleweed, confetti, the thief, the celebration march, each game's opening), ride the
   points, the clock's last 5 seconds, the Majority Rules and Fool Me Twice reveals, and the peeks play on every phone,
   with a TV in the room or not. True on the room page (a phone), false on the TV. The sound stays with the phone running
   a game with no TV (lib/sound.ts, soundHere), so a room with a TV doesn't echo. */
export const OnPhone = createContext(false);
export const usePhoneMoments = () => useContext(OnPhone);
