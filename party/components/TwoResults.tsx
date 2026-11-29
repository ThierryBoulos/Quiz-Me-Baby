"use client";
/* A two-team result in the look the 3-8 team night gave each game (the owner, 31 Oct; 13 Nov): the ballot boxes, the
   flag pole, the ruler, the dartboard, the pins on the map, the flap tiles, the glasses, the word cards, the
   barrels, the photo piles; and for the two-team night's own
   games, the Auction's bidding paddles, the Battle's two shields, and a round's game-show lecterns. Every one in the
   same layout: the title, the picture with each team's place and what it adds under it, then the line the coins fly
   from. It makes plain that these numbers are this game's (or this round's), not the night's. */
import { Fragment } from "react";
import type { Pub, Two } from "@/lib/game";
import { MANY_COLORS } from "@/lib/many/logic";
import type { PubMany } from "@/lib/many/view";
import { BallotsMany, BarrelsMany, BubblesMany, PilesMany, WordsMany, Caption, DartboardMany, FlagPoleMany, FlapsMany, GlassesMany, LecternsMany, PinsMapMany, revealOf } from "./many/PartsMany";
import { PinMap } from "./PinMap";
import { Ruler } from "./Ruler";
import { Mascot, mascotOf, useMascotPicks } from "./Mascot";

/* when the line under a two-team picture comes in: once the second team (the winner) has landed; a tie, both at once */
export const twoDone = (winner: 0 | 1 | null | undefined) => revealOf({ places: winner == null ? [1, 1] : [1, 2] }, 2).done;

/* the mini-games with a look of their own */
export const TWO_LOOKS = ["majority", "flag", "closest", "pin", "map", "airport", "dish", "saysame", "roulette", "see"];

/* a two-team result, as the 3-8 team pieces read it: each team's points (or share), its place (a tie shares 1st),
   and what the place adds to the night */
function two(pub: Pub, pts: Two<number>, winner: 0 | 1 | null | undefined, award: number[], opts: { pct?: boolean; noAward?: boolean; plus?: boolean; spins?: number[][]; got?: string[][]; words?: { w: string; ok: boolean }[][] } = {}): PubMany {
  const places = [0, 1].map((t) => (winner == null ? 1 : winner === t ? 1 : 2));
  return {
    teams: pub.teams.map((t, i) => ({ name: t.name, score: t.score, color: MANY_COLORS[i] })),
    summary: { wins: [...pts], pts: [...pts], shares: opts.pct ? pts.map((x) => x / 100) : undefined, places, award, noAward: opts.noAward, plus: opts.plus, spins: opts.spins, got: opts.got, words: opts.words },
  } as unknown as PubMany;
}
const awardOf = (pub: Pub, winner: 0 | 1 | null | undefined, award?: Two<number>) => (award ?? [winner === 0 ? pub.mini?.pts ?? 0 : 0, winner === 1 ? pub.mini?.pts ?? 0 : 0]) as number[];

export function TwoResult({ pub, sound = false }: { pub: Pub; sound?: boolean }) {
  const key = pub.mini?.key, S0 = pub.summary;
  if (!S0 || !key || !TWO_LOOKS.includes(key)) return null;
  const P = two(pub, S0.wins, S0.winner, awardOf(pub, S0.winner, S0.award), { pct: !!pub.mini?.pct, spins: S0.spins, got: S0.got, words: S0.words }), S = P.summary!;
  if (key === "majority") return <BallotsMany pub={P} />;
  if (key === "roulette") return <BarrelsMany pub={P} />;
  if (key === "see") return <PilesMany pub={P} />;
  if (key === "flag") return <FlagPoleMany pub={P} />;
  if (key === "closest") return <Ruler ans={0} scale teams={P.teams.map((t, i) => ({ name: t.name, color: t.color, letter: "AB"[i], guess: S.pts[i], win: S.places[i] === 1 && S.award[i] > 0, pts: S.award[i] || undefined }))} />;
  if (key === "pin") return <DartboardMany pub={P} />;
  if (key === "map") return <PinsMapMany pub={P} map={<PinMap marks={[]} interactive={false} height="100%" label="The world" bare />} />;
  if (key === "airport") return <FlapsMany pub={P} />;
  if (key === "dish") return <GlassesMany pub={P} sound={sound} />;
  /* Don't Say the Same: each team's words on its pile (a game saved before 14 Nov kept no words: its bubbles) */
  return S.words ? <WordsMany pub={P} /> : <BubblesMany pub={P} />;
}

/* the end of a round of questions: the question-round lecterns, each lit with what the team scored this round,
   written "+2", so it reads as points added, not the night's total (the owner, 31 Oct) */
export function RoundLecterns({ pub }: { pub: Pub }) {
  const p = (pub.roundPts ?? [0, 0]) as Two<number>, w = p[0] === p[1] ? null : p[0] > p[1] ? 0 : 1;
  return <LecternsMany pub={two(pub, p, w, [...p], { noAward: true, plus: true })} />;
}

/* the Auction: a bidding paddle a team, the lots it won on it; the winner's held up high, the trophy on it */
export function AuctionPaddles({ pub }: { pub: Pub }) {
  const A = pub.auction!, P = two(pub, A.wins, A.winner, awardOf(pub, A.winner, A.award)), S = P.summary!, T = P.teams, picks = useMascotPicks();
  return (
    <div className="flex items-end justify-center gap-24" role="list" aria-label={"Lots won: " + T.map((t, i) => `${t.name} ${S.pts[i]}`).join(", ")}>
      {[0, 1].map((t) => { const lit = S.award[t] > 0 && S.places[t] === 1, c = T[t].color; return (
        <div key={t} role="listitem" className="lectern-in flex flex-col items-center gap-1" style={{ width: 200, paddingTop: 30, animationDelay: revealOf(S, 2).at(t) + "s" }}>
          {/* room above for the winner's paddle, held up */}
          {/* a little wave once it's up: the winner's bigger and faster */}
          <div className={"paddle-wave" + (lit ? " win" : "")} style={{ animationDelay: revealOf(S, 2).at(t) + 0.6 + "s" }}>
          <svg viewBox="0 0 120 190" width={150} height={238} aria-hidden style={{ overflow: "visible", transform: lit ? "translateY(-28px) rotate(-6deg)" : "rotate(4deg)", transition: "transform .6s" }}>
            <rect x="52" y="104" width="16" height="80" rx="6" fill="#c9a26b" stroke="rgba(0,0,0,.35)" />
            {/* a solid paddle under the colour, so a dimmed one never shows its handle through it (the owner, 31 Oct) */}
            <circle cx="60" cy="58" r="54" fill="#0b0e24" />
            <circle cx="60" cy="58" r="54" fill={c} opacity={S.award[t] > 0 ? 1 : 0.45} style={{ filter: lit ? `drop-shadow(0 0 18px ${c})` : undefined }} />
            <circle cx="60" cy="58" r="44" fill="none" stroke="rgba(255,255,255,.35)" strokeWidth="2" />
            {/* the winner's trophy sits on the paddle, under the lots won (the owner, 31 Oct) */}
            <text x="60" y={lit ? 67 : 76} textAnchor="middle" fontFamily="var(--font-display)" fontSize={lit ? 46 : 52} fill="#04050e">{S.pts[t]}</text>
            {lit && <text x="60" y="99" textAnchor="middle" fontSize="24" role="img" aria-label="takes it">🏆</text>}
          </svg>
          </div>
          {/* (its team's mascot beside its caption, cheering if it took the game: 28 Nov) */}
          <div className="flex items-center gap-2"><Mascot kind={mascotOf(picks, t)} color={MANY_COLORS[t]} mood={lit ? "right" : S.award[t] > 0 ? "idle" : "wrong"} size={56} delay={t * 0.6} /><Caption pub={P} t={t} dense={false} /></div>
        </div>); })}
    </div>);
}

/* Battle of the Captains: two shields face to face, each captain's score on it; the winner's lit, a trophy over it.
   The clashing shields (the owner's pick, 14 Nov): they slide in from either side and clash in the middle, a flash at
   the VS. (Battle is two teams only; the shields keep the scoreboard's sides) */
export function BattleShields({ pub }: { pub: Pub }) {
  const B = pub.battle!, P = two(pub, B.score, B.winner, awardOf(pub, B.winner, B.award)), S = P.summary!, T = P.teams;
  const shield = "M60 6 L110 22 L106 84 Q100 132 60 154 Q20 132 14 84 L10 22 Z";
  return (
    <div className="flex items-end justify-center gap-10" role="list" aria-label={"Battle of the Captains: " + T.map((t, i) => `${t.name} ${S.pts[i]}`).join(", ")}>
      {[0, 1].map((t) => { const lit = S.award[t] > 0 && S.places[t] === 1, c = T[t].color; return (<Fragment key={t}>
        {t === 1 && <div className="display text-44 self-center mb-24 relative" style={{ color: "var(--color-ink-3)" }}>VS<span className="battle-spark" aria-hidden /></div>}
        <div role="listitem" className={"flex flex-col items-center gap-1 " + (t === 0 ? "battle-in-l" : "battle-in-r")} style={{ width: 200 }}>
          <span className="text-28 leading-none" style={{ visibility: lit ? "visible" : "hidden" }} role={lit ? "img" : undefined} aria-label={lit ? "takes it" : undefined}>🏆</span>
          <svg viewBox="0 0 120 160" width={160} height={213} aria-hidden style={{ overflow: "visible" }}>
            <defs><linearGradient id={"sh" + t} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c} /><stop offset="1" stopColor={c} stopOpacity=".35" /></linearGradient></defs>
            <path d={shield} fill="#0b0e24" />
            <path d={shield} fill={`url(#sh${t})`} opacity={S.award[t] > 0 ? 1 : 0.45} stroke="rgba(255,255,255,.7)" strokeWidth="2.5" style={{ filter: lit ? `drop-shadow(0 0 18px ${c})` : undefined }} />
            <text x="60" y="98" textAnchor="middle" fontFamily="var(--font-display)" fontSize="60" fill="#04050e">{S.pts[t]}</text>
          </svg>
          <Caption pub={P} t={t} dense={false} />
        </div></Fragment>); })}
    </div>);
}
