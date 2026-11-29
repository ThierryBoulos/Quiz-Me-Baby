/* THE WINNERS' CELEBRATIONS (28 Nov, the owner: "give me 10+ plus the yay", "some that require multiple mascots and
   some singles", "they come up soooo many times per night": they alternate). Each walk out takes the one that fits how
   many walk together (one; two; three or four) and has waited longest. The steps here; what each one shows (the
   bubble, the hoop, the cap, the cup, the mirror ball, the confetti, the burst) is drawn by MascotParade and the CSS
   (app/globals.css, "the winners' celebrations"). The lines in the bubbles are the owner's own. */

export type Cheer = "yay" | "hoop" | "flip" | "pop" | "gotyou" | "noobs" | "school" | "trophy" | "moon" | "disco"
  | "five" | "bump" | "swing" | "pyramid" | "kick" | "conga" | "wave";

/* who each one is for: how many walk together (min to max) */
/* need: how much free room above them it takes, in mascot heights (the steps never rise higher than the room
   there is; one that needs more than there is waits for a screen with the room) */
export const CHEERS: { k: Cheer; min: number; max: number; name: string; need: number }[] = [
  { k: "yay", min: 1, max: 4, name: "Yay!", need: 0 },
  { k: "hoop", min: 1, max: 4, name: "Hula hoop", need: 0 },
  { k: "pop", min: 1, max: 4, name: "Confetti cannon", need: 0 },
  { k: "flip", min: 1, max: 1, name: "Backflip", need: .5 },
  { k: "gotyou", min: 1, max: 1, name: "Got you!", need: 0 },
  { k: "noobs", min: 1, max: 1, name: "Noobs!", need: 0 },
  { k: "school", min: 1, max: 1, name: "Go back to school!", need: .3 },
  { k: "trophy", min: 1, max: 1, name: "The trophy", need: .6 },
  { k: "moon", min: 1, max: 1, name: "Moonwalk", need: 0 },
  { k: "disco", min: 1, max: 1, name: "Disco", need: .6 },
  { k: "five", min: 2, max: 2, name: "High five", need: .4 },
  { k: "bump", min: 2, max: 2, name: "Chest bump", need: .4 },
  { k: "swing", min: 2, max: 2, name: "Swing round", need: 0 },
  { k: "pyramid", min: 3, max: 4, name: "Human pyramid", need: .25 },
  { k: "kick", min: 3, max: 4, name: "Kick line", need: .2 },
  { k: "conga", min: 2, max: 4, name: "Conga", need: .15 },
  { k: "wave", min: 2, max: 4, name: "The wave", need: .4 },
];
/* the words in the bubble, where there are some */
export const CHEER_SAYS: Partial<Record<Cheer, string>> = { yay: "Yay!", gotyou: "Got you!", noobs: "Noobs!", school: "Go back to school!" };
/* the ones where the line lets go of hands */
export const CHEER_FREE: Cheer[] = ["five", "bump", "swing", "pyramid", "conga"];

/* the night's turn: the one that fits and has waited longest (the test page can ask for one: window.__qmbCheer) */
const used: Partial<Record<Cheer, number>> = {};
let clock = 0;
export function pickCheer(sizes: number[], room = 9): Cheer {
  const ask = typeof window !== "undefined" ? (window as unknown as { __qmbCheer?: Cheer }).__qmbCheer : undefined;
  const fits = CHEERS.filter((c) => sizes.every((s) => s >= c.min && s <= c.max) && c.need <= room);
  if (ask && fits.some((c) => c.k === ask)) return ask;
  const k = fits.reduce((a, c) => ((used[c.k] ?? -1) < (used[a.k] ?? -1) ? c : a), fits[0]).k;
  used[k] = ++clock;
  return k;
}

/* what a celebration's steps get: the group (it carries the whole line), each mascot's drawing (they move on their
   own), the spot, and timing that stops at once if the screen changes */
export type CheerCtx = {
  el: HTMLElement; svg: SVGElement[]; w: number; h: number; side: "l" | "r";
  at: (x?: number, y?: number, r?: number) => string;       // the group's transform at its spot (+x, +y, turned r)
  dead: () => boolean;
};
const STOP = Symbol("stop");
export async function runCheer(k: Cheer, c: CheerCtx) {
  const { el, svg, side } = c, n = svg.length;
  const chk = () => { if (c.dead()) throw STOP; };
  const wait = async (ms: number) => { await new Promise((r) => setTimeout(r, ms)); chk(); };
  const group = async (frames: Keyframe[], ms: number, easing = "ease-in-out") => { await el.animate(frames, { duration: ms, easing, fill: "forwards" }).finished; chk(); };
  const one = (i: number, frames: Keyframe[], ms: number, easing = "ease-in-out", delay = 0) => svg[i].animate(frames, { duration: ms, easing, fill: "forwards", delay }).finished;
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
      case "moon": {
        /* it glides backwards, away from where it faces, spins on the spot, and struts back */
        const back = -inward * 120;
        el.classList.add("glide");
        await group([{ transform: c.at() }, { transform: c.at(back) }], 1300, "linear");
        el.classList.remove("glide");
        await group([{ transform: c.at(back) }, { transform: c.at(back, -10, inward * 360) }], 520, "cubic-bezier(.3,0,.4,1)");
        await wait(240);
        await group([{ transform: c.at(back, 0, inward * 360) }, { transform: c.at(0, 0, inward * 360) }], 560, "cubic-bezier(.4,0,.4,1)"); break;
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
        /* three: two at the bottom, one up on top; four: three at the bottom, one on top */
        const base = n === 3 ? [0, 2] : [0, 1, 3], top = n === 3 ? 1 : 2, msc = [...el.querySelectorAll<HTMLElement>(".msc-row > .msc")];
        const bx: Record<number, number> = n === 3 ? { 0: 40, 2: -40 } : { 0: 0, 1: 0, 3: -100 }, tx = n === 3 ? 0 : -100;
        msc[top].style.zIndex = "4";
        /* (the line crouches to three quarters while they build it, so it fits under the 3-8 answer screens' rows:
           a pyramid is 1.7 of them high, those screens have room for about 1.3; 29 Nov) */
        const row = el.querySelector<HTMLElement>(".msc-row"), small = row?.animate([{ transform: "none" }, { transform: "scale(.72)" }], { duration: 320, fill: "forwards", easing: "ease-out" });
        if (row) row.style.transformOrigin = "50% 100%";
        await all(base.map((i) => one(i, [{ transform: "none" }, { transform: `translateX(${bx[i]}%)` }], 320)));
        await all([one(top, [{ transform: "none" }, { transform: `translate(${tx / 2}%, -92%)`, offset: .55 }, { transform: `translate(${tx}%, -74%)` }], 560, "cubic-bezier(.3,0,.4,1)")]);
        el.classList.add("peak"); await wait(1100); el.classList.remove("peak");
        await all([one(top, [{ transform: `translate(${tx}%, -74%)` }, { transform: `translate(${tx / 2}%, -95%)`, offset: .4 }, { transform: "none" }], 460, "cubic-bezier(.4,0,.6,1)")]);
        await all(base.map((i) => one(i, [{ transform: `translateX(${bx[i]}%)` }, { transform: "none" }], 260)));
        await row?.animate([{ transform: "scale(.72)" }, { transform: "none" }], { duration: 260, easing: "ease-in-out" }).finished; small?.cancel();
        msc[top].style.zIndex = ""; break;
      }
      case "kick": await wait(1900); break;
      case "conga": {
        /* they let go, turn the same way and conga forward, a kick on every fourth step, then back */
        await group([{ transform: c.at() }, { transform: c.at(inward * 70) }], 1100, "linear");
        await group([{ transform: c.at(inward * 70) }, { transform: c.at() }], 1100, "linear"); break;
      }
      case "wave": await wait(1500); break;
    }
  } catch (e) { if (e !== STOP) throw e; }
  finally { svg.forEach((s) => s.getAnimations().forEach((a) => a.cancel())); el.querySelector(".msc-row")?.getAnimations().forEach((a) => a.cancel());
    el.classList.remove("land", "glide", "hit", "peak"); }
}
