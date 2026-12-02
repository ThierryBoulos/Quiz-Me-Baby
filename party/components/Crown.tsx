"use client";
/* THE CROWN, WORN (2 Dec, the owner: "the crown doesn't fit the head of that mascot specifically… Fix it, so it's part
   of their character instead of an extra asset on top of their head"). One crown, drawn in the mascot's own body (so it
   bobs, jumps and leans with it), fitted to each of the eight heads: between the bear's ears and the cat's ears, down
   between the horns, to one side of the antenna, in among the spikes, on the tall one's crown, set a little to one side
   on the round ones. Its band sits down on the head, its bottom edge curved round it, a little shadow under it.
   Worn wherever there's a crown: the leaderboard's leader (it drops on), the night's winner and the podium
   (components/FinalShow.tsx), the last round's leaders (components/LastRound.tsx), the lead change's twerk (the old
   leader's, and the new one's once it lands: components/LeadTwerk.tsx), sudden death's own celebration
   (components/gameCheers.tsx). */
import { useId } from "react";

/* the crown in its own units: 48 wide, its band's bottom corners at y 27 (the middle of its bottom edge dips to 30.5) */
export const CROWN_VB = "0 0 48 31";
export function CrownArt({ id }: { id: string }) {
  return (<>
    <defs><linearGradient id={id} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#ffe98a" /><stop offset=".6" stopColor="#f5c518" /><stop offset="1" stopColor="#d99a0b" /></linearGradient></defs>
    {/* (its shadow on the head, under the band) */}
    <path d="M7.4 28.6 Q24 32.4 40.6 28.6 L40.4 30.4 Q24 34.4 7.6 30.4 Z" fill="#15172a" opacity=".22" />
    <path d="M7 27 L2 7 L13 16 L24 2 L35 16 L46 7 L41 27 Q24 30.5 7 27 Z" fill={`url(#${id})`} stroke="#8a5a0a" strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M9.4 22.6 L6.4 12.6 L13.4 19 L24 8 L34.6 19 L41.6 12.6 L38.6 22.6 Z" fill="#fff6c8" opacity=".38" />
    <path d="M6 21.6 Q24 25.2 42 21.6 L41 27 Q24 30.5 7 27 Z" fill="#f5c518" stroke="#8a5a0a" strokeWidth="1.4" strokeLinejoin="round" />
    <path d="M8.2 23.6 Q24 26.6 39.8 23.6" fill="none" stroke="#fff6c8" strokeWidth="1" strokeLinecap="round" opacity=".7" />
    <circle cx="24" cy="15" r="2.6" fill="#ff4d82" /><circle cx="13.5" cy="19.2" r="2" fill="#31c9f7" /><circle cx="34.5" cy="19.2" r="2" fill="#3ddc84" />
    <circle cx="2" cy="7" r="2" fill="#ffe98a" stroke="#8a5a0a" strokeWidth=".9" /><circle cx="24" cy="2" r="2" fill="#ffe98a" stroke="#8a5a0a" strokeWidth=".9" /><circle cx="46" cy="7" r="2" fill="#ffe98a" stroke="#8a5a0a" strokeWidth=".9" />
  </>);
}

/* where it sits on each head (components/Mascot.tsx SHAPES, in the same order), in the mascot's own drawing's units
   (112 by 128, from -6, -14): x the middle of the band, y its bottom corners, w its width, r how far it leans */
const FIT: { x: number; y: number; w: number; r: number }[] = [
  { x: 50, y: 28.5, w: 44, r: -4 },   // the bear: in front of its ears
  { x: 50, y: 25, w: 34, r: 0 },      // the horns: down between them
  { x: 32, y: 33, w: 34, r: -20 },    // the antenna: to its left, leaning with the head
  { x: 50, y: 30, w: 38, r: 0 },      // the spikes: in among them
  { x: 51, y: 17, w: 34, r: 7 },      // the tall one: on top
  { x: 50, y: 28, w: 40, r: 0 },      // the cat: between its ears
  { x: 50, y: 28.5, w: 46, r: -8 },   // the one eye: a little to one side
  { x: 50, y: 30, w: 44, r: 6 },      // the wings: a little to the other
];
export const crownFit = (kind: number) => FIT[((kind % FIT.length) + FIT.length) % FIT.length];

/* the crown as a mascot wears it: drawn in its body (Mascot's crown, or what it wears); className on the crown itself,
   for its own move (dropping on, popping on, going off) */
export function Crown({ kind, className }: { kind: number; className?: string }) {
  const id = "crn" + useId().replace(/[^a-zA-Z0-9]/g, ""), f = crownFit(kind), s = f.w / 48;
  /* (the outer group places it and has a class, so nothing that moves a body's plain groups moves it) */
  return (<g className="msc-crown-at" transform={`translate(${f.x} ${f.y}) rotate(${f.r}) scale(${s.toFixed(4)}) translate(-24 -27)`}>
    <g className={"msc-crown" + (className ? " " + className : "")}><CrownArt id={id} /></g></g>);
}

/* the same crown laid over a mascot (one that flies off, or flies on, as in the twerk): where it sits, as a part of the
   mascot's box (left, top, width), the point it leans round, and how far */
export function crownBox(kind: number) {
  const f = crownFit(kind), s = f.w / 48, pc = (v: number) => +(v * 100).toFixed(2) + "%";
  return { left: pc((f.x - 24 * s + 6) / 112), top: pc((f.y - 27 * s + 14) / 128), width: pc((48 * s) / 112), origin: "50% " + pc(27 / 31), rotate: f.r + "deg" };
}
