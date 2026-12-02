"use client";
/* A CELEBRATION OF ITS OWN FOR EVERY MINI-GAME AND EVERY THEME (29 Nov, the owner: "one unique mascot celebration for
   each mini game or theme, and they can pass at least once per night per theme or mini game, and the rest can be those
   of the standard ones"; "the mascot waving flags, or the mascot with a cocktail shaker"). The first time a game or a
   theme's winners walk out tonight, they do its own celebration: each mascot with the game's thing (a flag, a shaker,
   a gavel, a guitar...) and a move that goes with it; after that, the standard ones take turns (components/cheers.ts).
   The things are drawn here, small and flat like the mascots; MascotParade puts one by each mascot and the CSS moves it
   (app/globals.css, "a game's own celebration"). Sexy Time is a joke, never more: they go behind a curtain that bounces,
   hearts, "Do not disturb". */
import { cloneElement, type ReactNode, type SVGProps } from "react";
import type React from "react";
import { Crown } from "./Crown";

/* where the thing sits on the mascot: in its hand, on its head, over its face, above it, in front of it */
export type Slot = "hand" | "head" | "face" | "eyes" | "above" | "front";
/* how they move with it (the steps: components/cheers.ts runGame; the thing's own move: the CSS, .gp-<move>) */
export type Move = "wave" | "shake" | "hop" | "spin" | "bob" | "stomp" | "lean" | "throw" | "strum" | "bang" | "pose" | "curtain" | "dance" | "globe";
export type GameCheer = { key: string; name: string; slot: Slot; move: Move; say?: string; fx?: "sparkle" | "hearts" | "notes" | "cash" | "flash" | "bolt" | "bubbles" | "neon"; draw: (c: string, kind?: number) => ReactNode };

const S = ({ children, vb = "0 0 40 40", ...rest }: { children: ReactNode; vb?: string } & SVGProps<SVGSVGElement>) => <svg viewBox={vb} aria-hidden {...rest}>{children}</svg>;
const GOLD = "#f5c518", INK = "#15172a", IVORY = "#fff6df", WOOD = "#8a5a2b";

/* the key: a mini-game's own key (every setup's), or "t:" and the theme's name */
export const GAME_CHEERS: GameCheer[] = [
  /* ---- the mini-games ---- */
  { key: "flag", name: "Flag wave", slot: "hand", move: "wave", draw: (c) => <S><rect x="6" y="2" width="2.4" height="36" rx="1" fill={WOOD} /><path d="M8.4 3 H36 V21 H8.4 Z" fill={c} /><path d="M8.4 9 H36 M8.4 15 H36" stroke={IVORY} strokeWidth="2.2" /></S> },
  { key: "closest", name: "Close enough", slot: "hand", move: "hop", say: "Close enough!", draw: () => <S><rect x="2" y="15" width="36" height="10" rx="1.5" fill={GOLD} stroke={INK} strokeWidth="1" />{[6, 10, 14, 18, 22, 26, 30, 34].map((x, i) => <path key={x} d={`M${x} 15 V${i % 2 ? 19 : 21}`} stroke={INK} strokeWidth="1" />)}</S> },
  { key: "auction", name: "Sold!", slot: "hand", move: "bang", say: "Sold!", draw: () => <S><rect x="18" y="14" width="4" height="24" rx="1.5" fill={WOOD} transform="rotate(-35 20 26)" /><rect x="8" y="4" width="24" height="11" rx="3" fill="#a86f3d" stroke="#5a3a1c" strokeWidth="1.2" transform="rotate(-35 20 10)" /></S> },
  { key: "saysame", name: "Shh!", slot: "face", move: "lean", say: "Shh!", draw: () => null },   // (30 Nov, the owner: only the "Shh!", no finger)
  { key: "say", name: "Shh!", slot: "face", move: "lean", say: "Shh!", draw: () => null },   // (30 Nov, the owner: only the "Shh!", no finger)
  { key: "map", name: "The map", slot: "hand", move: "wave", draw: () => <S><path d="M3 8 L14 4 L26 8 L37 4 V32 L26 36 L14 32 L3 36 Z" fill="#e9dcb4" stroke="#8a7646" strokeWidth="1.2" /><path d="M14 4 V32 M26 8 V36" stroke="#8a7646" strokeWidth="1" /><path d="M7 26 Q13 16 20 20 T33 12" fill="none" stroke="#ff4d82" strokeWidth="1.6" strokeDasharray="2 2" /><path d="M31 9 l2 2 m0 -2 l-2 2" stroke="#ff4d82" strokeWidth="1.6" /></S> },
  { key: "pin", name: "Pin throw", slot: "hand", move: "throw", draw: (c) => <S><path d="M20 38 L20 20" stroke="#9aa0b8" strokeWidth="2.4" strokeLinecap="round" /><circle cx="20" cy="12" r="9" fill={c} stroke={INK} strokeWidth="1.2" /><circle cx="17" cy="9" r="2.6" fill="#fff" opacity=".7" /></S> },
  { key: "airport", name: "Take-off", slot: "head", move: "lean", say: "Ready for takeoff?", draw: () => <S vb="0 0 40 24">
    {/* (30 Nov, the owner: "we can't really see it, it's black on black": a white pilot's cap, its gold wings, a blue peak) */}
    <path d="M5 15 Q5.5 3 20 3 Q34.5 3 35 15 Z" fill="#fff6df" stroke="#9aa0b8" strokeWidth="1" />
    <rect x="5" y="12" width="30" height="5" rx="1" fill="#2b4fb8" stroke="#1a2f73" strokeWidth=".8" />
    <path d="M3 17 H37 Q33.5 23 20 23 Q6.5 23 3 17 Z" fill="#1a2f73" stroke="#0d1a45" strokeWidth=".8" />
    <path d="M11 8.6 Q15.5 6.4 20 8.4 Q24.5 6.4 29 8.6 Q24.5 10.4 20 9.8 Q15.5 10.4 11 8.6 Z" fill={GOLD} stroke="#8a6a0a" strokeWidth=".5" /><circle cx="20" cy="8.8" r="2" fill={GOLD} stroke="#8a6a0a" strokeWidth=".5" />
  </S> },
  { key: "majority", name: "The ballot", slot: "hand", move: "hop", draw: () => <S><rect x="6" y="16" width="28" height="20" rx="2" fill="#31c9f7" stroke={INK} strokeWidth="1.2" /><rect x="14" y="16" width="12" height="2.5" fill={INK} /><rect x="13" y="4" width="14" height="14" rx="1" fill={IVORY} stroke={INK} strokeWidth="1" /><path d="M16 11 l3 3 5 -6" fill="none" stroke="#3ddc84" strokeWidth="2" /></S> },
  { key: "dish", name: "Cocktail shaker", slot: "hand", move: "shake", draw: () => <S><path d="M13 14 H27 L25 38 H15 Z" fill="#c8cad8" stroke="#6b6f88" strokeWidth="1.2" /><path d="M14 9 H26 V14 H14 Z" fill="#a7aac0" stroke="#6b6f88" strokeWidth="1.2" /><rect x="17" y="3" width="6" height="6" rx="2" fill="#a7aac0" stroke="#6b6f88" strokeWidth="1.2" /><path d="M17 20 V32" stroke="#fff" strokeWidth="1.6" opacity=".6" /></S> },
  { key: "see", name: "The magnifier", slot: "hand", move: "lean", say: "I see it!", draw: () => <S><circle cx="16" cy="16" r="11" fill="rgba(180,230,255,.35)" stroke={GOLD} strokeWidth="3" /><path d="M24 24 L36 36" stroke={WOOD} strokeWidth="5" strokeLinecap="round" /><path d="M11 12 Q14 9 18 10" stroke="#fff" strokeWidth="1.6" fill="none" /></S> },
  { key: "fool", name: "The mask", slot: "eyes", move: "pose", say: "Fooled you!", draw: (_c, kind) => {
    /* (30 Nov, the owner: "the glasses are not on his eyes… maybe easier to put a mask on? and make sure it fits all
       different mascots": an eye mask on the eye line every mascot shares, with a hole for each of its own eyes, the
       one-eyed one a single big hole) */
    const hole = (x: number, rx: number, ry: number) => `M${x - rx} 12 a${rx} ${ry} 0 1 0 ${2 * rx} 0 a${rx} ${ry} 0 1 0 ${-2 * rx} 0 Z`;
    const holes = kind != null && ((kind % 8) + 8) % 8 === 6 ? hole(30, 13, 11.5) : hole(20.3, 8, 9) + " " + hole(39.7, 8, 9);
    return (<S vb="0 0 60 24"><path fillRule="evenodd" d={"M2 8 Q6 1 17 2.5 Q25 4 30 7.5 Q35 4 43 2.5 Q54 1 58 8 Q61 17 52 21.5 Q43 25 35.5 19 Q32 16.5 30 17.5 Q28 16.5 24.5 19 Q17 25 8 21.5 Q-1 17 2 8 Z " + holes}
      fill="#2a1552" stroke={GOLD} strokeWidth="1.4" strokeLinejoin="round" /><path d="M2.5 10 Q-3 9 -5 13 M57.5 10 Q63 9 65 13" stroke="#ff4d82" strokeWidth="1.6" fill="none" strokeLinecap="round" /></S>); } },
  { key: "roulette", name: "Cowboy spin", slot: "head", move: "spin", say: "Bang!", draw: () => <S vb="0 0 40 24"><path d="M2 17 Q20 26 38 17 Q30 20 20 20 Q10 20 2 17 Z" fill="#8a5a2b" /><path d="M10 18 Q11 4 20 5 Q29 4 30 18 Z" fill="#a86f3d" stroke="#5a3a1c" strokeWidth="1" /><path d="M11 15 H29" stroke={INK} strokeWidth="2" /></S> },
  { key: "stakes", name: "All in", slot: "hand", move: "throw", fx: "cash", say: "All in!", draw: () => <S>{[0, 1, 2, 3].map((i) => <g key={i}><ellipse cx="20" cy={32 - i * 6} rx="12" ry="4" fill={["#ff4d82", "#31c9f7", "#3ddc84", GOLD][i]} stroke={INK} strokeWidth="1" /><ellipse cx="20" cy={32 - i * 6} rx="5" ry="1.6" fill="none" stroke="#fff" strokeWidth="1" strokeDasharray="1.5 1.5" /></g>)}</S> },
  { key: "battle", name: "Boxing gloves", slot: "hand", move: "throw", say: "K.O.!", draw: (c) => <S><path d="M10 10 Q10 2 20 2 Q32 2 32 14 Q32 24 22 26 L12 26 Q8 26 8 20 Z" fill={c} stroke={INK} strokeWidth="1.4" /><rect x="10" y="26" width="14" height="10" rx="2" fill={IVORY} stroke={INK} strokeWidth="1.2" /></S> },
  { key: "comeback", name: "The cape", slot: "above", move: "spin", say: "We're back!", draw: (c) => <S><path d="M8 4 H32 L36 38 Q20 32 4 38 Z" fill={c} stroke={INK} strokeWidth="1.2" opacity=".95" /><path d="M14 4 Q20 10 26 4" fill="none" stroke={GOLD} strokeWidth="2" /></S> },
  { key: "sudden", name: "The crown", slot: "head", move: "pose", fx: "sparkle", draw: () => <S vb="0 0 40 24"><path d="M3 22 L5 6 L13 14 L20 3 L27 14 L35 6 L37 22 Z" fill={GOLD} stroke="#8a6a0a" strokeWidth="1.2" /><circle cx="20" cy="16" r="2.4" fill="#ff4d82" /><circle cx="11" cy="18" r="1.8" fill="#31c9f7" /><circle cx="29" cy="18" r="1.8" fill="#3ddc84" /></S> },
  /* ---- the themes (a question round's) ---- */
  { key: "t:90s Kids", name: "Boombox", slot: "hand", move: "bob", fx: "notes", draw: () => <S><rect x="2" y="12" width="36" height="22" rx="3" fill="#b18cff" stroke={INK} strokeWidth="1.2" /><circle cx="11" cy="24" r="6" fill={INK} /><circle cx="29" cy="24" r="6" fill={INK} /><circle cx="11" cy="24" r="2.4" fill={GOLD} /><circle cx="29" cy="24" r="2.4" fill={GOLD} /><path d="M10 12 V6 H30 V12" fill="none" stroke={INK} strokeWidth="2" /></S> },
  { key: "t:Acronyms", name: "LOL", slot: "above", move: "hop", draw: () => <S vb="0 0 60 22">{["L", "O", "L"].map((l, i) => <g key={i}><rect x={2 + i * 19} y="2" width="17" height="18" rx="2" fill={["#ff4d82", GOLD, "#31c9f7"][i]} stroke={INK} strokeWidth="1" /><text x={10.5 + i * 19} y="16" textAnchor="middle" fontSize="13" fontWeight="900" fill={INK} fontFamily="Arial Black, sans-serif">{l}</text></g>)}</S> },
  { key: "t:Art & Books", name: "The painter", slot: "head", move: "wave", draw: () => <S vb="0 0 40 24"><ellipse cx="20" cy="15" rx="17" ry="7" fill="#c0392b" /><circle cx="20" cy="7" r="2" fill="#c0392b" /></S> },
  { key: "t:Celebrities", name: "Red carpet", slot: "face", move: "pose", fx: "flash", draw: () => <S vb="0 0 40 16"><path d="M2 4 H38 L36 6 Q34 14 25 13 Q22 13 21 7 H19 Q18 13 15 13 Q6 14 4 6 Z" fill={INK} /></S> },
  { key: "t:Disney & Pixar", name: "Magic wand", slot: "hand", move: "spin", fx: "sparkle", draw: () => <S><path d="M8 36 L26 14" stroke={INK} strokeWidth="3" strokeLinecap="round" /><path d="M28 2 l3 7 7 1 -5 5 1 7 -6 -3 -6 3 1 -7 -5 -5 7 -1 z" fill={GOLD} stroke="#8a6a0a" strokeWidth="1" /></S> },
  { key: "t:Food & Drink", name: "Chef's flip", slot: "head", move: "throw", say: "Bon appétit!", draw: () => <S vb="0 0 40 30"><path d="M10 28 V18 Q2 16 4 9 Q6 3 13 5 Q16 0 20 1 Q25 0 27 5 Q34 3 36 9 Q38 16 30 18 V28 Z" fill="#fff" stroke="#c8cad8" strokeWidth="1.2" /><path d="M10 23 H30" stroke="#c8cad8" strokeWidth="1.2" /></S> },
  { key: "t:Friends", name: "Coffee clap", slot: "hand", move: "bob", draw: () => <S><path d="M8 14 H28 V30 Q28 36 22 36 H14 Q8 36 8 30 Z" fill="#fff" stroke="#c8cad8" strokeWidth="1.2" /><path d="M28 18 Q36 18 34 25 Q32 29 28 28" fill="none" stroke="#c8cad8" strokeWidth="2.4" /><path d="M14 9 Q16 6 14 3 M20 9 Q22 6 20 3" stroke="#c8cad8" strokeWidth="1.4" fill="none" /><ellipse cx="18" cy="15" rx="9" ry="1.6" fill="#6b4226" /></S> },
  { key: "t:Geek & Gamer", name: "Button mash", slot: "front", move: "shake", say: "GG!", draw: () => <S vb="0 0 40 24"><path d="M6 6 Q2 6 2 14 Q2 22 8 22 Q12 22 14 17 H26 Q28 22 32 22 Q38 22 38 14 Q38 6 34 6 Z" fill="#23264a" stroke="#3a3f66" strokeWidth="1.2" /><path d="M9 11 V17 M6 14 H12" stroke="#fff" strokeWidth="2" /><circle cx="29" cy="11" r="1.8" fill="#ff4d82" /><circle cx="33" cy="14" r="1.8" fill="#3ddc84" /><circle cx="29" cy="17" r="1.8" fill="#31c9f7" /><circle cx="25" cy="14" r="1.8" fill={GOLD} /></S> },
  { key: "t:General Knowledge", name: "Bright idea", slot: "above", move: "hop", fx: "sparkle", draw: () => <S><path d="M20 3 Q31 3 31 14 Q31 20 25 24 V29 H15 V24 Q9 20 9 14 Q9 3 20 3 Z" fill={GOLD} stroke="#8a6a0a" strokeWidth="1.2" /><rect x="15" y="29" width="10" height="6" rx="1" fill="#9aa0b8" /><path d="M15 32 H25" stroke="#6b6f88" strokeWidth="1" /><path d="M16 12 Q20 8 24 12" fill="none" stroke="#fff6df" strokeWidth="1.6" /></S> },
  { key: "t:Geography", name: "The globe", slot: "above", move: "globe", draw: () => <S vb="0 0 40 46">
    {/* (30 Nov, the owner: "can't really tell it's a globe": a desk globe on its stand, the oceans blue, the continents
       turning round inside it, the lines of the map over them) */}
    <defs><clipPath id="glbClip"><circle cx="20" cy="19" r="14" /></clipPath><radialGradient id="glbSea" cx="35%" cy="30%" r="80%"><stop offset="0" stopColor="#7fd3ff" /><stop offset=".6" stopColor="#2e8fe0" /><stop offset="1" stopColor="#174f9c" /></radialGradient></defs>
    <path d="M5 26 A16 16 0 0 0 31 34" fill="none" stroke={GOLD} strokeWidth="2.4" strokeLinecap="round" /><path d="M20 35 V40" stroke="#a86f3d" strokeWidth="3" /><rect x="11" y="40" width="18" height="4.5" rx="2" fill="#a86f3d" stroke="#5a3a1c" strokeWidth="1" />
    <circle cx="20" cy="19" r="14" fill="url(#glbSea)" stroke="#0d2f66" strokeWidth="1.2" />
    <g clipPath="url(#glbClip)"><g className="glb-land"><g transform="translate(6 5)"><path d="M2 12 Q5 8 9 10 Q11 14 8 17 Q10 21 12 25 Q10 29 7 27 Q5 22 4 18 Q1 16 2 12 Z M16 9 Q20 7 23 9 Q22 12 19 12 Q22 15 23 20 Q21 26 18 24 Q17 19 15 16 Q14 12 16 9 Z M24 8 Q31 6 36 9 Q35 13 31 13 Q29 16 26 14 Q24 12 24 8 Z M31 20 Q34 19 35 22 Q33 24 31 22 Z" fill="#3ddc84" /></g><g transform="translate(44 5)"><path d="M2 12 Q5 8 9 10 Q11 14 8 17 Q10 21 12 25 Q10 29 7 27 Q5 22 4 18 Q1 16 2 12 Z M16 9 Q20 7 23 9 Q22 12 19 12 Q22 15 23 20 Q21 26 18 24 Q17 19 15 16 Q14 12 16 9 Z M24 8 Q31 6 36 9 Q35 13 31 13 Q29 16 26 14 Q24 12 24 8 Z M31 20 Q34 19 35 22 Q33 24 31 22 Z" fill="#3ddc84" /></g></g>
      <ellipse cx="20" cy="19" rx="14" ry="4.5" fill="none" stroke="#fff" strokeWidth=".6" opacity=".45" /><ellipse cx="20" cy="19" rx="6" ry="14" fill="none" stroke="#fff" strokeWidth=".6" opacity=".45" /><path d="M20 5 V33" stroke="#fff" strokeWidth=".6" opacity=".45" /></g>
    <ellipse cx="14" cy="12" rx="4.5" ry="2.6" fill="#fff" opacity=".35" transform="rotate(-30 14 12)" />
  </S> },
  { key: "t:History", name: "The laurels", slot: "head", move: "pose", say: "Veni, vidi, vici!", draw: () => <S vb="0 0 40 20">{[0, 1, 2, 3, 4].map((i) => <g key={i}><ellipse cx={5 + i * 3.2} cy={14 - i * 1.8} rx="3.4" ry="1.6" fill="#3ddc84" transform={`rotate(-30 ${5 + i * 3.2} ${14 - i * 1.8})`} /><ellipse cx={35 - i * 3.2} cy={14 - i * 1.8} rx="3.4" ry="1.6" fill="#3ddc84" transform={`rotate(30 ${35 - i * 3.2} ${14 - i * 1.8})`} /></g>)}</S> },
  { key: "t:Internet & Memes", name: "Deal with it", slot: "face", move: "pose", say: "Deal with it.", draw: () => <S vb="0 0 40 12">{[0, 1, 2, 3].map((r) => <g key={r}><rect x={3 + (r % 2) * 2} y={1 + r * 2.4} width="14" height="2.4" fill={INK} /><rect x={22 + (r % 2) * 2} y={1 + r * 2.4} width="14" height="2.4" fill={INK} /></g>)}<rect x="16" y="1" width="8" height="2.4" fill={INK} /><rect x="1" y="1" width="3" height="2.4" fill={INK} /></S> },
  { key: "t:Know the Host", name: "Mic drop", slot: "hand", move: "throw", say: "Mic drop!", draw: () => <S><rect x="16" y="16" width="8" height="22" rx="3" fill={INK} /><circle cx="20" cy="11" r="8" fill="#9aa0b8" stroke="#6b6f88" strokeWidth="1.2" /><path d="M14 9 H26 M13 13 H27" stroke="#6b6f88" strokeWidth="1" /></S> },
  { key: "t:Lebanon", name: "Dabke", slot: "hand", move: "stomp", say: "Yalla!", draw: () => <S><rect x="5" y="2" width="2.4" height="36" rx="1" fill={WOOD} /><rect x="7.4" y="3" width="28" height="18" fill="#fff" stroke="#c8cad8" strokeWidth=".8" /><rect x="7.4" y="3" width="28" height="4.5" fill="#e3242b" /><rect x="7.4" y="16.5" width="28" height="4.5" fill="#e3242b" /><path d="M21.4 7.8 L26 15.6 H16.8 Z M21.4 10 L24.4 15 H18.4 Z" fill="#00a651" /></S> },
  { key: "t:Movies", name: "Action!", slot: "hand", move: "bang", say: "Action!", draw: () => <S><rect x="4" y="16" width="32" height="20" rx="2" fill={INK} /><path d="M4 10 L34 4 L35 10 L5 16 Z" fill="#fff" />{[0, 1, 2, 3].map((i) => <path key={i} d={`M${8 + i * 7} ${15 - i * 1.4} L${12 + i * 7} ${8 - i * 1.4}`} stroke={INK} strokeWidth="2.6" />)}<path d="M8 22 H32 M8 28 H24" stroke="#fff" strokeWidth="1.4" /></S> },
  { key: "t:Music", name: "Rock star", slot: "front", move: "strum", fx: "notes", draw: (c) => <S vb="0 0 64 30">
    {/* (30 Nov, the owner: "clearer… and better": a real electric guitar across its body, strummed, with a rock-out lean) */}
    <path d="M30 14.2 L54 6.2 L55 8.6 L31 16.6 Z" fill="#c8894a" stroke="#5a3a1c" strokeWidth=".8" />
    {[35, 39, 43, 47, 51].map((x, i) => <path key={x} d={`M${x} ${12.6 - i * 1.33} l1 2.4`} stroke="#e8e2d0" strokeWidth=".7" />)}
    <path d="M53.6 5.4 L60 2 Q63 2 62.4 4.6 L57.6 8.4 L55.2 8.8 Z" fill={INK} stroke="#3a3f66" strokeWidth=".8" />
    {[0, 1, 2].map((i) => <circle key={i} cx={57 + i * 1.8} cy={4.6 - i * .8} r=".8" fill="#e8e2d0" />)}
    <path d="M4 13 Q2 5 9 5 Q13 5 15 8 Q18 6 21 8 Q24 3 30 5 Q33 7 31 11 Q35 14 31 18 Q33 22 29 24 Q24 26 21 22 Q18 24 15 22 Q12 27 7 25 Q2 22 4 13 Z" fill={c} stroke={INK} strokeWidth="1.3" />
    <path d="M8 10 Q12 8 16 11 Q22 9 25 12 Q22 18 16 17 Q11 19 8 16 Z" fill="#fff6df" opacity=".9" />
    <rect x="17" y="9.5" width="2.2" height="8" rx=".6" fill={INK} /><rect x="22" y="9" width="2.2" height="8" rx=".6" fill={INK} />
    <circle cx="11" cy="20" r="1.4" fill={GOLD} /><circle cx="14.5" cy="21.4" r="1.4" fill={GOLD} />
    <path d="M14 13.3 L56 4.4 M14 14.3 L56.4 5.4 M14 15.3 L56.8 6.4" stroke="#fff" strokeWidth=".35" opacity=".85" />
  </S> },
  { key: "t:Mythology & Folklore", name: "Thunderbolt", slot: "hand", move: "throw", fx: "bolt", draw: () => <S><path d="M24 2 L10 22 H19 L14 38 L31 15 H21 Z" fill={GOLD} stroke="#8a6a0a" strokeWidth="1.2" /></S> },
  { key: "t:Nature", name: "Flower crown", slot: "head", move: "wave", fx: "sparkle", draw: () => <S vb="0 0 40 16">{[0, 1, 2, 3, 4].map((i) => { const x = 5 + i * 7.5, y = 10 - Math.sin((i / 4) * Math.PI) * 5, c = ["#ff4d82", GOLD, "#b18cff", "#ff9f43", "#31c9f7"][i];
    return <g key={i}>{[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={x + Math.cos(a * Math.PI / 180) * 2.4} cy={y + Math.sin(a * Math.PI / 180) * 2.4} r="1.8" fill={c} />)}<circle cx={x} cy={y} r="1.3" fill="#fff6df" /></g>; })}</S> },
  { key: "t:Quotes", name: "The quill", slot: "hand", move: "wave", say: "“Quote me!”", draw: () => <S><path d="M30 2 Q36 12 26 22 L12 34 L10 36 L12 30 L22 18 Q22 6 30 2 Z" fill={IVORY} stroke="#c8cad8" strokeWidth="1" /><path d="M12 34 L28 6" stroke="#c8cad8" strokeWidth="1" /></S> },
  { key: "t:Rave Culture", name: "Shades on", slot: "eyes", move: "dance", fx: "neon", draw: (_c, kind) => {
    /* (30 Nov, the owner: "this one should have sunglasses and dancing": neon-rimmed shades on its eyes, two lenses, or one
       wide one for the one-eyed mascot, and a dance with the lights flying) */
    const one = kind != null && ((kind % 8) + 8) % 8 === 6;
    return (<S vb="0 0 60 24"><defs><linearGradient id="rvShade" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#3a1f6b" /><stop offset="1" stopColor="#0b0618" /></linearGradient></defs>
      <path d="M1 7 H59" stroke="#ff2bd6" strokeWidth="2.2" strokeLinecap="round" />
      {one ? <path d="M14 6 H46 Q47 19 30 20 Q13 19 14 6 Z" fill="url(#rvShade)" stroke="#3dfcff" strokeWidth="1.6" />
        : <><path d="M8 6 H28 Q28.5 19 18 19 Q7.5 19 8 6 Z" fill="url(#rvShade)" stroke="#3dfcff" strokeWidth="1.6" /><path d="M32 6 H52 Q52.5 19 42 19 Q31.5 19 32 6 Z" fill="url(#rvShade)" stroke="#3dfcff" strokeWidth="1.6" /></>}
      <path d={one ? "M18 9 L24 9" : "M11 9 L16 9 M35 9 L40 9"} stroke="#fff" strokeWidth="1.4" strokeLinecap="round" opacity=".8" /></S>); } },
  { key: "t:Science", name: "Bubbling flask", slot: "hand", move: "shake", fx: "bubbles", say: "Eureka!", draw: () => <S><path d="M15 3 H25 V14 L35 34 Q36 38 32 38 H8 Q4 38 5 34 L15 14 Z" fill="rgba(255,255,255,.25)" stroke="#c8cad8" strokeWidth="1.4" /><path d="M9 28 H31 L34 34 Q35 37 32 37 H8 Q5 37 6 34 Z" fill="#3ddc84" /><circle cx="17" cy="24" r="2" fill="#3ddc84" /><circle cx="23" cy="20" r="1.4" fill="#3ddc84" /></S> },
  { key: "t:Sexy Time", name: "Do not disturb", slot: "front", move: "curtain", fx: "hearts", draw: () => <S vb="0 0 40 30"><rect x="8" y="2" width="24" height="26" rx="3" fill={IVORY} stroke={INK} strokeWidth="1.2" /><circle cx="20" cy="7" r="3" fill="none" stroke={INK} strokeWidth="1.2" /><text x="20" y="17" textAnchor="middle" fontSize="5.4" fontWeight="900" fill="#e3242b" fontFamily="Arial, sans-serif">DO NOT</text><text x="20" y="23" textAnchor="middle" fontSize="5.4" fontWeight="900" fill="#e3242b" fontFamily="Arial, sans-serif">DISTURB</text></S> },
  { key: "t:Sports", name: "Keepy-uppy", slot: "above", move: "bob", say: "Goal!", draw: () => <S><circle cx="20" cy="20" r="16" fill="#fff" stroke={INK} strokeWidth="1.4" /><path d="M20 12 L27 17 L24 25 H16 L13 17 Z" fill={INK} /><path d="M20 4 V12 M33 15 L27 17 M29 33 L24 25 M11 33 L16 25 M7 15 L13 17" stroke={INK} strokeWidth="1.4" /></S> },
  { key: "t:TV Series", name: "Binge", slot: "hand", move: "bang", say: "Next episode!", draw: () => <S><rect x="12" y="4" width="16" height="32" rx="4" fill="#23264a" stroke="#3a3f66" strokeWidth="1.2" /><circle cx="20" cy="11" r="3" fill="#ff4d82" />{[0, 1, 2].map((r) => [0, 1].map((cc) => <rect key={r + "" + cc} x={15 + cc * 6} y={18 + r * 5} width="4" height="3" rx="1" fill="#9aa0b8" />))}</S> },
  { key: "t:Tech & Business", name: "Make it rain", slot: "hand", move: "throw", fx: "cash", say: "Ka-ching!", draw: () => <S><rect x="4" y="14" width="32" height="22" rx="3" fill={WOOD} stroke="#5a3a1c" strokeWidth="1.2" /><path d="M14 14 V9 Q14 6 17 6 H23 Q26 6 26 9 V14" fill="none" stroke="#5a3a1c" strokeWidth="2.4" /><rect x="4" y="22" width="32" height="3" fill="#5a3a1c" /><rect x="17" y="21" width="6" height="5" rx="1" fill={GOLD} /></S> },
];
export const gameCheerOf = (key: string | null | undefined) => (key ? GAME_CHEERS.find((c) => c.key === key) ?? null : null);

/* tonight's: each game and theme's own once at least (the first time its winners walk out); the page keeps which have
   been, for the night (a reload starts again: that only means one more) */
const done = new Set<string>();
export function takeGameCheer(key: string | (string | null | undefined)[] | null | undefined): GameCheer | null {
  const ask = typeof window !== "undefined" ? (window as unknown as { __qmbGameCheer?: string }).__qmbGameCheer : undefined;
  if (ask) return gameCheerOf(ask);
  /* (a list: the game's own first, then its themes' own: 30 Nov, the owner, "the theme ones can also be used in their
     respective other mini games… the comeback, the Russian Roulette, the Secret Stakes") */
  for (const k of Array.isArray(key) ? key : [key]) { const c = gameCheerOf(k); if (c && !done.has(c.key)) { done.add(c.key); return c; } }
  return null;
}
/* the games that are played with the themes: their own, then each theme on the screen (Roulette's chambers, Secret
   Stakes' bets, the comeback's question) */
type ThemedPub = { roulette?: { draw?: { theme?: string }[] } | null; stakes?: { themes?: string[]; rev?: { theme?: string[] }; sum?: { rounds?: { theme?: string }[][] } } | null; comeback?: { theme?: string } | null };
export function withThemes(game: string | null, p: ThemedPub): string | (string | null)[] | null {
  if (game !== "roulette" && game !== "stakes" && game !== "comeback") return game;
  const th = game === "roulette" ? (p.roulette?.draw || []).map((d) => d?.theme)
    : game === "stakes" ? [...(p.stakes?.rev?.theme || []), ...(p.stakes?.sum?.rounds || []).flat().map((r) => r?.theme), ...(p.stakes?.themes || [])]
    : [p.comeback?.theme];
  return [game, ...[...new Set(th.filter((x): x is string => !!x))].map((x) => "t:" + x)];
}
/* what's worn (on the head, the face, the eyes; the globe on the head) is drawn in the mascot's own body, so it moves
   with every sway, bob and lean (30 Nov, the owner); the rest (in a hand, above, in front) stays beside it. In the
   mascot's own drawing's units (112 wide, its feet at 114): how wide, and where its bottom sits */
const WORN: Partial<Record<string, { w: number; yb: number }>> = { head: { w: 73.9, yb: 21.8 }, face: { w: 56, yb: 60.2 }, eyes: { w: 73.9, yb: 66.8 } };
const wornAt = (gc: GameCheer) => (gc.move === "globe" ? { w: 87.4, yb: 24.4 } : WORN[gc.slot]);
export const isWorn = (gc: GameCheer | null | undefined) => !!gc && !!wornAt(gc);
export function wornOf(gc: GameCheer, color: string, kind: number): ReactNode {
  /* (the crown: the one crown, fitted to each head, components/Crown.tsx: 2 Dec, the owner) */
  if (gc.key === "sudden") return <Crown kind={kind} className={"msc-worn wr-" + gc.move} />;
  const at = wornAt(gc), d = gc.draw(color, kind);
  if (!at || !d || typeof d !== "object" || !("props" in d)) return null;
  const el = d as React.ReactElement<{ vb?: string }>, [, , vw, vh] = String(el.props.vb || "0 0 40 40").split(/\s+/).map(Number);
  const h = at.w * (vh || 40) / (vw || 40);
  return cloneElement(el, { x: 50 - at.w / 2, y: at.yb - h, width: at.w, height: h, overflow: "visible", className: "msc-worn wr-" + gc.move } as Record<string, unknown>);
}
