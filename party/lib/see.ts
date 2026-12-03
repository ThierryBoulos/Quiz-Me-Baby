/* What Do You See? (12 Nov): the parts the TV, the phones and both setups share. A picture starts blurred (a face, a
   logo) or zoomed right in (a close-up) and clears in steps as the clock runs: every screen works out the step from
   the TV's clock (the question's deadline), so the TV and the phones show the same thing at the same moment. Fully
   clear for the last 3 seconds. With animations off, 5 plain steps instead of about 12 eased ones. */
import type { Two } from "./game";

export type SeeKind = "face" | "logo" | "close";
export const SEE_CLEAR = 3;
/* a buzz (12 Nov, the owner): the picture stops, and the team has this long to say it out loud and type it */
export const SEE_TYPE = 10;          // seconds fully clear at the end
export const SEE_STEPS = 12, SEE_STEPS_STILL = 5;
/* the blur at the start, as a share of the picture's width (so a phone and the TV show the same). A logo is a simple
   shape that reads through a face's blur (checked by eye, 12 Nov): it starts at nearly twice as much */
export const SEE_BLUR: Record<SeeKind, number> = { face: 0.045, logo: 0.085, close: 0 };

/* what every screen gets: the picture (its file's hashed name), how it clears, and at the reveal what it was */
export type SePub = {
  photo: string; kind: SeeKind; effect: "blur" | "zoom"; zoom: [number, number, number] | null;
  total: number;                    // the clock's seconds
  n: number; of: number;            // picture n of 9 (12 with 3 to 8 teams; a tie-breaker goes past it)
  out?: boolean[];                  // a team that guessed wrong (or ran out of its 10 seconds): out of this picture
  buzz?: number | null;             // the team that buzzed, while it answers (the picture and its clock stopped)
  by?: string | null;               // ...and who on that team hit BUZZ (any player can; the captain types the answer)
  typeBy?: number | null;           // ...and when its 10 seconds run out (the TV's clock)
  rev?: { answer: string; notes?: string; credit: string; licence: string; who: number | null; ms: number | null; at: (number | null)[] };
};
/* the bank row's picture fields */
export const sePic = (q: { photo: string; kind: SeeKind; effect: "blur" | "zoom"; zoom?: number[] | null }) =>
  ({ photo: q.photo, kind: q.kind, effect: q.effect, zoom: q.zoom && q.zoom.length === 3 ? [q.zoom[0], q.zoom[1], q.zoom[2]] as [number, number, number] : null });

/* how far it has cleared, 0 (the start) to 1 (clear), in steps: from the seconds gone on the clock */
export function seeStep(gone: number, total: number, still: boolean): number {
  const steps = still ? SEE_STEPS_STILL : SEE_STEPS, run = Math.max(1, total - SEE_CLEAR);
  const p = Math.min(1, Math.max(0, gone / run));
  return Math.min(steps, Math.floor(p * steps + 1e-6)) / steps;
}
/* the seconds gone, from the clock: a deadline (running) or what was left (paused); null deadline and nothing left
   is the end (time up) */
export const seeGone = (total: number, deadline: number | null | undefined, left: number | null | undefined, now: number) =>
  deadline ? total - Math.max(0, (deadline - now) / 1000) : left ? total - left : total;

/* a blurred picture at step q: the blur (a share of the width) and how much it's grown so its soft edges stay out of
   the frame. The blur falls away faster at first, then slowly to sharp */
export const seeBlur = (q: number, kind: SeeKind) => { const b = (SEE_BLUR[kind] || SEE_BLUR.face) * Math.pow(1 - q, 1.6); return { b, grow: 1 + b * 4 }; };
/* a close-up at step q: the zoom (z0 at the start, 1 at the end, geometrically so each step looks the same size)
   and the top-left corner of the part shown (shares of the picture), moving from the focus point to the middle */
export function seeZoom(q: number, zoom: [number, number, number] | null) {
  const [fx, fy, z0] = zoom || [0.5, 0.5, 5];
  const z = Math.pow(z0, 1 - q), half = 0.5 / z;
  const cx = fx + (0.5 - fx) * q, cy = fy + (0.5 - fy) * q;
  const x = Math.min(Math.max(cx - half, 0), 1 - 2 * half), y = Math.min(Math.max(cy - half, 0), 1 - 2 * half);
  return { z, x, y };
}
/* the question over the picture (12 Nov, the owner): a face, a logo, the rest */
export const seeAsk = (kind: SeeKind) => (kind === "face" ? "Who do you see?" : kind === "logo" ? "Which logo do you see?" : "What do you see?");
/* "6.4 s" */
export const seeSecs = (ms: number | null | undefined) => (ms == null ? "" : `${(Math.round(ms / 100) / 10).toFixed(1)} s`);
/* two teams: the fastest right answer takes the picture (the calls as they stand: a host's change, a contest agreed) */
export function seeWinner(ok: Two<boolean | null>, at: Two<number | null>): 0 | 1 | "none" {
  const right = ([0, 1] as const).filter((t) => ok[t] && at[t] != null);
  if (!right.length) return "none";
  return right.length === 1 ? right[0] : (at[0]! <= at[1]! ? 0 : 1);
}
/* the buzzer, the same in every setup (27 Nov, the merge; each says it in its own words). A buzz: null, it's taken;
   "out", this team is out of this picture; "again", its buzz is in already; else the team that buzzed first */
export function seeBuzzErr(out: readonly boolean[] | null | undefined, buzz: number | null | undefined, team: number): null | "out" | "again" | number {
  if (out?.[team]) return "out";
  return buzz == null ? null : buzz === team ? "again" : buzz;
}
/* ...an answer, only from the team that buzzed: null, it's taken; "out"; "first", nobody has buzzed; else who did */
export function seeAnswerErr(out: readonly boolean[] | null | undefined, buzz: number | null | undefined, team: number): null | "out" | "first" | number {
  if (out?.[team]) return "out";
  return buzz === team ? null : buzz == null ? "first" : buzz;
}
/* ...and how far into the picture the buzz came (ms), for the fastest right answer */
export const seeBuzzMs = (total: number, deadline: number, now: number) => Math.round(Math.min(total * 1000, Math.max(0, total * 1000 - (deadline - now))));
/* the words every setup shares: the setup screen's line and the intro's first two rules (23 Nov, the owner) */
export const SEE_SETUP = "12 pictures: a face, a logo or a close-up, getting clearer. Buzz first and get it right to take it.";
/* ...typed, 5 to 8 teams (29 Nov, the owner), in the words of the Airport's line */
export const SEE_SETUP_TYPED = "12 pictures: a face, a logo or a close-up, getting clearer. Captains type one guess; the fastest right answer scores most.";
export const SEE_RULE1 = "A picture goes up, blurred or zoomed right in, and gets clearer as the clock runs: a famous face, a logo, or a close-up.";
/* (with a host, "or your captain types it": the host hears it, so the captain types only if need be; no host, said
   and typed as before: 3 Dec, the owner) */
export const buzzSay = (host: boolean) => host ? "say it out loud, or your captain types it." : "say it out loud while your captain types it.";
export const SEE_RULE2 = (host: boolean) => `Know it? Hit BUZZ: anyone on the team can. The picture stops, and you have 10 seconds to ${buzzSay(host)}`;
/* the fact behind a picture: only for famous faces and logos, never for a close-up (food, objects, animals), and never
   on the host's phone (23 Nov, the owner) */
export const seeNotes = (q: { kind?: string; notes?: unknown } | null | undefined) => (q && (q.kind === "face" || q.kind === "logo") && q.notes ? String(q.notes) : undefined);
/* THE BUZZER GAMES (29 Nov, the owner: "for guess the picture… cocktail or dish… and guess the airport, we do it as a
   buzzer for up to 4 teams, and then… typed for between 5 to 8 teams. So there is a bit more interaction and people
   screaming"; his yes the same evening, with "say it out loud" in all three and any player buzzing). Up to 4 teams the
   first to buzz stops the clock and has its seconds to say it out loud while the captain types it; wrong, that team is
   out of that one and the others can still buzz. 5 to 8 teams, every captain types one guess, the faster right the more
   points. One place says which, for every setup. */
export const BUZZ_UP_TO = 4;
export const BUZZ_GAMES = ["see", "dish", "airport"] as const;
export const buzzGame = (key: string | null | undefined, teams: number) => !!key && (BUZZ_GAMES as readonly string[]).includes(key) && teams <= BUZZ_UP_TO;
/* what "one" of each is, in "out of this picture" (the Cocktail's own: "this one", the owner's words, 24 Nov) */
export const BUZZ_ONE: Record<string, string> = { see: "picture", dish: "one", airport: "board" };
export const outOf = (key: string) => `out of this ${BUZZ_ONE[key] ?? "one"}`;
/* the rules' words for the Cocktail or Dish and the Airport's buzzer (What Do You See?'s own: SEE_RULE2, every setup) */
export const BUZZ_RULE = (typeSecs: number, host: boolean) => `Know it? Hit BUZZ: anyone on the team can. The clock stops, and you have ${typeSecs} seconds to ${buzzSay(host)}`;
/* ...with 3 or 4 teams: the first right buzz scores what a 1st place does */
export const buzzPts = (key: string, k: number) => `Right, and you score ${k} points. Wrong, and you're ${outOf(key)}: the clock goes on and another team can buzz.`;
/* What Do You See? typed, 5 to 8 teams: one guess each (as the Cocktail or Dish) */
export const SEE_TYPED = "Know it? Captains have one guess to type what it is.";
/* SAID OUT LOUD (2 Dec, the owner: "allow for both options… they can type it OR shout and the host press agree. Once the
   host agrees, just move on… no need to type"): with a host, the team that buzzed types its answer as before, or says it
   out loud and the host taps Right or Wrong. Right: the right answer goes in as theirs. Wrong with nothing typed: this,
   in italic grey, where the typed answer would be (every screen, every setup: components/TeamCalls.tsx, WrongAloud) */
export const SAID_WRONG = "Wrong answer";
/* ...and the host's line over the buttons while nothing is typed */
export const HEARD_HOST = "Said it out loud? Tap one to rule: no need to type.";
