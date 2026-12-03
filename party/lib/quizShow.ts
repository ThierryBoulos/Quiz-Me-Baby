/* Standard Trivia's result, the game-show studio (3 Dec, the owner's pick: option A, "The game-show finale"; the rule the
   same day: 8 seconds at most, from the moment it starts to the points landing in the header). Its timing, the same on
   the TV and on every phone, every setup: components/QuizShow.tsx draws it.
   - 0 s: the studio lights come up; the podiums and their mascots come in; the round on the LED wall ("Round 1",
     "Rounds 1 and 2");
   - 1 s: the podiums' displays roll up to each team's points, together (the most last, at 3 s);
   - 3.25 s: the result: the winner slams its buzzer, its podium's bulbs chase gold, a spotlight finds it, the confetti
     cannons fire; each team's place and what it adds pop up over its head; the result goes up on the wall in the
     game's own words ("Alexandrinaa win the round", "A tied round", "Know It Alls +10");
   - 4.8 s: each team's points fly up into its total in the game's own header, the most first, and its box lights up as
     they land; all in by 6.5 s with 8 teams. */

export type QuizShowData = {
  teams: { name: string; color: string; total: number }[];
  pts: number[];          // what each team's display rolls up to (2 teams: the round's points; 3 to 8: the game's)
  places: number[];       // its place (1st...; tied teams the same)
  add: number[];          // what it adds to its total, flying up into the header
  title: string;          // on the wall first: "Round 1", "Rounds 1 and 2"
  line: { text: string; color: string };   // then the result, in the game's words
  two: boolean;
};

/* the clock, in seconds from the start */
export function qzsPlan(k: number) {
  const C0 = 1.0, CD = 2.0, R = C0 + CD + 0.25;
  const fly = R + 1.55, gap = k > 4 ? 0.1 : 0.13, ride = 0.85;
  /* n: its place in the order they fly (the most first) */
  const flyAt = (n: number) => fly + n * gap, land = (n: number) => flyAt(n) + ride;
  const landed = land(Math.max(0, k - 1));   // the last in (5.78 s with 2 teams, 6.35 with 8)
  return { C0, CD, R, fly, gap, ride, flyAt, land, landed, end: landed + 0.5 };
}
export type QzsPlan = ReturnType<typeof qzsPlan>;
export const qzsSecs = (d: QuizShowData) => qzsPlan(d.teams.length).end;
/* the order the points fly in: every team that adds something, the best place first */
export const qzsFlyOrder = (d: { add: number[]; places: number[] }) => d.add.map((_, t) => t).filter((t) => d.add[t] > 0).sort((a, b) => d.places[a] - d.places[b] || d.add[b] - d.add[a] || a - b);
