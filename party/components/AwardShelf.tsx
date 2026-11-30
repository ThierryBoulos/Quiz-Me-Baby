"use client";
/* THE NIGHT'S AWARDS (30 Nov, the owner's pick: option A's trophy shelf, the awards coming one at a time as in B, "so
   people can follow through"; the same on the phones). Each award a trophy (its own icon: a mask for the thief, a
   target for best aim…) with the winning team's mascot leaning on it, happy; the booby prize a red participation
   ribbon, its mascot sad (no spoon). One at a time: each comes up big in the middle, then settles on the shelf. Every
   setup: 2 teams (TvGame, PhoneGame) and 3 to 8 (TvMany, PhoneMany). Motion off: all on the shelf at once. */
import { type CSSProperties } from "react";
import { Mascot, mascotOf, useMascotPicks } from "./Mascot";

export type ShelfAward = { t: string; who: string; team?: number | null; note?: string; spoon?: boolean };
export const AWARD_STEP_MS = 1700;

const P: Record<string, string> = {
  trophy: '<path d="M18 8h28v12a14 14 0 0 1-28 0z" fill="#f5c518" stroke="#8a6a0a" stroke-width="2"/><path d="M18 12H8a10 10 0 0 0 10 12M46 12h10a10 10 0 0 1-10 12" fill="none" stroke="#f5c518" stroke-width="4"/><rect x="28" y="34" width="8" height="12" fill="#d9a90f"/><rect x="18" y="46" width="28" height="9" rx="2" fill="#8a6a0a"/>',
  bolt: '<path d="M36 4 14 36h14l-4 24 24-34H34z" fill="#fff6df" stroke="#15172a" stroke-width="2.5" stroke-linejoin="round"/>',
  mask: '<path d="M6 26q26-14 52 0l-3 10q-10 8-20 0h-6q-10 8-20 0z" fill="#15172a"/><ellipse cx="22" cy="29" rx="6" ry="3.5" fill="#fff"/><ellipse cx="42" cy="29" rx="6" ry="3.5" fill="#fff"/>',
  crown: '<path d="M6 48 10 18l12 12 10-18 10 18 12-12 4 30z" fill="#f5c518" stroke="#8a6a0a" stroke-width="2"/>',
  target: '<circle cx="32" cy="32" r="24" fill="#fff6df"/><circle cx="32" cy="32" r="16" fill="#ff4d82"/><circle cx="32" cy="32" r="8" fill="#fff6df"/><circle cx="32" cy="32" r="3" fill="#15172a"/>',
  globe: '<circle cx="32" cy="32" r="24" fill="#5aa9ff" stroke="#15172a" stroke-width="2"/><path d="M14 26q8-6 14 0t8 10q-6 4-4 12M40 12q6 8 14 6M38 52q6-8 14-10" fill="none" stroke="#7ce35b" stroke-width="5" stroke-linecap="round"/>',
  brain: '<path d="M20 14a10 10 0 0 1 12-4 10 10 0 0 1 12 4 9 9 0 0 1 8 12 9 9 0 0 1-4 16 9 9 0 0 1-12 8 8 8 0 0 1-8 0 9 9 0 0 1-12-8 9 9 0 0 1-4-16 9 9 0 0 1 8-12z" fill="#ff9aa0" stroke="#15172a" stroke-width="2"/><path d="M32 12v40M22 26q6 2 10-2M42 26q-6 2-10-2M22 40q6-2 10 2" fill="none" stroke="#15172a" stroke-width="2"/>',
  ribbon: '<circle cx="32" cy="24" r="16" fill="#ff5a5f" stroke="#7a1d22" stroke-width="2"/><circle cx="32" cy="24" r="9" fill="#fff6df"/><path d="M22 36l-6 22 9-5 4 8 5-20M42 36l6 22-9-5-4 8-5-20" fill="#ff5a5f" stroke="#7a1d22" stroke-width="2" stroke-linejoin="round"/>',
  medal: '<path d="M20 4h10l4 16-8 4zM44 4H34l-4 16 8 4z" fill="#5b8cff"/><circle cx="32" cy="38" r="16" fill="#cfd5ea" stroke="#6d7499" stroke-width="2"/><text x="32" y="44" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="16" fill="#15172a">2</text>',
  flame: '<path d="M32 4c4 10 16 16 16 32a16 16 0 0 1-32 0c0-8 4-12 6-16 2 6 6 8 6 8 0-10 4-18 4-24z" fill="#ff9a3c" stroke="#8a3a0a" stroke-width="2"/><path d="M32 30c3 5 8 8 8 14a8 8 0 0 1-16 0c0-5 4-8 8-14z" fill="#ffe27a"/>',
  dice: '<rect x="8" y="8" width="48" height="48" rx="10" fill="#fff6df" stroke="#15172a" stroke-width="2"/><g fill="#15172a"><circle cx="22" cy="22" r="4"/><circle cx="42" cy="42" r="4"/><circle cx="32" cy="32" r="4"/><circle cx="42" cy="22" r="4"/><circle cx="22" cy="42" r="4"/></g>',
};
/* each award's icon, by its title */
export function iconOf(a: ShelfAward): string {
  const t = a.t.toLowerCase();
  if (a.spoon) return "ribbon";
  if (/thief|liar/.test(t)) return "mask"; if (/thinker|eagle|school/.test(t)) return "brain"; if (/dead/.test(t)) return "bolt"; if (/battle|captain/.test(t)) return "crown"; if (/aim|bullseye/.test(t)) return "target";
  if (/pin|flyer|map/.test(t)) return "globe"; if (/sharp|brain|lie detector/.test(t)) return "brain"; if (/bridesmaid/.test(t)) return "medal";
  if (/streak|hot/.test(t)) return "flame"; if (/wild|guess|roller|bullet/.test(t)) return "dice";
  if (/biggest|whitewash|wire|comeback|fastest/.test(t)) return "bolt";
  return "trophy";
}
const Icon = ({ k }: { k: string }) => <svg className="aws-ic" viewBox="0 0 64 64" aria-hidden dangerouslySetInnerHTML={{ __html: P[k] || P.trophy }} />;

/* phone: the narrow list (two to a row); else the TV's shelf (four to a row) */
export function AwardShelf({ awards, color, phone }: { awards: ShelfAward[]; color: (team: number) => string; phone?: boolean }) {
  const picks = useMascotPicks();
  if (!awards.length) return null;
  const A = awards.slice(0, 8), per = phone ? 2 : Math.min(4, A.length <= 4 ? A.length : Math.ceil(A.length / 2)), rows = Math.ceil(A.length / per);
  return (
    <div className={"aws" + (phone ? " phone" : "")} role="list" aria-label="The awards" style={{ ["--rows" as string]: rows } as CSSProperties}>
      {phone && <div className="eyebrow text-center">The awards</div>}
      {Array.from({ length: rows }, (_, r) => {
        const its = A.slice(r * per, (r + 1) * per);
        return (
          <div key={r} className="aws-row">
            {its.map((a, j) => { const i = r * per + j, c = j + (per - its.length) / 2, col = a.team != null ? color(a.team) : undefined;
              /* (each comes up in the middle of the shelf, big, then settles in its place) */
              const dx = ((per - 1) / 2 - c) * 104, dy = ((rows - 1) / 2 - r) * 100 - (phone ? 40 : 70);
              return (
                <div key={a.t + i} role="listitem" className={"aws-it" + (a.spoon ? " boo" : "")}
                  style={{ animationDelay: `${i * AWARD_STEP_MS}ms`, flexBasis: `calc((100% - ${(per - 1) * (phone ? 8 : 16)}px) / ${per})`,
                    ["--dx" as string]: `${dx}%`, ["--dy" as string]: `${dy}%` } as CSSProperties}>
                  <div className="cup"><Icon k={iconOf(a)} />
                    {a.team != null && <Mascot kind={mascotOf(picks, a.team)} color={color(a.team)} mood={a.spoon ? "idle" : "right"} size={0} className={a.spoon ? "sad" : ""} />}</div>
                  <b>{a.t}</b>
                  <span style={{ color: col }}><bdi>{a.who}</bdi></span>
                  {a.note && <i>{a.note}</i>}
                </div>); })}
            <span className="aws-shelf" aria-hidden />
          </div>); })}
    </div>);
}
