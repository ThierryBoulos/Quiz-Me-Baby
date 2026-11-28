"use client";
/* TONIGHT'S BILL (28 Nov, the owner: idea 2, option C, "use all option 2s"): every question round is a film on the
   bill. On the TV its poster stands beside the question: a small scene for its theme (lib/posters.ts), the theme as
   the title, and the question's level as the film's rating, "Rated Hard" (Expert red with its warning mark, as in
   Setup). One piece for every setup. A theme with no drawing of its own (a host's own) gets General Knowledge's. */
import { useId, type CSSProperties, type ReactNode } from "react";
import { FOOT, SCENES } from "@/lib/posters";
import { ExpertMark } from "./LevelChips";

/* the rating: "RATED" and the level; sm: the phones' (no TV) */
export function Rating({ level, sm }: { level: string; sm?: boolean }) {
  const xp = level === "expert";
  return <span className={"tp-rate" + (xp ? " xp" : "") + (sm ? " sm" : "")} aria-label={`Rated ${level}`}><span>Rated</span><b>{xp && <ExpertMark />}{level}</b></span>;
}

/* u: the poster's unit in px (it's 19 wide, 28 tall); a poster's own gradients get their own names (useId) */
export function ThemePoster({ theme, level, u = 12 }: { theme: string; level?: string; u?: number }) {
  const id = "tp" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const key = SCENES[theme] ? theme : "General Knowledge", [foot, acc] = FOOT[key];
  return (
    <div className="tp" style={{ "--u": `${u}px`, "--foot": foot, "--acc": acc } as CSSProperties} aria-hidden>
      <svg className="tp-art" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" dangerouslySetInnerHTML={{ __html: SCENES[key](id) }} />
      <div className="tp-pre">Quiz Me Baby presents</div>
      <div className="tp-foot"><div className="tp-tt">{theme}</div><div className="tp-billing" />{level && <Rating level={level} />}</div>
    </div>);
}

/* the question beside its poster: the poster on the left, everything else (the line above the question, the
   question, the clock and what goes with it) in the column on its right */
export function Bill({ theme, level, u, children }: { theme: string; level?: string; u?: number; children: ReactNode }) {
  return (
    <div className="tp-bill">
      <ThemePoster theme={theme} level={level} u={u} />
      <div className="tp-side">{children}</div>
    </div>);
}
