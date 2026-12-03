"use client";
/* The night chart's room for its end labels ("1. Team A · 5"), measured (2 Dec, the owner: the chart sat too far left,
   no space on its left and lots on its right, because the labels' room was a fixed 360 whatever the names). The chart
   is as wide as its lines plus its longest label, so centring it balances its margins. One piece for the 2-team TV
   (TvGame NightChart) and 3-8 teams' (TvMany NightChartMany). */
import { useLayoutEffect, useRef, useState } from "react";

/* (a first guess from the text, about 0.62 of the size a letter at 17 bold, so the first picture is close; then the
   labels as drawn, measured once they're in, and again once the fonts have loaded) */
export function useLabelRoom(labels: string[], size = 17) {
  const ref = useRef<SVGGElement>(null);
  const guess = Math.ceil(Math.max(0, ...labels.map((l) => l.length)) * size * 0.62);
  const [w, setW] = useState(guess);
  const key = labels.join("|");
  useLayoutEffect(() => {
    let live = true;
    const measure = () => {
      const g = ref.current; if (!g || !live || typeof g.querySelectorAll !== "function") return;
      let m = 0;
      g.querySelectorAll("text").forEach((t) => { try { m = Math.max(m, t.getComputedTextLength()); } catch { /* not drawn */ } });
      if (m > 0) setW(Math.ceil(m));
    };
    measure();
    if (typeof document !== "undefined") void document.fonts?.ready.then(measure);
    return () => { live = false; };
  }, [key]);
  return [ref, w] as const;
}
