/* REACTIONS (29 Nov, the owner: the room reacts, but "only when the screen is pretty much empty… at the end of one
   mini game or at the end of one standard trivia game", "maximum 4 taps per player", one row or two at most). Anyone on
   a team taps one on their phone; it rises up the TV with their name (no TV: on everyone's phone, gone before the next
   question). Ten: five drawn our way (the confetti among them, 30 Nov: "pure confettis… no need for a mascot"), and
   five of the player's own mascot (components/Reactions.tsx). The four is never said (30 Nov): a fifth tap just isn't
   shown. */
export type ReactId = "lol" | "fire" | "wow" | "clap" | "noob" | "yay" | "school" | "twerk" | "chapeau" | "boom";
export const REACTIONS: { id: ReactId; label: string; say?: string; mascot?: boolean; short?: string }[] = [
  { id: "lol", label: "Crying laughing" }, { id: "fire", label: "On fire" }, { id: "wow", label: "Shocked" }, { id: "clap", label: "Applause" },
  { id: "boom", label: "Confetti" },
  { id: "noob", label: "Noob!", say: "Noob!", mascot: true, short: "Noob" }, { id: "yay", label: "Yay!", say: "Yay!", mascot: true, short: "Yay" },
  { id: "school", label: "Go back to school!", say: "Go back to school!", mascot: true, short: "School" }, { id: "twerk", label: "Twerk", mascot: true, short: "Twerk" },
  { id: "chapeau", label: "Chapeau!", say: "Chapeau!", mascot: true, short: "Chapeau" },
];
export const isReact = (r: unknown): r is ReactId => REACTIONS.some((x) => x.id === r);
export const REACT_MAX = 4;
/* one that's up: who sent it (their team, their name), what, and when (the TV's clock); tap: the phone's tag for it, so
   a screen that already showed it from the quick line (lib/liveCount.ts, 2 Dec) doesn't show it twice */
export type Reaction = { id: number; r: ReactId; team: number; name: string; at: number; tap?: string };
/* how long one stays up */
export const REACT_MS = 4200;
/* the screens where the room can react: a game's result, the end of a question round, the night's end */
export const reactScreen2 = (sc: string) => /Summary$/.test(sc) || sc === "roundScore" || sc === "auctionResult" || sc === "final";
export const reactScreenMany = (sc: string) => sc === "summary" || sc === "final";
/* the TV's side, every setup: a tap taken if it's one of the ten, on a screen where reacting is on, under the count */
export function takeReaction(box: { key: string; n: Record<string, number>; list: Reaction[]; seq: number }, key: string, user: string, r: unknown, team: number | null | undefined, name: string, now: number, tap?: unknown): boolean {
  if (!isReact(r) || team == null || team < 0) return false;
  if (box.key !== key) { box.key = key; box.n = {}; box.list = []; }
  if ((box.n[user] ?? 0) >= REACT_MAX) return false;
  box.n[user] = (box.n[user] ?? 0) + 1;
  box.list = [...box.list.filter((x) => now - x.at < REACT_MS), { id: ++box.seq, r, team, name: name.slice(0, 18), at: now, ...(typeof tap === "string" ? { tap: tap.slice(0, 12) } : {}) }].slice(-24);
  return true;
}
export const liveReactions = (box: { key: string; list: Reaction[] }, key: string, now: number) => (box.key === key ? box.list.filter((x) => now - x.at < REACT_MS) : []);
