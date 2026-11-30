/* THE WINNERS' CELEBRATIONS (28 Nov, the owner: "give me 10+ plus the yay", "some that require multiple mascots and
   some singles", "they come up soooo many times per night": they alternate). Each walk out takes the one that fits how
   many walk together (one; two; three or four) and has waited longest. The steps here; what each one shows (the
   bubble, the hoop, the cap, the cup, the mirror ball, the confetti, the burst) is drawn by MascotParade and the CSS
   (app/globals.css, "the winners' celebrations"). The lines in the bubbles are the owner's own. */

/* (the moonwalk and the conga are out: 29 Nov, the owner) */
export type Cheer = "yay" | "hoop" | "flip" | "pop" | "gotyou" | "noobs" | "school" | "trophy" | "disco"
  | "five" | "bump" | "swing" | "pyramid" | "kick" | "wave" | "twerk"
  /* (a game's or a theme's own: components/gameCheers.tsx; never picked here) */
  | "game";

/* who each one is for: how many walk together (min to max; only: just those sizes) */
/* need: how much free room above them it takes, in mascot heights (the steps never rise higher than the room
   there is; one that needs more than there is waits for a screen with the room); a size of its own can need more */
/* whole: all the winners walk in together from one side, even 5 or 6 (the pyramid: 29 Nov, the owner, "make them
   come in the same side") */
export const CHEERS: { k: Cheer; min: number; max: number; name: string; need: number; only?: number[]; needAt?: Record<number, number>; whole?: boolean }[] = [
  { k: "yay", min: 1, max: 4, name: "Yay!", need: 0 },
  { k: "hoop", min: 1, max: 4, name: "Hula hoop", need: 0 },
  { k: "pop", min: 1, max: 4, name: "Confetti cannon", need: 0 },
  { k: "flip", min: 1, max: 1, name: "Backflip", need: .5 },
  { k: "gotyou", min: 1, max: 1, name: "Got you!", need: 0 },
  { k: "noobs", min: 1, max: 1, name: "Noobs!", need: 0 },
  { k: "school", min: 1, max: 1, name: "Go back to school!", need: .3 },
  { k: "trophy", min: 1, max: 1, name: "The trophy", need: .6 },
  { k: "disco", min: 1, max: 1, name: "Disco", need: .6 },
  { k: "five", min: 2, max: 2, name: "High five", need: .4 },
  { k: "bump", min: 2, max: 2, name: "Chest bump", need: .4 },
  { k: "swing", min: 2, max: 2, name: "Swing round", need: 0 },
  /* (3, 5 or 6, never 4: "a human pyramid with 4 is weird", the owner, 29 Nov; 6 stands three high, so it needs room) */
  { k: "pyramid", min: 3, max: 6, only: [3, 5, 6], name: "Human pyramid", need: .25, needAt: { 6: .8 }, whole: true },
  { k: "kick", min: 3, max: 4, name: "Kick line", need: .2 },
  { k: "wave", min: 2, max: 4, name: "The wave", need: .4 },
  /* (29 Nov, the owner: "one that is moving, jingling his ass… twerking") */
  { k: "twerk", min: 1, max: 4, name: "Twerk", need: 0 },
];
/* the words in the bubble, where there are some */
export const CHEER_SAYS: Partial<Record<Cheer, string>> = { yay: "Yay!", gotyou: "Got you!", noobs: "Noobs!", school: "Go back to school!" };
/* the ones where the line lets go of hands */
export const CHEER_FREE: Cheer[] = ["five", "bump", "swing", "pyramid"];

/* the night's turn: the one that fits and has waited longest (the test page can ask for one: window.__qmbCheer) */
const used: Partial<Record<Cheer, number>> = {};
let clock = 0;
/* n: how many walk out; roomSplit / roomWhole: the free room (in their heights) when more than four come in half from
   each side, and when they all come in together. Gives the one, and whether they all come in together */
export function pickCheer(n: number, roomSplit = 9, roomWhole = roomSplit): { k: Cheer; whole: boolean } {
  const ask = typeof window !== "undefined" ? (window as unknown as { __qmbCheer?: Cheer }).__qmbCheer : undefined;
  const halves = n > 4 ? [Math.ceil(n / 2), Math.floor(n / 2)] : [n];
  const fit = (c: (typeof CHEERS)[number]) => { const sizes = c.whole && n <= c.max ? [n] : halves, whole = sizes.length === 1 && n > 4;
    const room = whole ? roomWhole : roomSplit;
    return sizes.every((s) => (c.only ? c.only.includes(s) : s >= c.min && s <= c.max) && (c.needAt?.[s] ?? c.need) <= room) ? { k: c.k, whole } : null; };
  const fits = CHEERS.map(fit).filter((x): x is { k: Cheer; whole: boolean } => !!x);
  const asked = ask && fits.find((x) => x.k === ask);
  if (asked) return asked;
  if (!fits.length) return { k: "yay", whole: false };
  const best = fits.reduce((a, c) => ((used[c.k] ?? -1) < (used[a.k] ?? -1) ? c : a), fits[0]);
  used[best.k] = ++clock;
  return best;
}

/* what a celebration's steps get: the group (it carries the whole line), each mascot's drawing (they move on their
   own), the spot, and timing that stops at once if the screen changes */
export type CheerCtx = {
  el: HTMLElement; svg: SVGElement[]; w: number; h: number; side: "l" | "r";
  at: (x?: number, y?: number, r?: number) => string;       // the group's transform at its spot (+x, +y, turned r)
  dead: () => boolean;
};
const STOP = Symbol("stop");
export async function runCheer(k: Cheer, c: CheerCtx, move?: string) {
  const { el, svg, side } = c, n = svg.length;
  const chk = () => { if (c.dead()) throw STOP; };
  const wait = async (ms: number) => { await new Promise((r) => setTimeout(r, ms)); chk(); };
  const group = async (frames: Keyframe[], ms: number, easing = "ease-in-out") => { await el.animate(frames, { duration: ms, easing, fill: "forwards" }).finished; chk(); };
  /* what a mascot wears (a game's own: a cap, a mask, the shades, the globe on its head) moves with it, about the same
     point (30 Nov, the owner: "the hat needs to move WITH the mascot's head") */
  const worn = [...el.querySelectorAll<HTMLElement>(".msc-gp")];
  const follow = (i: number, frames: Keyframe[], o: KeyframeAnimationOptions) => {
    const gp = worn[i], sv = svg[i];
    if (k !== "game" || !gp || !sv || !/\bat-(head|face|eyes|above)\b/.test(gp.className)) return;
    const S = sv.getBoundingClientRect(), G = gp.getBoundingClientRect(), cs = getComputedStyle(sv), sc = S.width / (parseFloat(cs.width) || S.width || 1);
    const [ox, oy] = cs.transformOrigin.split(" ").map((v) => parseFloat(v) || 0);
    gp.style.transformOrigin = `${(S.left + ox * sc - G.left) / sc}px ${(S.top + oy * sc - G.top) / sc}px`;
    gp.animate(frames, o);
  };
  const one = (i: number, frames: Keyframe[], ms: number, easing = "ease-in-out", delay = 0) => { const o: KeyframeAnimationOptions = { duration: ms, easing, fill: "forwards", delay };
    follow(i, frames, o); return svg[i].animate(frames, o).finished; };
  const all = async (ps: Promise<unknown>[]) => { await Promise.all(ps); chk(); };
  /* inward: the way it faces at its spot (from the left it faces right); +1 right, -1 left */
  const inward = side === "l" ? 1 : -1;
  const face = (d: "l" | "r" | null) => { if (d) el.dataset.face = d; else delete el.dataset.face; };
  const hop = (y: number, ms: number) => group([{ transform: c.at() }, { transform: c.at(0, y), offset: .45 }, { transform: c.at() }], ms);
  try {
    switch (k) {
      case "yay": {
        for (let i = 0; i < 2; i++) await hop(-40, 400);
        const spin = n > 1 ? 0 : side === "l" ? 360 : -360;
        await group([{ transform: c.at() }, { transform: c.at(0, -80, spin / 2), offset: .5 }, { transform: c.at(0, 0, spin) }], 640, "cubic-bezier(.3,0,.4,1)");
        await wait(260); break;
      }
      case "hoop": await wait(1900); break;
      case "pop": await hop(-50, 460); await wait(1300); break;
      case "flip": {
        /* a backflip: down, up and over backwards, a squash on landing, a puff of dust */
        const over = -360 * inward;
        await group([{ transform: c.at() }, { transform: c.at(0, 10) }], 160);
        await group([{ transform: c.at(0, 10) }, { transform: c.at(0, -120, over / 2), offset: .5 }, { transform: c.at(0, 0, over) }], 760, "cubic-bezier(.3,0,.4,1)");
        el.classList.add("land"); await group([{ transform: c.at() }, { transform: c.at(0, 6) }, { transform: c.at() }], 260); el.classList.remove("land");
        await wait(380); break;
      }
      case "gotyou": {
        /* it leans in, points at the others and laughs (the arm, the laugh: the CSS) */
        await all([one(0, [{ transform: "none" }, { transform: "translateX(6%) rotate(7deg)" }], 260)]);
        await wait(1700);
        await all([one(0, [{ transform: "translateX(6%) rotate(7deg)" }, { transform: "none" }], 220)]); break;
      }
      case "noobs": {
        /* its back to them, a wiggle, then round again: "Noobs!" (the bubble comes in late: the CSS) */
        face(side === "l" ? "l" : null);
        await all([one(0, [0, -11, 11, -11, 11, -11, 11, 0].map((r) => ({ transform: `rotate(${r}deg)` })), 1000)]);
        face(side === "l" ? null : "l");
        await hop(-34, 380); await wait(800); break;
      }
      case "school": {
        /* a graduation cap drops on its head, the finger wags, the head shakes (the cap, the arm: the CSS) */
        await wait(350);
        await all([one(0, [0, -6, 6, -6, 6, -6, 6, 0].map((r) => ({ transform: `rotate(${r}deg)` })), 1300)]);
        await wait(450); break;
      }
      case "trophy": {
        /* the cup goes up over its head (the CSS), two hops under it */
        await wait(450); await hop(-26, 420); await hop(-26, 420); await wait(600); break;
      }
      case "disco": await wait(2300); break;
      case "five": case "bump": {
        /* they let go, face each other (the second turns round), and meet in the air: a slap of hands, or chests */
        const inn = k === "five" ? 10 : 16, up = k === "five" ? -36 : -40, tilt = k === "five" ? 0 : -10;
        const T = (x: number, y: number, flip: boolean, r = 0) => `translate(${x}%, ${y}%)${flip ? " scaleX(-1)" : ""} rotate(${r}deg)`;
        face(null);
        await all([one(0, [{ transform: "none" }, { transform: T(-8, 0, false) }], 220), one(1, [{ transform: "none" }, { transform: T(8, 0, true) }], 220)]);
        for (let rep = 0; rep < (k === "five" ? 2 : 1); rep++) {
          el.classList.remove("hit"); void el.offsetWidth; el.classList.add("hit");
          await all([one(0, [{ transform: T(-8, 0, false) }, { transform: T(inn, up, false, tilt), offset: .45 }, { transform: T(-8, 0, false) }], 640),
            one(1, [{ transform: T(8, 0, true) }, { transform: T(-inn, up, true, tilt), offset: .45 }, { transform: T(8, 0, true) }], 640)]);
        }
        await wait(300);
        await all([one(0, [{ transform: T(-8, 0, false) }, { transform: "none" }], 200), one(1, [{ transform: T(8, 0, true) }, { transform: "none" }], 200)]);
        face(side === "r" ? "l" : null); break;
      }
      case "swing": {
        /* hands held, they swing round each other twice: one passes behind, the other in front */
        const path = (s: number) => [0, 1, 2, 3, 4].map((q) => { const a = (q / 4) * Math.PI * 2, x = s * (50 - 50 * Math.cos(a)), depth = Math.sin(a) * s;
          return { transform: `translate(${x}%, ${-6 * Math.abs(Math.sin(a))}%) scale(${1 + 0.12 * depth})`, filter: `brightness(${1 + 0.15 * depth})` }; });
        for (let rep = 0; rep < 2; rep++) await all([one(0, path(1), 900, "linear"), one(1, path(-1), 900, "linear")]);
        await wait(200); break;
      }
      case "pyramid": {
        /* three: two at the bottom, one on top; five: three, then two; six: three, two, one. Each to its spot (in % of
           its own size; the line has one every 86%), the bottom row first, then each row climbs up onto the one below */
        const rows = n === 3 ? [[0, 2], [1]] : n === 5 ? [[0, 2, 4], [1, 3]] : [[0, 2, 5], [1, 4], [3]];
        const msc = [...el.querySelectorAll<HTMLElement>(".msc-row > .msc")], mid = 86 * (n - 1) / 2, spot: Record<number, [number, number]> = {};
        rows.forEach((r, lv) => r.forEach((i, j) => { spot[i] = [mid + (j - (r.length - 1) / 2) * 92 - 86 * i, -74 * lv]; }));
        const to = (i: number, lift = 0, k = 1) => `translate(${spot[i][0] * k}%, ${spot[i][1] + lift}%)`;
        /* (the line crouches to three quarters while they build it, so it fits under the 3-8 answer screens' rows:
           29 Nov) */
        const row = el.querySelector<HTMLElement>(".msc-row"), small = row?.animate([{ transform: "none" }, { transform: "scale(.72)" }], { duration: 320, fill: "forwards", easing: "ease-out" });
        if (row) row.style.transformOrigin = "50% 100%";
        await all(rows[0].map((i) => one(i, [{ transform: "none" }, { transform: to(i) }], 320)));
        for (let lv = 1; lv < rows.length; lv++) {
          rows[lv].forEach((i) => { if (msc[i]) msc[i].style.zIndex = String(3 + lv); });
          await all(rows[lv].map((i) => one(i, [{ transform: "none" }, { transform: to(i, -18, .5), offset: .55 }, { transform: to(i) }], 560, "cubic-bezier(.3,0,.4,1)")));
        }
        el.classList.add("peak"); await wait(1100); el.classList.remove("peak");
        for (let lv = rows.length - 1; lv >= 1; lv--)
          await all(rows[lv].map((i) => one(i, [{ transform: to(i) }, { transform: to(i, -20, .5), offset: .4 }, { transform: "none" }], 460, "cubic-bezier(.4,0,.6,1)")));
        await all(rows[0].map((i) => one(i, [{ transform: to(i) }, { transform: "none" }], 260)));
        await row?.animate([{ transform: "scale(.72)" }, { transform: "none" }], { duration: 260, easing: "ease-in-out" }).finished; small?.cancel();
        msc.forEach((m) => { m.style.zIndex = ""; }); break;
      }
      case "kick": await wait(1900); break;
      /* the twerk: its back to them, the wiggle (the CSS), a look back over its shoulder, a hop round */
      case "twerk": {
        el.classList.add("tw-back"); await wait(1500);
        /* the look back over its shoulder, still going */
        el.classList.remove("tw-back"); face(side === "l" ? "l" : null); await wait(650);
        el.classList.add("tw-back"); await wait(1000);
        el.classList.remove("tw-back"); el.classList.remove("cheer-twerk"); face(side === "l" ? null : "l"); await hop(-30, 380); await wait(250); break;
      }
      /* a game's own (components/gameCheers.tsx): the steps for its move; the thing in each hand moves with the CSS */
      case "game": {
        switch (move) {
          case "hop": for (let i = 0; i < 3; i++) await hop(-36, 420); await wait(300); break;
          case "spin": { const s = side === "l" ? 360 : -360; await hop(-24, 360);
            await group([{ transform: c.at() }, { transform: c.at(0, -50, s / 2), offset: .5 }, { transform: c.at(0, 0, s) }], 720, "cubic-bezier(.3,0,.4,1)"); await wait(700); break; }
          case "throw": await all(svg.map((_, i) => one(i, [{ transform: "none" }, { transform: `rotate(${-12 * inward}deg)`, offset: .4 }, { transform: `rotate(${14 * inward}deg) translateX(${6 * inward}%)`, offset: .6 }, { transform: "none" }], 900, "ease-in-out", i * 90))); await hop(-30, 380); await wait(500); break;
          case "bang": for (let r = 0; r < 3; r++) await all(svg.map((_, i) => one(i, [{ transform: "none" }, { transform: "translateY(4%) scaleY(.94)", offset: .5 }, { transform: "none" }], 320))); await wait(700); break;
          case "lean": await all(svg.map((_, i) => one(i, [{ transform: "none" }, { transform: `rotate(${10 * inward}deg)` }], 380))); await wait(1200); await all(svg.map((_, i) => one(i, [{ transform: `rotate(${10 * inward}deg)` }, { transform: "none" }], 300))); break;
          case "stomp": for (let r = 0; r < 4; r++) await group([{ transform: c.at() }, { transform: c.at(14 * (r % 2 ? -1 : 1), -18), offset: .4 }, { transform: c.at(0, 2), offset: .8 }, { transform: c.at() }], 460); break;
          case "pose": await hop(-20, 340); await wait(1700); break;
          case "curtain": await wait(3000); break;
          case "globe": await hop(-30, 420); await wait(700); await hop(-30, 420); await wait(700); break;
          /* the rave: side to side on the beat, arms up (the CSS), a drop and a spin at the end */
          case "dance": { for (let r = 0; r < 6; r++) { const d = r % 2 ? -1 : 1;
              await group([{ transform: c.at() }, { transform: c.at(16 * d, -14, 10 * d), offset: .5 }, { transform: c.at(0, 0, 0) }], 380); }
            const s2 = side === "l" ? 360 : -360; await group([{ transform: c.at() }, { transform: c.at(0, -44, s2 / 2), offset: .5 }, { transform: c.at(0, 0, s2) }], 640, "cubic-bezier(.3,0,.4,1)"); await wait(250); break; }
          /* the rock star: strums, then leans right back on a big chord with a jump, twice */
          case "strum": for (let r = 0; r < 2; r++) { await wait(800);
            await all([...svg.map((_, i) => one(i, [{ transform: "none" }, { transform: `rotate(${-16 * inward}deg)`, offset: .3 }, { transform: `rotate(${-16 * inward}deg)`, offset: .75 }, { transform: "none" }], 900)), hop(-34, 900)]); } await wait(300); break;
          default: await wait(2100);   // (wave, shake, bob, strum: the CSS)
        }
        break;
      }
      case "wave": await wait(1500); break;
    }
  } catch (e) { if (e !== STOP) throw e; }
  finally { svg.forEach((s) => s.getAnimations().forEach((a) => a.cancel())); worn.forEach((w) => w.getAnimations().filter((a) => a instanceof CSSAnimation === false).forEach((a) => a.cancel())); el.querySelector(".msc-row")?.getAnimations().forEach((a) => a.cancel());
    el.classList.remove("land", "glide", "hit", "peak"); }
}
