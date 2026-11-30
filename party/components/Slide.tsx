"use client";
/* MOVES, NOT JUMPS (idea 5, 30 Nov, the owner: "show me how slide up turns out… just a sliding of the question"): a
   piece that's on the screen before and after (the flag, the question) glides from where it was to where the next
   screen has it, instead of the screen being swapped in one go. Nothing else on the screens changes.
   How: as the last screen goes, its copy of the piece is kept (a clone) with where it was; the next screen's copy, if
   it comes within a second and a half, stays hidden while the kept one glides, above everything (the new screen fades
   in under it), from the old spot and size to the new one; then the real one shows. Motion off: no glide. */
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { motionOff } from "./Marquee";

const last = new Map<string, { r: DOMRect; w: number; node: HTMLElement; at: number }>();
export function Slide({ id, children, className, style }: { id: string; children: ReactNode; className?: string; style?: React.CSSProperties }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return;
    const prev = last.get(id); last.delete(id);
    if (prev && Date.now() - prev.at < 1500 && !motionOff() && typeof el.animate === "function") {
      const r = el.getBoundingClientRect();
      if (r.width && prev.r.width && prev.w) {
        const g = prev.node; g.setAttribute("aria-hidden", "true");
        Object.assign(g.style, { position: "fixed", left: prev.r.left + "px", top: prev.r.top + "px", width: prev.w + "px", margin: "0", zIndex: "200", pointerEvents: "none", transformOrigin: "0 0" });
        document.body.appendChild(g);
        const s0 = prev.r.width / prev.w, s1 = r.width / prev.w;
        el.style.visibility = "hidden";
        const a = g.animate([{ transform: `scale(${s0})` }, { transform: `translate(${r.left - prev.r.left}px, ${r.top - prev.r.top}px) scale(${s1})` }],
          { duration: 750, easing: "cubic-bezier(.55,0,.2,1)", fill: "forwards" });
        const done = () => { g.remove(); el.style.visibility = ""; };
        a.onfinish = done; a.oncancel = done;
      }
    }
    return () => { const c = el.cloneNode(true) as HTMLElement; last.set(id, { r: el.getBoundingClientRect(), w: el.offsetWidth, node: c, at: Date.now() }); };
  }, [id]);
  return <div ref={ref} className={className} style={style}>{children}</div>;
}
