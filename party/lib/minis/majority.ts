/* Majority Rules: one copy of its words for every setup (25 Nov, the owner's answers 1 to 18). Apart on purpose: how it
   scores (2 teams: the higher share takes the game, a tie-breaker; 3 to 8: places by share), in each setup's own line. */
import { T_MAJORITY } from "../game";

type Who = [string, { r: number; of: number; team: number }][];
const andList = (L: string[]) => (L.length > 1 ? `${L.slice(0, -1).join(", ")} & ${L[L.length - 1]}` : L.join(""));
/* players ranked by the share of their questions they got right (someone who left for a while played fewer: 25 Nov),
   each with their own count; up to three by name, more than that counted */
const spread = (who: Record<string, { r: number; of: number; team: number }>) => {
  const all: Who = Object.entries(who).filter(([, w]) => w.of > 0), sh = (w: { r: number; of: number }) => w.r / w.of;
  const hi = Math.max(0, ...all.map(([, w]) => sh(w))), lo = Math.min(...all.map(([, w]) => sh(w)));
  return { all, hi, lo, at: (v: number) => all.filter(([, w]) => sh(w) === v) };
};
const say = (L: Who) => {
  const same = L.every(([, w]) => w.r === L[0][1].r && w.of === L[0][1].of), who = L.length > 3 ? `${L.length} players` : andList(L.map(([k]) => k));
  return same ? `${who}, ${L[0][1].r} of ${L[0][1].of}` : L.length > 3 ? who : andList(L.map(([k, w]) => `${k} ${w.r} of ${w.of}`)); };
export const MAJ = {
  title: "Majority Rules",
  unit: "question",
  setupLine: (secs?: number) => `Ten questions, ${secs ?? T_MAJORITY} seconds each: everyone answers on their own phone.`,
  /* the intro's first three rules, the same in every setup (the first in red: 25 Nov, the owner's words) */
  rules: (n: number, secs?: number) => [
    { text: "Everyone plays on their own phone, captains too.", warn: true },
    { text: `${n} questions, four answers, ${secs ?? T_MAJORITY} seconds each. One tap and it's locked.` },
    { text: "Eyes on your own phone: this game is played solo" }],
  /* 2 teams' 4th rule: how it scores there, and the tie */
  ruleTwo: (pts: string) => `Each team scores the share of its answers that are right, so a smaller team isn't at a disadvantage. The higher share takes ${pts}. Tied? One more question, or a point each.`,
  /* 3 to 8 teams' 4th rule, then the night's points */
  ruleMany: "Teams are ranked by the share of their answers that are right.",
  /* one player's own line at a reveal (every setup: 25 Nov) */
  mine: (said: string | null | undefined, right: boolean) => !said ? "You didn't answer this one (it counts as wrong)." : right ? `You said ${said}: right!` : `You said ${said}: wrong.`,
  /* a player's top line while a question is up, and a team's pill at the reveal (every setup) */
  top: "Your own answer: eyes on your phone, no talking",
  pill: (r: number, n: number) => ({ text: `Your team: ${r} of ${n} right`, tone: (r > 0 ? "ok" : "mid") as "ok" | "mid" }),
  /* a team on the TV and the host's phone while a question is up: how many of its list have answered */
  count: (n: number, of: number) => `${n} of ${of}`,
  /* the TV turning a late joiner's tap away (every setup: 25 Nov), and their phone meanwhile */
  late: "You joined after this game started: watch this one.",
  /* the game's result line: the players with the most and the fewest right (every setup, the 3-to-8 words: 25 Nov) */
  whoLine: (who: Record<string, { r: number; of: number; team: number }>) => {
    const { all, hi, lo, at } = spread(who); if (all.length < 2) return "";
    if (hi === lo) { const L = all; const same = L.every(([, w]) => w.r === L[0][1].r && w.of === L[0][1].of); return same ? `Everyone got ${L[0][1].r} of ${L[0][1].of}.` : "Everyone got the same share."; }
    return `Most right: ${say(at(hi))}. Least right: ${say(at(lo))}.`;
  },
  /* the end of the night's two cards: the sharpest, and the least right said plainly, no jab (the owner, 31 Oct; every
     setup, 25 Nov). None when everyone got the same share */
  awards: (who: Record<string, { r: number; of: number; team: number }>) => {
    const { all, hi, lo, at } = spread(who); if (all.length < 2 || hi <= lo) return null;
    const one = (L: Who) => (L.length === 1 ? L[0][1].team : null), top = at(hi), low = at(lo);
    return { sharp: { t: "Sharpest in Majority Rules", who: say(top), team: one(top) },
      spoon: { t: "Least right, Majority Rules", who: say(low), team: one(low), spoon: true as const } };
  },
  /* someone taken off who's back on the game screen is put back: the TV says so */
  backOn: (L: string[]) => `${andList(L)} ${L.length > 1 ? "are" : "is"} back on the list.`,
  watching: "You joined after it started, so you\u2019re watching this one.",
  /* after Start (25 Nov, the owner): taken off during the game, or before it and back too late; and someone back in
     the room, who counts again from the next question */
  offList: "You\u2019re off the list for this one: watch.",
  backNext: "You\u2019re back on the list from the next question.",
  offNext: (n: string) => `${n} is off the list from the next question.`,
  onNext: (n: string) => `${n} is back on the list from the next question.`,
  /* the host's list during the game, and its line */
  duringNote: "Changes count from the next question. The questions already asked stay as they were.",
  /* Start with someone on a list who isn't on the game screen: the host is told first */
  notHere: (L: string[]) => `${andList(L)} ${L.length > 1 ? "aren\u2019t" : "isn\u2019t"} on the game screen.`,
  startAnyway: "Start anyway",
  dropStart: "Take them off and start",
  /* who plays, before Start: the TV's list, and a phone's */
  listHead: "Who plays",
  hostHead: "Who plays: take off anyone who has left",
  start: "Start: everyone\u2019s in",
  nobody: "nobody yet",
  key: "Grey: not on the game screen. Crossed out: taken off.",
  notOn: "You\u2019re not on a list yet.",
  phoneKey: "\u25cf on the game screen \u00b7 \u25cb not here. Everyone listed plays: no answer counts as wrong.",
};

/* Majority Rules' list before Start, every setup (25 Nov, the owner; one copy, 27 Nov): someone taken off (out), then
   seen away (off the game screen, or out of the room: gone), then seen on the game screen (here): back on the list.
   Taken off while on the screen and never away: stays off. settled: past the screen's first seconds, while it's still
   hearing who's here (nobody is taken for away before then) */
export function mrBackOn(out: string[], gone0: string[] | undefined, here: string[], settled: boolean): { out: string[]; gone: string[]; back: string[] } {
  let gone = (gone0 || []).filter((x) => out.includes(x));
  if (settled) for (const x of out) if (!here.includes(x) && !gone.includes(x)) gone = [...gone, x];
  const back = gone.filter((x) => here.includes(x));
  return back.length ? { out: out.filter((x) => !back.includes(x)), gone: gone.filter((x) => !back.includes(x)), back } : { out, gone, back };
}

/* ---- who said what (30 Nov, the owner: "a very small button… to see who answered what… which player is very off"):
   each question's answer from every player counted on it, kept as the game goes, for a small table on the host's
   phone (with no host, the captains'). One copy for every setup ---- */
export type MrEntry = { q: string; a: string; o: string[]; v: Record<string, string | null> };
/* the table: the questions, and each player's picks (the answer's number, -1 no answer, null not counted on it) */
export type MrLog = { qs: { q: string; a: number; o: string[] }[]; who: { n: string; t: number; p: (number | null)[] }[] };
type ListEntry = { name: string; team: number; off?: boolean };
export const mrEntry = (list: ListEntry[], votes: Record<string, string | null | undefined>, q: { question?: string; answer: string; options?: string[] }): MrEntry =>
  ({ q: q.question || "", a: q.answer, o: [...(q.options || [])], v: Object.fromEntries(list.filter((e) => !e.off).map((e) => [e.name, votes[e.name] ?? null])) });
export function mrLog(entries: MrEntry[], list: ListEntry[]): MrLog | undefined {
  if (!entries.length) return undefined;
  const team = new Map(list.map((e) => [e.name, e.team])), names: string[] = [];
  for (const e of entries) for (const n of Object.keys(e.v)) if (!names.includes(n)) names.push(n);
  const qs = entries.map((e) => ({ q: e.q, a: e.o.indexOf(e.a), o: e.o }));
  const who = names.filter((n) => team.has(n)).map((n) => ({ n, t: team.get(n)!, p: entries.map((e) => (n in e.v ? (e.v[n] == null ? -1 : e.o.indexOf(e.v[n]!)) : null)) }));
  /* team by team, the most right first */
  const right = (w: MrLog["who"][number]) => w.p.filter((p, i) => p != null && p === qs[i].a).length;
  who.sort((x, y) => x.t - y.t || right(y) - right(x) || x.n.localeCompare(y.n));
  return { qs, who };
}
