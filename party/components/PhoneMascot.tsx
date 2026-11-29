"use client";
/* YOUR MASCOT ON YOUR PHONE, DURING A GAME (29 Nov, the owner's picks from the morning page, options C and D; every
   setup, 2 teams to 8, with a TV or none). One switch, MyTeam, set where a captain's or a player's game screen is drawn
   (the host has no team, so none):
   - C, your result: beside "✓ Your team…" / "✗ Your team…", your team's mascot, a size up: smiling and jumping with
     sparkles when your team got it, sad under its rain cloud with a tear when it didn't, a shrug when nobody did. It
     sits beside the line, never over the answer or the table under it ("don't let it hide the answer").
   - D, while you wait: once your team's answer is in, your mascot fills the wait above "Locked in": it juggles, or it
     dozes off with our Zzz (a different one each question).
   Motion off: the mascot stands still, as everywhere. */
import { createContext, useContext } from "react";
import { Mascot, mascotOf, useMascotPicks } from "./Mascot";
import { Zzz } from "./Zzz";
import { MANY_COLORS } from "@/lib/many/logic";

export const MyTeam = createContext<number | null>(null);

/* C: the mascot for "how your team did" (ok: got it; no: didn't; mid: nobody, or a tie) */
export function ResultMascot({ tone }: { tone: "ok" | "no" | "mid" }) {
  const t = useContext(MyTeam), picks = useMascotPicks();
  if (t == null) return null;
  return <Mascot kind={mascotOf(picks, t)} color={MANY_COLORS[t]} mood={tone === "ok" ? "right" : tone === "no" ? "wrong" : "none"} size={64}
    className={"res-msc" + (tone === "no" ? " cry" : "")} key={tone} />;
}

/* D: the mascot that waits with you once your answer is in; which way it waits goes with the question */
export function WaitMascot({ seed = "" }: { seed?: string }) {
  const t = useContext(MyTeam), picks = useMascotPicks();
  if (t == null) return null;
  let h = 0; for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) | 0;
  const doze = (h & 1) === 1;
  return (
    <div className={"wait-msc " + (doze ? "doze" : "juggle")} aria-hidden>
      {doze ? <span className="wm-z"><Zzz size={26} label="" /></span>
        : <span className="wm-balls"><i style={{ background: "#ff4d82" }} /><i style={{ background: "#31c9f7" }} /><i style={{ background: "#f5c518" }} /></span>}
      <Mascot kind={mascotOf(picks, t)} color={MANY_COLORS[t]} mood={doze ? "idle" : "think"} size={64} className={doze ? "wm-sleep" : "wm-up"} />
    </div>);
}
