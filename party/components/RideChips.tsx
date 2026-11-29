"use client";
/* THE MASCOT RIDES THE POINTS UP, 3 TO 8 TEAMS (29 Nov, the owner's pick from the jumping options, number 1, "across all
   mini-games"). At an answer, once each team's "+N" is up (its row's points, a Closest To Wins card's, a result row's),
   the "+N" flies up to the team's number in "This game" with the team's mascot riding it; there's no room above the
   numbers (the game's name is right there), so the mascot dives into its number as the "+N" lands, and is gone. The
   TV draws the mascots once, out of sight ([data-rider]); this copies them. Motion off: nothing flies. */
import { useEffect, useRef } from "react";
import { Mascot } from "./Mascot";
import { motionOff } from "./Marquee";

export function RideChips({ on, id, teams, at = 2800 }: { on: boolean; id: string; teams: { t: number; kind: number; color: string }[]; at?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!on || motionOff()) return;
    const els: HTMLElement[] = [];
    const timer = window.setTimeout(() => {
      const stage = ref.current?.closest(".tv-stage") as HTMLElement | null; if (!stage || typeof stage.animate !== "function") return;
      const S = stage.getBoundingClientRect(), k = S.height / 720 || 1;
      stage.querySelectorAll<HTMLElement>("[data-gain-src]").forEach((src, n) => {
        const t = src.getAttribute("data-gain-src"); if (t == null || t === "") return;
        if (getComputedStyle(src).visibility === "hidden") return;
        const dst = stage.querySelector<HTMLElement>(`[data-gscore="${t}"]`), tpl = ref.current?.querySelector(`[data-rider="${t}"] > .msc`);
        if (!dst) return;
        const a = src.getBoundingClientRect(), b = dst.getBoundingClientRect();
        const x0 = (a.left + a.width / 2 - S.left) / k, y0 = (a.top + a.height / 2 - S.top) / k, x1 = (b.left + b.width / 2 - S.left) / k, y1 = (b.top + b.height / 2 - S.top) / k;
        const mx = x0 + (x1 - x0) * 0.3, my = y0 + (y1 - y0) * 0.75, d = n * 110;
        const at2 = (x: number, y: number, s: number) => `translate(${x - x0}px, ${y - y0}px) translate(-50%, -50%) scale(${s})`;
        const plus = document.createElement("div"); plus.className = "fly-many"; plus.textContent = (src.textContent || "").trim();
        plus.style.left = x0 + "px"; plus.style.top = y0 + "px"; stage.appendChild(plus); els.push(plus);
        plus.animate([{ transform: at2(x0, y0, .8), opacity: 0 }, { transform: at2(x0, y0 - 10, 1.1), opacity: 1, offset: .15 }, { transform: at2(mx, my, 1), opacity: 1, offset: .6 },
          { transform: at2(x1, y1, .4), opacity: .2 }], { duration: 900, delay: d, easing: "cubic-bezier(.4,0,.6,1)", fill: "both" }).onfinish = () => plus.remove();
        if (!tpl) return;
        const rider = document.createElement("div"); rider.className = "rider sm"; rider.appendChild(tpl.cloneNode(true));
        rider.style.left = x0 + "px"; rider.style.top = y0 + "px"; stage.appendChild(rider); els.push(rider);
        rider.animate([{ transform: at2(x0, y0 - 26, .8), opacity: 0 }, { transform: at2(x0, y0 - 36, 1), opacity: 1, offset: .15 }, { transform: at2(mx, my - 28, 1), opacity: 1, offset: .6 },
          { transform: at2(x1, y1 - 10, .9), opacity: 1, offset: .85 }, { transform: at2(x1, y1, 0), opacity: 0 }], { duration: 1050, delay: d, easing: "cubic-bezier(.4,0,.6,1)", fill: "both" }).onfinish = () => rider.remove();
      });
    }, at);
    return () => { clearTimeout(timer); els.forEach((e) => e.remove()); };
  }, [on, id]);   // eslint-disable-line react-hooks/exhaustive-deps
  return (<span ref={ref} className="rider-tpl" aria-hidden>{teams.map((x) => <span key={x.t} data-rider={x.t}><Mascot kind={x.kind} color={x.color} mood="right" size={28} /></span>)}</span>);
}
