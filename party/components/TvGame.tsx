"use client";
import { MANY_COLORS } from "@/lib/many/logic";
import { Mascot, MascotCorners, MascotParade, useLater, useMascot, type Mood } from "./Mascot";
import { useEffect, useRef, useState } from "react";
import { FitLine } from "./Fit";
import { FitBody } from "./TvStage";
import { Bill } from "./Poster";
import { topOf } from "@/lib/mascots";
import { MajorityJoin, MajorityRevealTv, MajorityTv, WhoPlaysTv } from "./MajorityGame";
import type { Pub, Two } from "@/lib/game";
import { Clock, useAfter, useSecondsLeft } from "./Clock";
import { BattleAnswer, BattleHalf, flagText } from "./PhoneGame";
import { ComebackIntro, ComebackQTv, ComebackResult, ComebackRevealTv } from "./Comeback";
import { cbResultDone, cbResultHead, cbRevealHead, COMEBACK_TITLE } from "@/lib/comeback";
import { AskHead, battleNeeds, comebackTeams, decidedFun, decidedHead, decidedPts, decidedWho, silent, tieCall, tieHead, Hud, LifelineStrip, MiniIntro, pinMarks, RoundIntro, ScoreBoard, SuddenRules, Verdict } from "./GameParts";
import { RouletteTv } from "./Roulette";
import { StakesTv } from "./Stakes";
import { StakesTableTv, stakesOfTwo } from "./StakesTable";
import { HighNoonTv, highNoonOfTwo } from "./HighNoon";
import { ElectionTv, electionOfTwo } from "./ElectionNight";
import { takeText, TeamRows as Rows, TwoTeamTv } from "./many/PartsMany";
import { SeeTv } from "./See";
import { AirportRevealTv, AirportTv } from "./Airport";
import { ClosestRevealTv, ClosestTv } from "./Closest";
import { PinRevealTv, PinTv } from "./Pin";
import { FlagTv } from "./Flag";
import { MapRevealTv, MapTv } from "./MapGame";
import { SayRevealTv, SayTv, sayWord } from "./SayGame";
import { DishTv } from "./DishGame";
import { answerLast, SentLine, TeamCalls, WrongAloud, type CallTeam } from "./TeamCalls";
import { BEAT_MS, DECIDED, FLY_MS, flyAt, poss, possEnd, SD_MISS, showKm, TIE_SCREENS } from "@/lib/game";
import { dishPlan } from "@/lib/dishBar";
import { AuctionPaddles, BattleShields, TWO_LOOKS, TwoResult, twoDone } from "./TwoResults";
import { QuizShowTv, quizOfTwo } from "./QuizShow";
import { qzsPlan } from "@/lib/quizShow";
import { FoolResult, FoolTv } from "./Fool";
import { foolDone } from "@/lib/fool";
import { InterrogationTv, foolOfTwo } from "./Interrogation";
import { irPlan } from "@/lib/interrogation";
import { useFlyingPoints, useScreenAt, useToastOn } from "./Motion";
import { d, PausedTv, WinSign } from "./TvBits";
import { AwardShelf } from "./AwardShelf";
import { NightIntroTv } from "./NightIntro";
import { useLiveCount } from "@/lib/liveCount";
import { MomentLayer } from "./Moments";
import { DishBarTv, dishOfTwo } from "./DishBar";
import { FlagNightTv, flagOfTwo } from "./FlagNight";
import { fgsPlan } from "@/lib/flagNight";
import { AirportNightTv, airportOfTwo } from "./AirportNight";
import { apPlan } from "@/lib/airportNight";
import { GalleryNightTv, galleryOfTwo } from "./GalleryNight";
import { glPlan } from "@/lib/galleryNight";
import { PinNightTv, pinOfTwo } from "./PinNight";
import { DartsPubTv, closestOfTwo } from "./DartsPub";
import { AuctionHouseTv, auctionOfTwo } from "./AuctionHouse";
import { PirateShipTv, battleOfTwo } from "./PirateShip";
import { psPlan } from "@/lib/pirateShip";
import { ahPlan } from "@/lib/auctionHouse";
import { dpPlan } from "@/lib/dartsPub";
import { pnPlan } from "@/lib/pinNight";
import { MapNightTv, mapOfTwo } from "./MapNight";
import { FortuneTentTv, fortuneOfTwo } from "./FortuneTent";
import { ftPlan } from "@/lib/fortuneTent";
import { mxPlan } from "@/lib/mapNight";
import { PeekLayer } from "./Peek";
import { motionOff } from "./Marquee";
import { ReactLayer } from "./Reactions";
import { reactScreen2 } from "@/lib/react";
import { LeaderboardTv, isResult2, useLeaderboard } from "./Leaderboard";
import { LOSERS_SCREENS, LosersTv } from "./LosersPick";
import { FinalShowTv, useFinalShow } from "./FinalShow";
import { KickoffTv, useKickoff } from "./Kickoff";
import { ComebackShowTv, useComebackShow } from "./ComebackShow";
import { StandoffTv, useStandoff } from "./Standoff";
import { OpeningHold } from "./Opening";
import { LastRoundTv, useLastRound } from "./LastRound";
import { lastGame2, lastId } from "@/lib/lastRound";
import { withThemes } from "./gameCheers";
import { useLabelRoom } from "./chartRoom";
/* the buzzer games' questions, 2 teams: the team that buzzes peeks (not a lock-in) */
export const BUZZ_TV = ["seeQ", "dishQ", "airportQ"];
/* which game a screen is in, for its own celebration (components/gameCheers.tsx): a mini-game's key, or a question
   round's theme */
const GAME_OF: [RegExp, string][] = [[/^flag/, "flag"], [/^(mini|closest)/, "closest"], [/^auction/, "auction"], [/^say/, "saysame"], [/^map/, "map"], [/^pin/, "pin"],
  [/^airport/, "airport"], [/^majority/, "majority"], [/^dish/, "dish"], [/^see/, "see"], [/^fool/, "fool"], [/^roulette/, "roulette"], [/^stakes/, "stakes"], [/^battle/, "battle"], [/^comeback/, "comeback"], [/^sudden/, "sudden"]];
export const gameOf2 = (pub: Pub) => { const m = GAME_OF.find(([r]) => r.test(pub.screen)); return m ? m[1] : (pub.screen === "answer" || pub.screen === "roundScore") && pub.theme ? "t:" + pub.theme : null; };
/* the screens where the teams answer, every game (29 Nov, the owner: "across all games"); not the Auction's or the
   Battle of the Captains' runs, where one team answers on and on with no moment its answer goes in */
export const PEEK_TV = ["ask", "steal", "flagQ", "mapQ", "pinQ", "airportQ", "seeQ", "dishQ", "miniQ", "sayQ", "majorityQ", "rouletteQ", "stakesPick", "stakesQ", "foolWrite", "foolPick", "comebackQ", "sudden", "battleTie"];

const tc = (t?: 0 | 1 | null) => (t === 0 ? "var(--color-a)" : t === 1 ? "var(--color-b)" : "var(--color-gold)");

/* The TV during the game: no buttons (but Exit at the very end), no answers before the reveal. */
/* join: where a phone joins this room (Majority Rules puts the QR code up again before it starts) */
export type Join = { url: string; code: string };
/* sound: this is the TV itself (it plays the coins and the whoosh; another screen showing the TV stays quiet) */
/* TEAM MASCOTS (28 Nov): the screens they stand on, the screens they stroll on, and each one's mood */
const MASCOT_SCREENS = ["ask", "steal", "answer", "suddenMiss"];
/* the Standard Trivia answer's screen, and sudden death's question nobody got, which is drawn as it is (2 Dec, the owner) */
const ANSWER_CARD = (sc: string) => sc === "answer" || sc === "suddenMiss";
/* which teams are in this question (28 Nov, the owner): its own team only; on a steal both, the team that missed it
   sad; at the answer, the teams that had a go */
function inPlay2(pub: Pub): [boolean, boolean] {
  const turn = (pub.turn ?? 0) as 0 | 1;
  if (pub.screen === "ask") return [turn === 0, turn === 1];
  if (pub.screen === "steal") return [true, true];
  if (ANSWER_CARD(pub.screen) && pub.result) {
    const r = pub.result, had = (t: 0 | 1) => r.owner === t || r.by === t || (pub.calls || []).some((c) => c.team === t);
    return r.owner == null ? [true, true] : [had(0), had(1)];
  }
  return [true, true];
}
function moods2(pub: Pub, revealed: boolean): [Mood, Mood] {
  const m: [Mood, Mood] = ["idle", "idle"], turn = (pub.turn ?? 0) as 0 | 1;
  if (pub.screen === "ask") { m[turn] = pub.sent?.[turn] ? "sent" : "think"; return m; }
  if (pub.screen === "steal") { m[turn] = pub.sent?.[turn] ? "sent" : "think"; m[(1 - turn) as 0 | 1] = "wrong"; return m; }
  if (ANSWER_CARD(pub.screen) && pub.result) {
    if (!revealed) return ["think", "think"];
    for (const t of [0, 1] as const) {
      const calls = (pub.calls || []).filter((c) => c.team === t && !c.skipped);
      if (pub.result.by === t) m[t] = "right";
      else if (calls.length) m[t] = calls.some((c) => c.ok) ? "right" : "wrong";
      else if (silent(pub, t)) m[t] = "none";
    }
  }
  return m;
}

export function TvGame({ pub, onExit, onAgain, join, sound = false, host }: { pub: Pub; onExit?: () => void; onAgain?: () => void; join?: Join; sound?: boolean; host?: string }) {
  const T = pub.teams;
  /* the motion: when this screen came up, and the scores as the top bar shows them (points fly up to them) */
  const key = pub.screen + pub.r + (pub.turn ?? "");
  const screenAt = useScreenAt(key);
  const root = useRef<HTMLDivElement>(null);
  const shown = useFlyingPoints(root, pub, screenAt, sound);
  /* a message shows for four seconds, then goes. Not the points or who took a leg: the screen itself shows those */
  const toastShown = useToastOn(pub.toast);
  const said = / \+\d+ points?( — |$)| takes? (leg|map|flag|board|landmark|number|picture) \d+\.$| takes? the tie-breaker\.$|^(Nobody got it\.|Tie — a point each\.|Tied — a point each\.|No pins — no point\.|Both got it — a point each\.|Nobody answered — no point\.)$/.test(pub.toast?.text || "");
  const toastOn = toastShown && !said;
  /* a map's question and its reveal are one screen: the map stays put and the answer comes in over it */
  /* (the Cocktail or Dish the same: the reveal comes into the question's layout, 2 Dec, the owner) */
  const bodyKey = (pub.screen === "mapQ" || pub.screen === "mapReveal") && pub.map ? "map" + pub.map.id : (pub.screen === "dishQ" || pub.screen === "dishReveal") && pub.dish ? "dish" + pub.qid : key;
  /* the end: celebrate the winner first, then the recap comes up under it */
  const [recap, setRecap] = useState(false);
  /* the mascots: their moods change once the answer's stamps have landed, never before; one may be out walking */
  const revealed = useLater(key + (pub.qid ?? ""), BEAT_MS + 700);
  const [strolling, setStrolling] = useState<number | null>(null);
  /* who walks out (28 Nov, the owner): the team that scored at an answer, the team that won a round, the team that took
     a mini-game's leg (both, holding hands, when it's tied with a point each); nobody else */
  /* (a steal: the thief's moment is the whole show, nobody walks out after it: 29 Nov, the owner) */
  const winners: (0 | 1)[] = pub.screen === "answer" ? (pub.result?.by != null && !(pub.result.stolen && !motionOff()) ? [pub.result.by] : [])
    : pub.screen === "roundScore" ? (() => { const p = pub.roundPts ?? [0, 0]; return p[0] === p[1] ? [] : [p[0] > p[1] ? 0 : 1] as (0 | 1)[]; })()
    /* (Majority Rules: the team with more players in the majority, both if tied; Fool Me Twice: a team that scored;
       the Auction: the leg's winner. Every game's answer has its walk: 28 Nov, the owner) */
    : pub.screen === "majorityReveal" ? topOf(pub.majority?.reveal?.right) as (0 | 1)[]
    : pub.screen === "foolReveal" ? ((pub.fool?.rev?.pts || []) as number[]).flatMap((p, t) => (p > 0 ? [t as 0 | 1] : []))
    : pub.screen === "auctionLeg" ? (pub.auction?.last?.won === 0 || pub.auction?.last?.won === 1 ? [pub.auction.last.won] : [])
    /* the results too (28 Nov, the owner: "make them walk at results"): a game's winner, both when it's tied and both
       score; the night's winner at the end */
    : /Summary$/.test(pub.screen) || pub.screen === "auctionResult" ? (pub.summary?.winner === 0 || pub.summary?.winner === 1 ? [pub.summary.winner]
      : topOf((pub.summary?.award ?? pub.mini?.wins) as number[] | undefined)) as (0 | 1)[]
    /* (the night's end: no march any more, the winner's moment has had its celebration: 30 Nov, the owner) */
    : pub.screen === "final" ? []
    : /Reveal$/.test(pub.screen) ? (pub.reveal?.w === 0 || pub.reveal?.w === 1 ? [pub.reveal.w] : pub.reveal?.w === "tie" ? [0, 1] : []) : [];
  const k0 = useMascot(0), k1 = useMascot(1);
  /* the leaderboard, as the next game's intro comes up (components/Leaderboard.tsx) */
  const lb = useLeaderboard(join?.code, pub.screen, isResult2(pub.screen), /Intro$/.test(pub.screen) || pub.screen === "losersPick", pub.teams.map((t, i) => ({ name: t.name, score: t.score, color: MANY_COLORS[i] })));
  /* the kick-off show, once, as the night's plan first comes up right after Start (components/Kickoff.tsx, 1 Dec) */
  const ko = useKickoff(join?.code, !!pub.intro);
  /* the Comeback's montage, once, as its announcement first comes up (components/ComebackShow.tsx, 2 Dec) */
  const cbs = useComebackShow(join?.code, pub.screen === "comebackIntro" && !!pub.comeback?.teams.length && !pub.intro);
  /* sudden death: the standoff, once, before the card (components/Standoff.tsx, 2 Dec) */
  const sd = useStandoff(join?.code ? join.code + ":sd" + (pub.sudden?.n ?? 1) : null, pub.screen === "sudden" && !!pub.sudden && !pub.sudden.ready && !pub.intro);
  /* the last round, once, as the night's last game opens: after the leaderboard, before its opening (components/LastRound.tsx, 2 Dec) */
  const lr = useLastRound(lastId(join?.code, pub.screen + pub.r, pub.teams.map((t) => t.score)), lastGame2(pub), !!pub.intro || ko, !!lb);
  /* the winner's moment first (components/FinalShow.tsx, 30 Nov, the owner), then the final screen as it was */
  const fs = useFinalShow(join?.code ? `${join.code}:${pub.step}` : null, pub.screen === "final" && (pub.winner === 0 || pub.winner === 1), () => { setAfterFs(true); setRecap(true); });
  /* (after the moment: straight into the chart, no winner's sign again: the owner, 30 Nov) */
  const [afterFs, setAfterFs] = useState(false); useEffect(() => { if (pub.screen !== "final") setAfterFs(false); }, [pub.screen]);
  /* (after the winner's moment, straight to the night's chart, nothing in between: the owner, 30 Nov; without the
     moment, 7 seconds as before) */
  useEffect(() => { if (pub.screen !== "final" || fs) { if (fs || pub.screen !== "final") setRecap(false); return; } const t = setTimeout(() => setRecap(true), 7000); return () => clearTimeout(t); }, [pub.screen, fs]);
  return (
    /* nothing on the TV can be selected or copied */
    <TwoTeamTv.Provider value={true}>
    <OpeningHold.Provider value={!!pub.intro || ko || sd || lr.hold}>
    <div ref={root} className="relative flex flex-col h-full noselect" onCopy={(e) => e.preventDefault()} onContextMenu={(e) => e.preventDefault()}>
      {/* the tracker, always: Classic's HUD */}
      <Hud pub={pub} size="tv" shown={shown} code={join?.code} />
      {/* the teams' mascots (28 Nov, the owner's pick): in the bottom corners while a question is up and at its answer;
          the team that scores walks out and celebrates; nobody scores, nobody walks */}
      {MASCOT_SCREENS.includes(pub.screen) && <MascotCorners colors={[MANY_COLORS[0], MANY_COLORS[1]]} moods={moods2(pub, revealed)} away={strolling} show={inPlay2(pub)} low={(pub.screen === "ask" || pub.screen === "steal") && !!pub.theme} />}
      <MascotParade game={withThemes(gameOf2(pub), pub)} walkers={winners.map((t) => ({ t, kind: t ? k1 : k0, color: MANY_COLORS[t] }))} side={winners.length === 1 && winners[0] === 1 ? "r" : "l"} on={winners.length > 0 && !pub.intro && !fs}
        big={/Summary$/.test(pub.screen) || pub.screen === "auctionResult" || pub.screen === "final"} onAway={(ts) => setStrolling(ts?.[0] ?? null)} key={"walk" + key}
        first={pub.screen === "roundScore" ? Math.round(qzsPlan(2).end * 1000) + 400 : pub.screen === "rouletteSummary" ? 4600 : undefined} /* (the studio and High Noon: once they end or their places are up, as with 3 to 8 teams, 3 Dec) */ />
      {/* the two mascots that ride the points up, drawn once out of sight (components/Motion.tsx ride) */}
      <span className="rider-tpl" aria-hidden>{([0, 1] as const).map((t) => <span key={t} data-rider={t}><Mascot kind={t ? k1 : k0} color={MANY_COLORS[t]} mood="right" size={40} /></span>)}</span>
      {/* (the owner's pick, 29 Nov: the team answering peeks over the poster, the flag, the map, the photo, the picture, the
          board; it ducks down when its answer is in) */}
      <PeekLayer id={"pk" + key + (pub.qid ?? "")} on={!pub.paused && !pub.intro && PEEK_TV.includes(pub.screen)}
        who={(pub.screen === "ask" || pub.screen === "steal" ? [pub.turn ?? 0] : [0, 1]).map((t) => BUZZ_TV.includes(pub.screen) || !!pub.sudden?.buzz
          ? { t, kind: t ? k1 : k0, color: MANY_COLORS[t], in: false, buzz: pub.buzz === t }
          : { t, kind: t ? k1 : k0, color: MANY_COLORS[t], in: !!pub.sent?.[t as 0 | 1] || (pub.screen === "ask" || pub.screen === "steal" ? !!pub.pending : false) })} />
      {/* (idea 7, the owner's picks: nobody scores, a tumbleweed; both get it, the confetti; a steal, the thief: 29 Nov) */}
      {/* the room's reactions, rising (29 Nov, the owner: components/Reactions.tsx) */}
      <ReactLayer reacts={pub.reacts} k={pub.screen + ":" + pub.step} on={reactScreen2(pub.screen)} />
      <LeaderboardTv rows={lb} />
      <MomentLayer id={"mo" + key + (pub.qid ?? "")} m={ANSWER_CARD(pub.screen) && pub.result ? (pub.result.by == null ? { k: "none" }
          : pub.result.stolen ? { k: "steal", thief: { kind: pub.result.by ? k1 : k0, color: MANY_COLORS[pub.result.by] }, victim: { kind: pub.result.by ? k0 : k1, color: MANY_COLORS[1 - pub.result.by] } } : null)
        : /Reveal$/.test(pub.screen) && pub.screen !== "majorityReveal" && pub.screen !== "foolReveal" ? (pub.reveal?.w === "none" ? { k: "none" } : pub.reveal?.w === "tie" ? { k: "all" } : null) : null} />
      {/* the night's intro, before the first round: the plan, until Let's go */}
      {ko && <KickoffTv teams={pub.teams.map((t, i) => ({ name: t.name, color: MANY_COLORS[i] }))} />}
      {cbs && pub.comeback && <ComebackShowTv teams={pub.teams.map((t, i) => ({ name: t.name, color: MANY_COLORS[i] }))} inIt={pub.comeback.teams} />}
      {sd && <StandoffTv teams={pub.teams.map((t, i) => ({ name: t.name, color: MANY_COLORS[i], score: t.score }))} tied={[0, 1]} />}
      {lr.show && <LastRoundTv teams={pub.teams.map((t, i) => ({ name: t.name, score: t.score, color: MANY_COLORS[i] }))} />}
      {pub.intro && <NightIntroTv intro={pub.intro} who={pub.intro.go != null ? `${pub.captains?.[pub.intro.go as 0 | 1] || "The captain"} starts the game` : `${host || "The host"} starts the game`} />}

      <FitBody className={"flex-1 flex flex-col items-center justify-center text-center enter " + (pub.screen === "ask" || pub.screen === "steal" ? "gap-4 spot rounded-[32px] relative isolate overflow-hidden " + (pub.turn === 1 ? "b" : "a") : pub.screen === "final" && recap ? "gap-3 recap-on" : "gap-6")} key={bodyKey + (sd ? ":sd" : "")}>
        {/* a steal: the light swings over from the team that missed to the one stealing */}
        {pub.screen === "steal" && <div className={"steal-beam " + (pub.turn === 1 ? "b" : "a")} aria-hidden />}
        {pub.screen === "roundIntro" && <div className="w-full max-w-[1080px]"><RoundIntro pub={pub} size="tv" /></div>}

        {(pub.screen === "ask" || pub.screen === "steal") && (() => {
          /* tonight's bill (28 Nov, the owner: idea 2, option C): the question beside its theme's poster, the level as
             its rating. With lifelines, the clock and the lifelines under the question and "… have answered" under
             them; with none (off for the night, or a steal), "… have answered" beside the clock */
          const ll = pub.screen === "ask" && !pub.noLl, len = (pub.question || "").length, t = (pub.turn ?? 0) as 0 | 1;
          const said = <div className="h-7 text-22 font-bold" style={{ color: tc(t) }}>{pub.sent?.[t] ? `${T[t].name} have answered…` : ""}</div>;
          return (<>
            <Bill theme={pub.theme || ""} level={pub.level} u={10}>
              <AskHead pub={pub} size="tv" bill />
              {pub.screen === "ask" && pub.dbl?.[t] && <span className="badge gold">Double points</span>}
              {/* the column is narrower beside the poster: a size down sooner keeps a long question to three lines */}
              <div className="font-bold" style={{ fontSize: len > 150 ? 30 : len > 96 ? 34 : len > 56 ? 40 : 46, lineHeight: 1.15 }}>{pub.question}</div>
              <div className="flex items-center gap-8">
                <Clock deadline={pub.deadline} left={pub.left} timeUp={pub.timeUp} size={130} />
                {ll ? <div className="w-[560px] shrink min-w-0"><LifelineStrip pub={pub} t={t} size="tv" /></div> : said}
              </div>
              {ll && said}
            </Bill>
          </>); })()}

        {/* the answer, the calls and who scores land on the drumroll's hit (BEAT_MS); then the points fly up */}
        {ANSWER_CARD(pub.screen) && pub.result && (<div className={"flex flex-col items-center gap-6 " + (pub.result.stolen ? "shake-beat" : "")}>
          <div className="text-28 text-[var(--color-ink-2)] max-w-[1000px]">{pub.question}</div>
          <div className="eyebrow text-18">The answer</div>
          <div className="ans-board display beat slam" data-len={(pub.result.answer || "").length > 40 ? "xl" : (pub.result.answer || "").length > 22 ? "l" : undefined} style={{ fontSize: 96, color: "var(--color-gold)" }}>{pub.result.answer}</div>
          {/* the fun fact goes with the answer */}
          {pub.result.notes && <div className="text-22 text-[var(--color-ink-2)] max-w-[900px] -mt-2 beat" style={d(0.25)}>{pub.result.notes}</div>}
          {/* what each team said, and the app's call on it (contestable until Next) */}
          {(pub.calls || []).map((c, i) => <div key={c.id} className="text-24 flex items-center gap-3 justify-center beat" style={d(0.1 + i * 0.12)}><b style={{ color: tc(c.team) }}>{T[c.team].name}{c.note === "steal" ? " (steal)" : c.note ? ` (${c.note})` : ""}:</b> {c.text || (c.aloud ? <WrongAloud /> : "no answer")} {c.skipped ? <span className="text-[var(--color-ink-2)]">— skipped, nobody judged it</span> : <Verdict v={c.ok} size={20} stamp />}{c.changed && <span className="text-18 text-[var(--color-gold)]">{pub.mode === "host" ? "host’s call" : "changed"}</span>}</div>)}
          {[0, 1].map((t) => !(pub.calls || []).some((c) => c.team === t) && silent(pub, t as 0 | 1) ? <div key={t} className="text-24 text-[var(--color-ink-2)] beat" style={d(0.1)}><b style={{ color: tc(t as 0 | 1) }}>{T[t].name}:</b> {silent(pub, t as 0 | 1)}</div> : null)}
          <div className="display text-44 beat flex items-center gap-4" style={{ ...d(0.35), color: pub.result.by == null ? "var(--color-ink-2)" : tc(pub.result.by) }}>
            {pub.result.by == null ? (pub.screen === "suddenMiss" ? SD_MISS : (pub.calls || []).some((c) => c.skipped) ? "Skipped · nobody scores" : "Nobody scores") : <span data-fly-src={pub.result.by}>{`${T[pub.result.by].name} +${pub.result.pts}`}</span>}
            {/* a steal: a STOLEN stamp in the stealing team's colour (a dash there read as a minus) */}
            {pub.result.by != null && pub.result.stolen && <span className="tv-stamp stamp-beat" style={{ ...d(0.45), color: tc(pub.result.by) }}>Stolen</span>}
            {/* Double Points: the ×2 stamp */}
            {pub.result.by != null && pub.result.pts >= 2 && (pub.dbl?.[0] || pub.dbl?.[1]) && <span className="x2 stamp-beat" style={d(0.5)}>×2</span>}
          </div>
        </div>)}

        {/* the end of a round: the game-show studio, under the header, its points flying into the header's totals
            (components/QuizShow.tsx, 3 Dec, the owner's pick) */}
        {pub.screen === "roundScore" && quizOfTwo(pub) && <QuizShowTv d={quizOfTwo(pub)!} sound={sound} />}

        {pub.screen === "sudden" && pub.sudden && (!pub.sudden.ready ? (<>
          <div className="display slam" style={{ fontSize: 120, color: "var(--color-gold)" }}>Sudden death</div>
          <SuddenRules pub={pub} />
        </>) : (<>
          <div className="eyebrow text-20">Sudden death · question {pub.sudden.n}</div>
          <div className="font-bold text-52 max-w-[1000px] leading-tight">{pub.question}</div>
          {(pub.deadline || (pub.left ?? 0) > 0) && <Clock deadline={pub.deadline} left={pub.left} timeUp={pub.timeUp} size={110} />}
          {/* (with a host, the buzzer: who buzzed and their time to type it, as the Cocktail or Dish: 2 Dec, the owner) */}
          {pub.sudden.buzz ? <><Buzzed pub={pub} />{pub.sudden.typeBy && pub.buzz != null && <div className="flex items-center gap-4 text-24"><Clock deadline={pub.sudden.typeBy} size={80} /><span>to type it</span></div>}</> : <SdRace pub={pub} />}
          {pub.sudden.shown && <div className="ans-board display text-80" style={{ color: "var(--color-gold)" }}>{pub.sudden.answer}</div>}
          <SdCalls pub={pub} />
        </>))}

        {/* (after the montage, the announcement comes up afresh, as it is) */}
        <TvComeback pub={pub} key={cbs ? "cbs" : "cb"} />
        {/* the losers pick (30 Nov, the owner): who's picking, then what they picked (components/LosersPick.tsx) */}
        {pub.losers && LOSERS_SCREENS.includes(pub.screen) && <LosersTv L={pub.losers} teams={pub.teams} deadline={pub.deadline} left={pub.left} timeUp={pub.timeUp} />}
        <TvMini pub={pub} join={join} sound={sound} />

        {pub.screen === "final" && fs && <FinalShowTv teams={T.map((t, i) => ({ name: t.name, score: t.score, color: MANY_COLORS[i] }))} order={pub.winner === 1 ? [{ team: 1, place: 1 }, { team: 0, place: 2 }] : [{ team: 0, place: 1 }, { team: 1, place: 2 }]} />}
        {pub.screen === "final" && (!fs || recap) && (<>
          {/* the winner: "The winner", a beat, then the name slams down with a flash and a shockwave, and the confetti bursts */}
          {!afterFs && <WinSign color={tc(pub.winner)} eyebrow={pub.winner == null ? "The night ends" : "The winner"} tag={pub.winner == null ? "The night ends" : "Tonight\u2019s winner"} recap={!!recap}
            label={pub.winner == null ? "" : T[pub.winner].name}>{pub.winner == null ? "Tied" : <bdi>{T[pub.winner].name}</bdi>}</WinSign>}
          {/* once the recap is up, the big score board goes (the scores stay in the top bar) */}
          {!recap && <ScoreBoard pub={pub} w={[T[0].score, T[1].score]} win={pub.winner} size="tv" />}
          {(!recap || pub.contest) && <SdCalls pub={pub} />}
          {/* the night, drawn across the screen, each round and mini-game named under it; then the award cards, up to
              eight in two rows (the owner, 30 Oct: as the 3-8 team end, no nutshell: its facts are awards now) */}
          {recap && pub.recap && ((pub.recap.segs?.length ?? 0) > 1 || (pub.recap.chart?.length ?? 0) > 2) && (
            <div className="flex justify-center w-full enter" style={{ position: "relative", zIndex: 60 }}><NightChart pub={pub} short={(pub.recap.awards?.length ?? 0) > 4} /></div>)}
          {/* (every card the same size, both rows; a short last row centred: the owner, 11 Nov) */}
          {recap && (pub.recap?.awards?.length ?? 0) > 0 && <AwardShelf awards={pub.recap!.awards!} color={(t) => tc(t as 0 | 1)} />}
          {(pub.flags?.length ?? 0) > 0 && <div className="text-20 text-[var(--color-ink-2)] max-w-[1000px]">Left the game screen during a question: {awayTotals(pub)}</div>}
        </>)}
        {pub.contest && <ContestBanner pub={pub} />}
        {/* (a captain asking to skip the game: only on the phones, never on the TV: 1 Dec, the owner) */}
        {pub.agree?.kind === "score" && <AgreeBanner pub={pub} />}
      </FitBody>

      {pub.lifeline && (
        <div className="tv-cover absolute inset-0 grid place-items-center" style={{ zIndex: 20 }}>
          <div className="text-center">
            <div className="eyebrow text-20">Lifeline · {T[pub.lifeline.team].name}</div>
            <div className="display mt-3" style={{ fontSize: 110, color: "var(--color-gold)" }}>{pub.lifeline.key === "friend" ? "Calling a friend" : "Double Dip"}</div>
            {pub.lifeline.key === "friend" && <div className="mt-6 grid place-items-center"><Clock deadline={pub.lifeline.deadline} left={pub.lifeline.left} size={150} timeUp={!pub.lifeline.deadline && !pub.lifeline.left} /></div>}
            {pub.lifeline.wait && <div className="text-28 text-[var(--color-ink-2)] mt-4">Dialling… the clock starts when the call does.</div>}
            {pub.lifeline.key === "dip" && <div className="text-28 text-[var(--color-ink-2)] mt-4">Two answers this time. Either one right counts.</div>}
          </div>
        </div>
      )}
      {pub.paused && !pub.lifeline && (
        <div className="tv-cover absolute inset-0 grid place-items-center" style={{ zIndex: 20 }}>
          <div className="text-center">
            {pub.agree?.kind === "swap" ? <SwapAsk pub={pub} /> : <PausedTv who={pub.pausedBy ? <><bdi>{pub.pausedBy}</bdi> paused it. </> : null} />}
          </div>
        </div>)}
      <AwayFlags pub={pub} />
      {/* between questions: a soft glow in the leader's colour (29 Oct); it fades out when a question comes up */}
      <div className="tv-glow" style={{ ["--c" as string]: pub.glow != null ? tc(pub.glow) : "transparent", opacity: pub.glow != null ? 1 : 0 }} aria-hidden />
      {/* the strip along the bottom, kept clear of the screen's content: news (a call changed, the host is away,
          a refused tap) and who taps Next, small, on the right */}
      <div className={"tv-foot" + (pub.screen === "final" && (onAgain || onExit) ? " end" : "")} role="status" aria-live="polite">
        {/* the end: the two buttons live here, in the strip nothing else can push off the stage; lower and shorter
            than the others, with a gap above them, so they never sit on the award cards (the owner, 11 Nov) */}
        {pub.screen === "final" && (onAgain || onExit) && <div className="flex gap-3 mr-auto" style={{ pointerEvents: "auto" }}>
          {/* (short, small and gold: the owner, 11 Nov) */}
          {onAgain && <button className="btn btn-sm btn-gold" onClick={onAgain}>Play again</button>}
          {onExit && <button className="btn btn-sm btn-gold-line" onClick={onExit}>Exit</button>}
        </div>}
        {toastOn && <span key={pub.toast!.id} className="tv-note enter">{pub.toast!.text}</span>}
        {pub.nextBy && !pub.contest && <NextHint pub={pub} />}
      </div>
    </div>
    </OpeningHold.Provider>
    </TwoTeamTv.Provider>
  );
}

const pointsEach = (n: number) => `${n} point${n === 1 ? "" : "s"} each`;

/* who buzzed, and who is out (Guess the Cocktail or Dish) */
/* (a name too wide for the line, 14 wide letters: the line gets smaller until it fits, never off the TV: 27 Nov, the
   big test's worst case) */
function Buzzed({ pub, what = "one" }: { pub: Pub; what?: string }) {
  const T = pub.teams;
  /* (say it out loud, in every buzzer game: 29 Nov, the owner) */
  if (pub.buzz != null) return (<div className="flex flex-col items-center gap-2 w-full">
    <FitLine className="display text-60 enter" min={0.45} style={{ color: tc(pub.buzz) }}><bdi>{T[pub.buzz].name}</bdi> buzzed!</FitLine>
    <div className="text-24 font-bold leading-snug text-balance">Say it out loud! Captain, type it!</div></div>);
  const out = [0, 1].filter((t) => pub.out?.[t]);
  return <div className="min-h-10 text-24 text-[var(--color-ink-2)] text-balance">{out.length ? out.map((t) => `${T[t].name} are out of this ${what}`).join(" · ") : "Know it? Buzz!"}</div>;
}
/* sudden death and the Battle's tie-breaker (7 Nov, no buzzer): where each captain's answer is */
function SdRace({ pub }: { pub: Pub }) {
  const T = pub.teams, host = pub.mode !== "nohost";
  return (
    <div className="flex gap-10 justify-center text-28">
      {([0, 1] as const).map((t) => (
        <div key={t} className="flex items-baseline gap-3" style={{ opacity: pub.out?.[t] ? 0.5 : 1 }}>
          <b style={{ color: tc(t) }}>{T[t].name}</b>
          <span className="text-[var(--color-ink-2)]">{pub.out?.[t] ? "wrong, out of this one" : pub.buzz === t ? "answer in: the host is checking it" : pub.sent?.[t] ? (host ? "answer in, next for the host" : "answer in") : "typing…"}</span>
        </div>))}
    </div>);
}

/* who has answered, and each team's call at the reveal: one copy for every setup (components/TeamCalls.tsx); column:
   one under the other, beside a board, a map or a picture */
const both = (pub: Pub): CallTeam[] => ([0, 1] as const).map((t) => ({ i: t, name: pub.teams[t].name, color: tc(t) }));
function Sent({ pub, column }: { pub: Pub; column?: boolean }) {
  return <SentLine teams={both(pub)} sent={(t) => !!pub.sent?.[t]} column={column} mascots />;
}


/* the Auction's run: a notch per answer counted, up to the bid. A big bid (over 12) is one bar instead, marked
   every 5, so 25 never means 25 dots. Full, it glows green. */
/* the count, big, and the bar: the counting phone's number, live (lib/liveCount), until the game's catches up */
function AuctionCount({ A, color }: { A: NonNullable<Pub["auction"]>; color: string }) {
  const n = useLiveCount(`${A.leg}:${A.cat}`, A.count);
  return (<>
    <div className="display auc-count relative" style={{ fontSize: 170, lineHeight: 1 }}><span key={n} className="bump inline-block">{n}</span><span className="text-[var(--color-ink-3)]" style={{ fontSize: 80 }}> / {A.bid}</span>
      {/* (28 Nov, motion only: each one named sends a "+1" up off the number, in the team's colour) */}
      {n > 0 && <span key={"p" + n} className="plus-one" style={{ color }} aria-hidden>+1</span>}</div>
    {/* a notch for each one named, up to the bid (a long bid fills a bar); full, it glows */}
    <BidBar n={n} of={A.bid} color={color} />
  </>);
}
function BidBar({ n, of, color }: { n: number; of: number; color: string }) {
  if (!of) return null;
  const full = n >= of;
  if (of > 12) return (
    <div className={"bid-bar relative w-[760px] h-[22px] " + (full ? "full" : "")} aria-hidden>
      <span style={{ width: Math.min(100, (100 * n) / of) + "%", background: full ? undefined : color }} />
      {Array.from({ length: Math.floor((of - 1) / 5) }, (_, i) => <i key={i} style={{ left: (100 * (i + 1) * 5) / of + "%" }} />)}
    </div>);
  return (
    <div className={"bid-notches flex gap-2 " + (full ? "full" : "")} aria-hidden>
      {Array.from({ length: of }, (_, i) => <span key={i} className={i < n ? "on" : ""} style={i < n && !full ? { background: color } : undefined} />)}
    </div>);
}

/* The Comeback on the TV (17 Nov, the owner): the announcement; each question with its 15 seconds; the answer and the
   call; the result (made it: the points fly up to the score, as after every game) */
function TvComeback({ pub }: { pub: Pub }) {
  const c = pub.comeback, sc = pub.screen;
  if (!c || !/^comeback/.test(sc)) return null;
  const teams = comebackTeams(pub), t = c.teams[0] as 0 | 1;
  if (sc === "comebackIntro") return (<>
    <h1 className="display slam leading-none" style={{ fontSize: 80, color: "var(--color-gold)" }}>{COMEBACK_TITLE}</h1>
    <ComebackIntro teams={teams} c={c} tv />
  </>);
  /* (the question and the reveal: one screen for every setup, the 3-8 team one, components/Comeback.tsx: 25 Nov, the
     owner); the teams playing, as with 3 to 8 */
  const playing = c.teams.map((i) => ({ i, name: teams[i].name, color: teams[i].color }));
  if (sc === "comebackQ") return <ComebackQTv teams={teams} c={c} question={pub.question}
    clock={<Clock deadline={pub.deadline} left={pub.left} timeUp={pub.timeUp} size={130} />} sent={<SentLine teams={playing.filter((p) => !c.out[p.i])} sent={(i) => !!pub.sent?.[i]} />} />;
  if (sc === "comebackReveal" && pub.reveal) { const R = pub.reveal; return <ComebackRevealTv question={pub.question} answer={R.answer || ""} notes={R.notes} k={playing.length}
    rows={<TeamCalls teams={playing} callsAt={answerLast(playing.length).calls} delay={(n) => d(n * 0.08)} ok={(i) => R.ok?.[i]} typed={(i) => R.typed?.[i]?.[0]} mascots />}
    head={cbRevealHead(c.teams.filter((i) => R.ok?.[i]), c.i >= c.of, teams)} />; }
  if (sc === "comebackSummary") { const H = cbResultHead(c, teams); return (<>
    <MiniTitle title={COMEBACK_TITLE} />
    <div className="w-full" data-fly-src={c.made?.[t] ? t : undefined}><ComebackResult teams={teams} c={c} tv /></div>
    {/* (who is back in it, as with 3 to 8 teams: 25 Nov, the owner) */}
    <div className="rv display text-52" style={{ color: H.color, animationDelay: cbResultDone(c) + "s" }}>{H.text}</div>
  </>); }
  return null;
}

/* the mini-games on the TV */
function TvMini({ pub, join, sound = false }: { pub: Pub; join?: Join; sound?: boolean }) {
  const T = pub.teams, m = pub.mini, sc = pub.screen, k0 = useMascot(0), k1 = useMascot(1);
  if (!m) return null;
  /* Majority Rules: before it starts, everyone on their phone: the QR code again, and each team's list */
  if (sc === "majorityIntro") { const L = pub.majority?.list || [], A = pub.majority?.ask; return (
    <div className="flex gap-10 items-start w-full mr-intro">
      <div className="flex-1 min-w-0"><MiniIntro pub={pub} size="tv" /></div>
      <div className="w-[560px] shrink-0 flex flex-col gap-4 text-left">
        {/* (how to join: one copy for every setup, components/MajorityGame.tsx: 25 Nov) */}
        {join && <MajorityJoin join={join} />}
        {/* (who plays: one copy for every setup, components/MajorityGame.tsx: 25 Nov) */}
        <WhoPlaysTv teams={[0, 1].map((t) => ({ name: T[t].name, color: tc(t as 0 | 1) }))} list={L} />
        {A && <div className="card text-20" style={{ borderColor: "var(--color-gold)" }} role="status"><b style={{ color: tc(A.team) }}>{T[A.team].name}</b> ask to take <b>{A.name}</b> off their list. The other captain decides.</div>}
      </div>
    </div>); }
  /* (one copy for every setup, components/MajorityGame.tsx: 25 Nov) */
  if ((sc === "majorityQ" || sc === "majorityReveal") && pub.majority) { const M = pub.majority, R = M.reveal, mt = [0, 1].map((t) => ({ name: T[t].name, color: tc(t as 0 | 1) }));
    return R ? <MajorityRevealTv question={pub.question} options={M.options || []} answer={R.answer} notes={R.notes} teams={mt} byTeam={R.counts} right={R.right} of={[M.n?.[0] ?? 0, M.n?.[1] ?? 0]} fire={pub.mrFire} />
      : <MajorityTv question={pub.question} options={M.options || []} teams={mt} answered={[0, 1].map((t) => [M.answered?.[t] ?? 0, M.n?.[t] ?? 0] as [number, number])} clock={<Clock deadline={pub.deadline} left={pub.left} timeUp={pub.timeUp} size={120} />} />; }
  if (/Intro$/.test(sc)) return (<>
    {/* the Battle: the two captains fly in from their sides, VS slams down between them */}
    <div className="w-full max-w-[1080px]"><MiniIntro pub={pub} size="tv" head={sc === "battleIntro" && pub.captains ? (
      <div className="flex items-center justify-center gap-8 w-full -mb-2" aria-label={`${pub.captains[0]} versus ${pub.captains[1]}`}>
        <div className="display vs-in a text-48 text-right flex-1 truncate" style={{ color: tc(0) }}><bdi>{pub.captains[0] || T[0].name}</bdi></div>
        <div className="display vs-x text-60" style={{ color: "var(--color-gold)" }}>VS</div>
        <div className="display vs-in b text-48 text-left flex-1 truncate" style={{ color: tc(1) }}><bdi>{pub.captains[1] || T[1].name}</bdi></div>
      </div>) : undefined} /></div>
  </>);
  /* Russian Roulette: the barrel spins, each team's chamber lights up with its question; at the reveal they click, the bullet last */
  if ((sc === "rouletteQ" || sc === "rouletteReveal") && pub.roulette) return (
    <RouletteTv rr={pub.roulette} teams={([0, 1] as const).map((t) => ({ name: T[t].name, color: `var(--color-${t ? "b" : "a"})`, letter: "AB"[t] }))} showQs
      sent={pub.sent} typed={pub.reveal?.typed?.map((x) => x?.[0] ?? null)} ok={pub.reveal?.ok} reveal={sc === "rouletteReveal"} sound={sound}
      clock={<Clock deadline={pub.deadline} left={pub.left} timeUp={pub.timeUp} size={110} />} />);
  /* Secret Stakes: the themes and who has bet; "Bets are in" while each team answers on its own phones; the reveal */
  /* (its result: the casino table, under the header, its points flying into the header's totals: components/StakesTable.tsx, 3 Dec) */
  if (sc === "stakesSummary" && stakesOfTwo(pub)) return <StakesTableTv d={stakesOfTwo(pub)!} sound={sound} />;
  /* (Majority Rules' result: election night, under the header, its points flying into the header's totals: components/ElectionNight.tsx, 3 Dec) */
  if (sc === "majoritySummary" && electionOfTwo(pub)) { const d = electionOfTwo(pub)!; return <ElectionTv key={d.pending ? "p" : "d"} d={d} sound={sound} />; }
  if (/^stakes(Pick|Q|Reveal)$/.test(sc) && pub.stakes) return (
    <StakesTv sk={pub.stakes} screen={sc} teams={([0, 1] as const).map((t) => ({ name: T[t].name, color: `var(--color-${t ? "b" : "a"})`, letter: "AB"[t] }))} sent={pub.sent}
      clock={<Clock deadline={pub.deadline} left={pub.left} timeUp={pub.timeUp} size={sc === "stakesQ" ? 150 : 110} />} />);
  /* Fool Me Twice: the fact while the lies are written; the answers while they pick; then the reveal, the truth first, then a lie at a time */
  if (/^fool(Write|Pick|Reveal)$/.test(sc) && pub.fool) {
    /* (one copy in every setup: components/Fool.tsx, 27 Nov, the merge) */
    return <FoolTv fool={pub.fool} step={sc === "foolWrite" ? "write" : sc === "foolPick" ? "pick" : "reveal"} teams={([0, 1] as const).map((t) => ({ name: T[t].name, color: `var(--color-${t ? "b" : "a"})` }))}
      clock={(size) => <Clock deadline={pub.deadline} left={pub.left} timeUp={pub.timeUp} size={size} />} />;
  }
  /* Closest To Wins, Drop the Pin, Guess the Airport: one copy for every setup (components/Closest.tsx, Pin.tsx,
     Airport.tsx); here, this setup's clock, who has answered, each team's call and who takes it */
  if (sc === "miniQ") return <ClosestTv question={pub.question} clock={<Clock deadline={pub.deadline} left={pub.left} timeUp={pub.timeUp} size={150} />} sent={<Sent pub={pub} />} />;
  if (sc === "closestReveal" && pub.reveal) {
    const ans = Number(pub.reveal.answer), w = pub.reveal.w, g = pub.reveal.guesses || [];
    const hw = takeText(w === "tie" ? [0, 1] : w === 0 || w === 1 ? [w] : [], ([0, 1] as const).map((t) => ({ name: T[t].name, color: tc(t) })));
    return <ClosestRevealTv question={pub.question} answer={ans} notes={pub.reveal.notes} head={hw}
      ruler={([0, 1] as const).map((t) => ({ name: T[t].name, color: tc(t), guess: g[t] == null ? null : Number(g[t]), win: w === t || w === "tie" }))} />;
  }
  /* What Do You See?: the picture clears as the clock runs (every screen from the TV's clock) and stops at a buzz; then
     the whole picture, what it is, both answers and who got it how fast */
  if ((sc === "seeQ" || sc === "seeReveal") && pub.see) return (
    <SeeTv see={pub.see} screen={sc} teams={([0, 1] as const).map((t) => ({ name: T[t].name, color: `var(--color-${t ? "b" : "a"})`, letter: "AB"[t] }))}
      deadline={pub.deadline} left={pub.left}
      clock={<Clock deadline={pub.deadline} left={pub.left} timeUp={pub.timeUp} size={130} />} rows={<TeamRows pub={pub} empty="No answer" small callsAt={answerLast(2).calls} />} />);
  /* Guess the Flag: one copy for every setup (components/Flag.tsx); here, this setup's clock, who has answered, each
     team's call and who takes it */
  if ((sc === "flagQ" || sc === "flagReveal") && pub.flag) return (
    <FlagTv flag={pub.flag} reveal={sc === "flagReveal"} clock={<Clock deadline={pub.deadline} left={pub.left} timeUp={pub.timeUp} size={120} />} sent={<Sent pub={pub} />}
      answer={pub.reveal?.answer} notes={pub.reveal?.notes} rows={<TeamRows pub={pub} empty="No answer" callsAt={answerLast(2).calls} />}
      /* (who takes it, as with 3 to 8 teams: 23 Nov, the owner) */
      head={takeText([0, 1].filter((t) => pub.reveal?.ok?.[t]), ([0, 1] as const).map((t) => ({ name: T[t].name, color: `var(--color-${t ? "b" : "a"})` })))} />);
  /* Drop the Pin: the photo while they place their pins; then the map, flying in to the spot */
  if (sc === "pinQ" && pub.pin) return <PinTv pin={pub.pin} clock={<Clock deadline={pub.deadline} left={pub.left} timeUp={pub.timeUp} size={130} />} sent={<SentLine teams={both(pub)} sent={(t) => !!pub.sent?.[t]} column on="pin in" off="placing…" mascots />} />;
  if (sc === "pinReveal" && pub.pin?.reveal) {
    const R = pub.pin.reveal, w = pub.reveal?.w, won = w === "tie" ? [0, 1] : w === 0 || w === 1 ? [w] : [];
    const order = [0, 1].sort((a, b) => (R.km[a] == null ? 1 : 0) - (R.km[b] == null ? 1 : 0) || Math.round(R.km[a] ?? 0) - Math.round(R.km[b] ?? 0) || a - b);
    const teams = ([0, 1] as const).map((t) => ({ name: T[t].name, color: tc(t) }));
    return <PinRevealTv marks={pinMarks(pub)} name={R.name} place={R.place} head={takeText(won, teams)}
      rows={<Rows teams={teams} winners={won} order={order} size="tv" pts={[0, 1].map((t) => (won.includes(t) ? 1 : 0))}
        right={(t) => (R.pins[t] ? showKm(R.km[t] ?? 0) : <span className="text-[var(--color-ink-3)]">No pin</span>)} />} />;
  }
  /* Guess the Airport: the board, then its name. The reveal as with 3 to 8 teams, its name on the flaps: the board's
     first rows, the name, its code and city, the note, each team's answer and the call, who takes it (23 Nov, the owner) */
  /* (a buzzer, as What Do You See?: 29 Nov, the owner) */
  if (sc === "airportQ" && pub.airport) return <AirportTv air={pub.airport} clock={pub.airport.typeBy && pub.buzz != null ? <Clock deadline={pub.airport.typeBy} size={130} /> : <Clock deadline={pub.deadline} left={pub.left} timeUp={pub.timeUp} size={130} />}
    sent={<Buzzed pub={pub} what="board" />} />;
  if (sc === "airportReveal" && pub.airport) return <AirportRevealTv air={pub.airport} answer={pub.reveal?.answer || ""} notes={pub.reveal?.notes} rows={<TeamRows pub={pub} empty="No answer" callsAt={answerLast(2).calls + 0.6} />}
    head={takeText([0, 1].filter((t) => pub.reveal?.ok?.[t]), ([0, 1] as const).map((t) => ({ name: T[t].name, color: tc(t) })))} />;
  /* Guess the Cocktail or Dish: one copy for every setup (components/DishGame.tsx); under the clock, the buzzer: who
     buzzed or is out, and the buzzer's clock to type it. The reveal in the 3-to-8 design (24 Nov, the owner) */
  if (sc === "dishQ" && pub.dish) return <DishTv dish={pub.dish} clock={<Clock deadline={pub.deadline} left={pub.left} timeUp={pub.timeUp} size={120} />}
    under={<><Buzzed pub={pub} />{pub.dish.typeBy && pub.buzz != null && <div className="flex items-center gap-4 text-24"><Clock deadline={pub.dish.typeBy} size={80} /><span>to type it</span></div>}</>} />;
  if (sc === "dishReveal" && pub.dish && pub.reveal) { const R = pub.reveal, C = pub.calls || [], c = (t: number) => C.find((x) => x.team === t);
    return <DishTv dish={pub.dish} rev={{ answer: R.answer || "",
      rows: <TeamCalls teams={both(pub)} empty="No answer" callsAt={answerLast(2).calls} delay={(t) => d(t * 0.12)} ok={(t) => !!c(t)?.ok} typed={(t) => c(t)?.text || null} pts={(t) => (R.w === t ? 1 : 0)} mascots aloud={(t) => !!c(t)?.aloud} />,
      head: takeText(R.w === 0 || R.w === 1 ? [R.w] : [], ([0, 1] as const).map((t) => ({ name: T[t].name, color: tc(t) }))) }} />; }
  /* Guess the Map: one copy for every setup (components/MapGame.tsx): the map with its key, the question, the clock and
     who has answered; at the reveal the 3-to-8 design, the title on its tile, the fact, the calls, who takes it (24 Nov,
     the owner) */
  if (sc === "mapQ" && pub.map) return <MapTv map={pub.map} clock={<Clock deadline={pub.deadline} left={pub.left} timeUp={pub.timeUp} size={120} />} sent={<Sent pub={pub} column />} />;
  if (sc === "mapReveal" && pub.map) return <MapRevealTv map={pub.map} answer={pub.reveal?.answer || ""} notes={pub.reveal?.notes} rows={<TeamRows pub={pub} empty="No answer" callsAt={answerLast(2).calls} />}
    head={takeText([0, 1].filter((t) => pub.reveal?.ok?.[t]), ([0, 1] as const).map((t) => ({ name: T[t].name, color: tc(t) })))} />;
  /* won early: who, the score, the points; then only that the rest is for fun, and who chooses */
  if (sc === DECIDED && pub.decided) { const D = pub.decided; return (<>
    <MiniTitle title={m.title} />
    <div className="display slam" style={{ fontSize: 88, color: tc(D.winner) }}>{decidedHead(pub)}</div>
    {m.wins && <ScoreBoard pub={pub} w={m.wins} win={D.winner} size="tv" />}
    <div className="flex items-center gap-5">
      <span className="display text-36 pts-pill" style={{ color: tc(D.winner) }} data-fly-src={D.winner}>{decidedPts(pub)}</span>
      <span className="text-24 text-[var(--color-ink-2)]">{decidedFun(pub)}</span>
    </div>
    <div className="text-24 mt-1">Play on, or stop here? <b>{decidedWho(pub)}</b> decides{pub.mode === "host" ? "" : " (play on if nobody does)"}.</div>
  </>); }
  if (TIE_SCREENS.includes(sc)) return (<>
    <MiniTitle title={m.title} />
    <div className="display" style={{ fontSize: 100, color: "var(--color-gold)" }}>{tieHead(pub)}</div>
    <div className="text-28 text-[var(--color-ink-2)]">{tieCall(pub)}</div>
  </>);
  if (pub.auction && /^auction(Bid|Run|Leg|Result)$/.test(sc)) {
    const A = pub.auction;
    if (sc === "auctionBid") return (<>
      <div className="eyebrow text-20">Category</div>
      <div className="display max-w-[1100px]" style={{ fontSize: 76, color: "var(--color-gold)", lineHeight: 1.05 }}>{A.cat}</div>
      {/* (28 Nov, motion only: the new bid comes down like the auctioneer's hammer, the bidder's name lights up in its colour,
          and whose turn it is slides in from that team's side) */}
      <div className="display text-60">{A.bid ? <>Bid: <span key={A.bid} className="gavel inline-block" style={{ ["--c" as string]: tc(A.by) }}>{A.bid}</span> <span key={"b" + A.bid} className="name-flash inline-block" style={{ color: tc(A.by), ["--c" as string]: tc(A.by) }}>{A.by != null ? T[A.by].name : ""}</span></> : "No bid yet"}</div>
      {/* (whose turn: its mascot, thinking, before its name: 28 Nov) */}
      <div key={"t" + A.turn + ":" + A.bid} className={"text-28 flex items-center gap-3 " + (A.turn ? "from-r" : "from-l")} style={{ color: tc(A.turn) }}><Mascot kind={A.turn ? k1 : k0} color={MANY_COLORS[A.turn]} mood="think" size={56} /><span><b>{T[A.turn].name}</b>: raise{A.bid ? " or pass" : ""}</span></div>
      <div className="text-24 text-[var(--color-ink-2)]">Whoever wins the bid has <b>{pub.timers?.auction ?? 30} seconds</b> to name them.</div>
    </>);
    if (sc === "auctionRun") return (<>
      <div className="text-28 text-[var(--color-ink-2)] max-w-[1000px]">{A.cat}</div>
      <div className="display text-44 flex items-center gap-3" style={{ color: tc(A.by) }}>{A.by != null && <Mascot kind={A.by ? k1 : k0} color={MANY_COLORS[A.by]} mood="think" size={60} />}<span>{A.by != null ? T[A.by].name : ""}: name {A.bid}!</span></div>
      <AuctionCount A={A} color={tc(A.by)} />
      <Clock deadline={pub.deadline} left={pub.left} timeUp={pub.timeUp} size={130} />
      {A.countedBy && <div className="text-22 text-[var(--color-ink-2)]">Counted by <b>{A.countedBy}</b></div>}
    </>);
    /* a round's result (30 Nov, the owner's pick, the paddle: "make it small and not too much"): the question, and the
       team that takes the round under a spotlight, its mascot happy, lifting the bidding paddle with the bid on it and
       waving it; a few gold coins when the bid was delivered (fell short: the bid on the paddle struck through) */
    if (sc === "auctionLeg" && A.last) { const L = A.last; return (<>
      <div className="text-28 text-[var(--color-ink-2)] max-w-[1000px]">{A.cat}</div>
      <div className={"auc-leg" + (L.made ? "" : " short")}>
        <div className="auc-who">
          <div className="auc-spot" />
          {L.made && <div className="auc-coins" aria-hidden>{Array.from({ length: 7 }, (_, i) => <i key={i} style={{ ["--x" as string]: (6 + i * 13.5) + "%", ["--d" as string]: (0.6 + (i * 0.37) % 1.4) + "s" }} />)}</div>}
          {/* (fell short: the team that bid, sad, its paddle drooping: 30 Nov, the owner) */}
          <Mascot kind={(L.made ? L.won : L.by) ? k1 : k0} color={MANY_COLORS[L.made ? L.won : L.by]} mood={L.made ? "yay" : "wrong"} size={150} />
          <svg className={"auc-paddle" + (L.made ? "" : " short")} viewBox="0 0 70 110" aria-hidden>
            <rect x="30" y="58" width="10" height="50" rx="4" fill="#a86f3d" stroke="#5a3a1c" strokeWidth="2" />
            <circle cx="35" cy="34" r="31" fill="#fff6df" stroke={MANY_COLORS[L.by]} strokeWidth="6" />
            <text x="35" y="47" textAnchor="middle" fontFamily="Anton, Impact, sans-serif" fontSize={L.bid > 9 ? 32 : 38} fill="#15172a">{L.bid}</text>
            {!L.made && <path d="M14 52 L56 16" stroke="#ff4d6a" strokeWidth="6" strokeLinecap="round" />}
          </svg>
        </div>
        <div className="auc-txt">
          <div key={L.made ? "made" : "short"} className={"display beat slam " + (L.made ? "glow-ok" : "then-shake")} style={{ fontSize: 80, lineHeight: 1, color: L.made ? "var(--color-ok)" : "var(--color-no)" }}>{L.made ? "Delivered!" : "Short!"}</div>
          <div className="text-28 beat" style={d(0.15)}>{T[L.by].name} bid {L.bid}, named {L.count}.</div>
          <div className="display text-44 beat" style={{ ...d(0.3), color: tc(L.won) }}>{T[L.won].name} take the leg</div>
        </div>
      </div>
    </>); }
    if (sc === "auctionResult") { const ah = auctionOfTwo(pub);
      /* (the auction house: the scene's own points fly into the header; the header's totals roll as they land: components/AuctionHouse.tsx, 3 Dec) */
      const ahFly = ah && !motionOff() ? String(Math.max(0, Math.round(ahPlan(ah).first * 1000 - flyAt(sc) - FLY_MS))) : undefined;
      return (<>
      <MiniTitle title="The Auction" />
      {/* (the auction house, under the header while the result is up: components/AuctionHouse.tsx, 3 Dec) */}
      {ah ? <AuctionHouseTv d={ah} sound={sound} /> : <AuctionPaddles pub={pub} />}
      {A.winner != null && <div className="rv display text-52" style={{ color: tc(A.winner), animationDelay: (ah ? 0 : twoDone(A.winner)) + "s" }}><span data-fly-src={A.winner} data-fly-at={ahFly}>{T[A.winner].name} +{A.award?.[A.winner] ?? m.pts}</span></div>}
    </>); }
  }
  /* Don't Say the Same as Me: one copy for every setup (components/SayGame.tsx): the 3-to-8 design (24 Nov, the owner) */
  if (sc === "sayQ") return <SayTv question={pub.question} clock={<Clock deadline={pub.deadline} left={pub.left} timeUp={pub.timeUp} size={130} />} sent={<Sent pub={pub} />} />;
  if (sc === "sayReveal" && pub.reveal) return <SayRevealTv question={pub.question} answer={pub.reveal.answer || ""} rows={<TeamRows pub={pub} say empty="No answer" callsAt={answerLast(2).calls} />}
    head={pub.reveal.w === "tie" ? { text: "A point each", color: "var(--color-gold)" } : takeText([0, 1].filter((t) => pub.reveal?.ok?.[t]), ([0, 1] as const).map((t) => ({ name: T[t].name, color: tc(t) })))} />;
  if (pub.battle && sc === "battleQ") { const B = pub.battle; return (<>
    <div className="display text-40" style={{ color: tc(B.cap) }}>{poss(T[B.cap].name)} captain</div>
    <div className="font-bold max-w-[1000px]" style={{ fontSize: (pub.question || "").length > 100 ? 42 : 54, lineHeight: 1.12 }}>{pub.question}</div>
    <Clock deadline={pub.deadline} left={pub.left} timeUp={pub.timeUp} size={120} />
    <div className="display text-36"><span style={{ color: tc(0) }}>{B.score[0]}</span> – <span style={{ color: tc(1) }}>{B.score[1]}</span></div>
    {B.last && <BattleAnswer last={B.last} size={24} prev />}
  </>); }
  if (pub.battle && sc === "battleHandoff") return (<>
    <div className="eyebrow text-20">Halfway</div>
    <div className="display" style={{ fontSize: 100, color: tc(1) }}>{poss(T[1].name)} captain, you&rsquo;re up</div>
    <div className="text-30">{T[0].name} scored <b>{pub.battle.score[0]}</b> out of {pub.battle.n}. {battleNeeds(pub)}</div>
    {pub.battle.half?.length ? <div className="w-[1320px] max-w-full"><BattleHalf half={pub.battle.half} size={24} cols={2} /></div>
      : pub.battle.last && <BattleAnswer last={pub.battle.last} size={24} />}
  </>);
  if (pub.battle && sc === "battleTie") return (<>
    <div className="eyebrow text-20">Tied at {pub.battle.score[0]}. Tie-breaker{pub.battle.tb && pub.battle.tb > 1 ? ` ${pub.battle.tb}` : ""}: both captains type, the first right answer takes it</div>
    <div className="font-bold max-w-[1000px]" style={{ fontSize: 52, lineHeight: 1.12 }}>{pub.question}</div>
    {(pub.deadline || (pub.left ?? 0) > 0) && <Clock deadline={pub.deadline} left={pub.left} timeUp={pub.timeUp} size={110} />}
    <SdRace pub={pub} />
    {pub.battle.last && <BattleAnswer last={pub.battle.last} size={24} prev />}
    <SdCalls pub={pub} />
  </>);
  if (pub.battle && sc === "battleReview") { const B = pub.battle, calls = pub.calls || []; return (<>
    <div className="eyebrow text-20">Battle of the Captains · captains, contest any call on your phone, then settle it</div>
    <div className="display text-52"><span style={{ color: tc(0) }}>{B.score[0]}</span> – <span style={{ color: tc(1) }}>{B.score[1]}</span></div>
    <div className="flex gap-16 text-left">{([0, 1] as const).map((t) => (
      <div key={t} className="flex flex-col gap-1 min-w-[420px]">
        <div className="display text-28" style={{ color: tc(t) }}>{T[t].name}</div>
        {calls.filter((c) => c.team === t).map((c) => <div key={c.id} className="text-20 flex items-baseline gap-3"><span className="text-[var(--color-ink-3)] w-6">{c.note}</span><span className="flex-1 truncate">{c.text || "no answer"}{c.answer && !c.ok && <span className="text-[var(--color-ink-3)]"> · {c.answer}</span>}</span><Verdict v={c.ok} size={16} /></div>)}
      </div>))}</div>
  </>); }
  if (pub.battle && sc === "battleSummary") { const B = pub.battle, ps = battleOfTwo(pub);
    /* (the pirate ship: the scene's own points fly into the header; the header's totals roll as they land: components/PirateShip.tsx, 4 Dec) */
    const psFly = ps && !motionOff() ? String(Math.max(0, Math.round(psPlan(ps).first * 1000 - flyAt(sc) - FLY_MS))) : undefined;
    if (ps) return (<>
      <MiniTitle title="Battle of the Captains" />
      <PirateShipTv d={ps} sound={sound} />
      <div className="rv display text-52" style={{ color: tc(B.winner), animationDelay: "0s" }}>{B.winner == null ? (B.note || "Tied") : <span data-fly-src={B.winner} data-fly-at={psFly}>{`${T[B.winner].name} +${B.award?.[B.winner] ?? m.pts}`}</span>}</div>
      {B.predict && <div className="text-22" style={{ color: "var(--color-gold)" }}>{B.predict}</div>}
      <SdCalls pub={pub} />
    </>);
    return (<>
    {B.last && <BattleAnswer last={B.last} size={24} />}
    <MiniTitle title="Battle of the Captains" />
    <BattleShields pub={pub} />
    <div className="rv display text-52" style={{ color: tc(B.winner), animationDelay: twoDone(B.winner) + "s" }}>{B.winner == null ? (B.note || "Tied") : <span data-fly-src={B.winner}>{`${T[B.winner].name} +${B.award?.[B.winner] ?? m.pts}`}</span>}</div>
    {B.predict && <div className="text-22" style={{ color: "var(--color-gold)" }}>{B.predict}</div>}
    <SdCalls pub={pub} />
  </>); }

  /* (Russian Roulette's result: High Noon, under the header, its points flying into the header's totals: components/HighNoon.tsx, 3 Dec) */
  if (sc === "rouletteSummary" && highNoonOfTwo(pub)) return <HighNoonTv d={highNoonOfTwo(pub)!} sound={sound} />;
  if (/Summary$/.test(sc) && pub.summary) {
    const S = pub.summary;
    /* Fool Me Twice: the lie detector, and its awards (16 Nov, the owner's pick); its line, and the points flying up, once
       the pens have drawn and the teams are in (data-fly-at: that much after the usual moment) */
    const fool = m.key === "fool" && !!S.fool, places = S.winner == null ? [1, 1] : S.winner === 0 ? [1, 2] : [2, 1];
    const lineAt = fool ? foolDone(places, 2) : TWO_LOOKS.includes(m.key) ? twoDone(S.winner) : 0;
    /* (the Cocktail or Dish: the cocktail bar's own points fly into the header's totals; the header's coins clink, and its
       totals count up from there, as they land: components/DishBar.tsx, 2 Dec) */
    const dishD = m.key === "dish" && !motionOff() ? dishOfTwo(pub) : null;
    /* (Fool Me Twice: the interrogation room's own points fly into the header: components/Interrogation.tsx, 3 Dec) */
    const irD = fool ? foolOfTwo(pub) : null;
    const flyAt2 = irD ? (motionOff() ? undefined : String(Math.max(0, Math.round(irPlan(irD).first * 1000 - flyAt(sc) - FLY_MS))))
      : fool ? String(Math.max(0, Math.round(lineAt * 1000 - flyAt(sc))))
      : dishD ? String(Math.max(0, Math.round(dishPlan(dishD).land(S.winner ?? 0) * 1000 - flyAt(sc) - FLY_MS)))
      /* (Guess the Flag: medal night's own points fly into the header; its totals roll as they land: components/FlagNight.tsx, 3 Dec) */
      : m.key === "flag" && !motionOff() && flagOfTwo(pub) ? String(Math.max(0, Math.round(fgsPlan(flagOfTwo(pub)!).first * 1000 - flyAt(sc) - FLY_MS)))
      /* (Guess the Airport: the departures hall's own points fly into the header: components/AirportNight.tsx, 3 Dec) */
      : m.key === "airport" && !motionOff() && airportOfTwo(pub) ? String(Math.max(0, Math.round(apPlan(airportOfTwo(pub)!).first * 1000 - flyAt(sc) - FLY_MS)))
      /* (What Do You See?: the gallery's own points fly into the header: components/GalleryNight.tsx, 3 Dec) */
      : m.key === "see" && !motionOff() && galleryOfTwo(pub) ? String(Math.max(0, Math.round(glPlan(galleryOfTwo(pub)!).first * 1000 - flyAt(sc) - FLY_MS)))
      /* (Drop the Pin: the skydive's own points fly into the header: components/PinNight.tsx, 3 Dec) */
      : m.key === "pin" && !motionOff() && pinOfTwo(pub) ? String(Math.max(0, Math.round(pnPlan(pinOfTwo(pub)!).first * 1000 - flyAt(sc) - FLY_MS)))
      /* (Guess the Map: the expedition map's own points fly into the header: components/MapNight.tsx, 4 Dec) */
      : m.key === "map" && !motionOff() && mapOfTwo(pub) ? String(Math.max(0, Math.round(mxPlan(mapOfTwo(pub)!).first * 1000 - flyAt(sc) - FLY_MS)))
      /* (Don't Say the Same as Me: the fortune teller's tent's own points fly into the header: components/FortuneTent.tsx, 4 Dec) */
      : m.key === "saysame" && !motionOff() && fortuneOfTwo(pub) ? String(Math.max(0, Math.round(ftPlan(fortuneOfTwo(pub)!).first * 1000 - flyAt(sc) - FLY_MS)))
      /* (Closest To Wins: the darts pub's own points fly into the header: components/DartsPub.tsx, 3 Dec) */
      : m.key === "closest" && !motionOff() && closestOfTwo(pub) ? String(Math.max(0, Math.round(dpPlan(closestOfTwo(pub)!).first * 1000 - flyAt(sc) - FLY_MS))) : undefined;
    return (<>
      <MiniTitle title={m.title} />
      {/* the game's own look (the 3-8 team night's), or the board for Auction and Battle */}
      {/* (Fool Me Twice: the interrogation room, under the header while the result is up: components/Interrogation.tsx, 3 Dec) */}
      {irD ? <InterrogationTv d={irD} sound={sound} />
        : fool ? <FoolResult two teams={([0, 1] as const).map((t) => ({ name: T[t].name, color: tc(t) }))} sum={S.fool!} pts={[...S.wins]} places={places} award={[S.award?.[0] ?? 0, S.award?.[1] ?? 0]} />
        /* (the Cocktail or Dish: the cocktail bar, over the whole screen while the result is up: components/DishBar.tsx, 2 Dec) */
        : m.key === "dish" && dishOfTwo(pub) ? <DishBarTv d={dishOfTwo(pub)!} sound={sound} />
        /* (Guess the Flag: medal night, under the header while the result is up: components/FlagNight.tsx, 3 Dec) */
        : m.key === "flag" && flagOfTwo(pub) ? <FlagNightTv d={flagOfTwo(pub)!} sound={sound} />
        /* (Guess the Airport: the departures hall, under the header while the result is up: components/AirportNight.tsx, 3 Dec) */
        : m.key === "airport" && airportOfTwo(pub) ? <AirportNightTv d={airportOfTwo(pub)!} sound={sound} />
        /* (What Do You See?: opening night at the gallery, under the header while the result is up: components/GalleryNight.tsx, 3 Dec) */
        : m.key === "see" && galleryOfTwo(pub) ? <GalleryNightTv d={galleryOfTwo(pub)!} sound={sound} />
        /* (Drop the Pin: the skydive, under the header while the result is up: components/PinNight.tsx, 3 Dec) */
        : m.key === "pin" && pinOfTwo(pub) ? <PinNightTv d={pinOfTwo(pub)!} sound={sound} />
        /* (Guess the Map: the expedition map, under the header while the result is up: components/MapNight.tsx, 4 Dec) */
        : m.key === "map" && mapOfTwo(pub) ? <MapNightTv d={mapOfTwo(pub)!} sound={sound} />
        /* (Don't Say the Same as Me: the fortune teller's tent, under the header while the result is up: components/FortuneTent.tsx, 4 Dec) */
        : m.key === "saysame" && fortuneOfTwo(pub) ? <FortuneTentTv d={fortuneOfTwo(pub)!} sound={sound} />
        /* (Closest To Wins: the darts pub, under the header while the result is up: components/DartsPub.tsx, 3 Dec) */
        : m.key === "closest" && closestOfTwo(pub) ? <DartsPubTv d={closestOfTwo(pub)!} sound={sound} />
        : TWO_LOOKS.includes(m.key) ? <TwoResult pub={pub} sound={sound} /> : <ScoreBoard pub={pub} w={S.wins} win={S.winner} size="tv" />}
      <div className="rv display text-52" style={{ color: tc(S.winner), animationDelay: lineAt + "s" }}>
        {S.needsHost ? "Still tied: the host decides" : S.winner == null ? <span data-fly-src={(S.award?.[0] ?? 0) > 0 ? "0 1" : undefined} data-fly-at={flyAt2}>{(S.award?.[0] ?? 0) > 0 ? pointsEach(S.award![0]) : "Nobody scores"}</span>
          : <span data-fly-src={S.winner} data-fly-at={flyAt2}>{`${T[S.winner].name} +${S.award?.[S.winner] ?? m.pts}`}</span>}</div>
      {S.note && !/^split|point each/i.test(S.note) && <div className="text-22 text-[var(--color-ink-2)]">{S.note}</div>}
      {S.who && <div className="text-22" style={{ color: "var(--color-gold)" }}>{S.who}</div>}
    </>);
  }
  return null;
}

/* a mini-game's name over its result: big, in gold, the way its intro showed it */
function MiniTitle({ title }: { title?: string }) {
  if (!title) return null;
  /* (one size for every game's result, every setup: 23 Nov, the owner; 3 to 8 teams a size smaller from five) */
  return <div className="display leading-none slam text-44" style={{ color: "var(--color-gold)" }}>{title}</div>;
}

/* each team's ruling, then what they wrote under it: "TEAM A  DODGED IT" / "Mcdo" */
function TeamRows({ pub, say, empty, small, callsAt }: { pub: Pub; say?: boolean; empty: string; small?: boolean; callsAt?: number }) {
  const R = pub.reveal, x = (t: number) => R?.typed?.[t]?.[0];
  /* small: a side column, so one team above the other */
  return <TeamCalls teams={both(pub)} column={small} empty={empty} callsAt={callsAt} delay={(t) => d(t * 0.12)} ok={(t) => R?.ok?.[t]} typed={x} mascots aloud={(t) => pub.heard?.[t] === false}
    pts={say ? (t) => (R?.w === t || R?.w === "tie" ? 1 : 0) : undefined}
    word={(t) => (say ? sayWord(R?.ok?.[t], x(t), R?.offList?.[t] ? "off" : R?.ok?.[t] === R?.app?.[t] ? "said" : null) : R?.ok?.[t] ? undefined : !x(t) ? "No answer" : undefined)} />;
}

/* a call being contested: who says what, and who decides (with no host, the time left before the app's call stands) */
/* sudden death / the tie-breaker: the question just decided, each answer and the app's call on it
   (a captain can contest one on their phone) */
function SdCalls({ pub }: { pub: Pub }) {
  const C = pub.calls || [], T = pub.teams;
  if (!C.length || !["final", "sudden", "battleTie", "battleSummary"].includes(pub.screen)) return null;
  return (
    <div className="text-22 flex flex-wrap gap-x-8 gap-y-1 justify-center items-baseline max-w-[1300px]">
      <span className="eyebrow text-16">{C[0].note === "last question" ? "Last question" : "How it was won"}</span>
      {C.map((c) => <span key={c.id} className="flex items-baseline gap-2"><b style={{ color: tc(c.team) }}>{T[c.team].name}:</b> {c.text || (c.aloud ? <WrongAloud /> : "no answer")} <Verdict v={c.ok} size={16} /></span>)}
    </div>);
}

function ContestBanner({ pub }: { pub: Pub }) {
  const T = pub.teams, K = pub.contest!, left = useSecondsLeft(K.until), nohost = pub.mode === "nohost";
  const say = pub.screen === "sayReveal", word = (ok: boolean) => (ok ? "RIGHT" : "WRONG");
  const decider = nohost ? pub.captains?.[K.by === 0 ? 1 : 0] || "The other captain" : "The host";
  return (
    <div className="card enter text-24 max-w-[1300px]" style={{ borderColor: "var(--color-gold)", position: "relative", zIndex: 26 }} role="status">
      <div className="eyebrow text-16 mb-1" style={{ color: "var(--color-gold)" }}>Contested</div>
      <b style={{ color: tc(K.by) }}>{T[K.by].name}</b> say {K.team !== K.by ? <><b style={{ color: tc(K.team) }}>{T[K.team].name}</b>{possEnd(T[K.team].name)} </> : null}&ldquo;{K.text}&rdquo; {say ? <b>{K.ok ? "shouldn't score" : "should score"}</b> : <>was <b>{word(!K.ok)}</b></>}. <b>{decider}</b> decides{nohost ? <span className="text-[var(--color-ink-2)]"> · {left} s</span> : null}.
    </div>);
}
/* no host: a captain's request (new scores) waiting for the other captain's yes or no */
function AgreeBanner({ pub }: { pub: Pub }) {
  const T = pub.teams, A = pub.agree!, left = useSecondsLeft(A.until), o = A.team === 0 ? 1 : 0;
  return (
    <div className="card enter text-24 max-w-[1300px]" style={{ borderColor: "var(--color-gold)", position: "relative", zIndex: 26 }} role="status">
      <div className="eyebrow text-16 mb-1" style={{ color: "var(--color-gold)" }}>New scores?</div>
      <b style={{ color: tc(A.team) }}>{T[A.team].name}</b>{possEnd(T[A.team].name)} captain asks for <b style={{ color: tc(0) }}>{T[0].name}</b> {A.a}, <b style={{ color: tc(1) }}>{T[1].name}</b> {A.b}.
      {" "}<b style={{ color: tc(o) }}>{T[o].name}</b>{possEnd(T[o].name)} captain decides<span className="text-[var(--color-ink-2)]"> · {left} s</span>.
    </div>);
}
/* no host: a new question asked for; the clock is stopped (and the question hidden) while the other captain decides */
function SwapAsk({ pub }: { pub: Pub }) {
  const T = pub.teams, A = pub.agree!, left = useSecondsLeft(A.until), o = A.team === 0 ? 1 : 0;
  return (<>
    <div className="display" style={{ fontSize: 120, color: "var(--color-gold)" }}>A new {A.what}?</div>
    <div className="text-30 mt-3 max-w-[1300px]"><b style={{ color: tc(A.team) }}>{T[A.team].name}</b>{possEnd(T[A.team].name)} captain asks for one. <b style={{ color: tc(o) }}>{T[o].name}</b>{possEnd(T[o].name)} captain decides<span className="text-[var(--color-ink-2)]"> · {left} s</span>.</div>
    <div className="text-24 text-[var(--color-ink-2)] mt-2">The clock is stopped meanwhile.</div>
  </>);
}
/* who left the game screen during this question, in red, bottom left, until the question changes */
function AwayFlags({ pub }: { pub: Pub }) {
  const now = (pub.flags || []).filter((f) => f.qid && f.qid === pub.qid);
  if (!now.length || pub.screen === "final") return null;
  return (
    <div className="absolute left-8 bottom-8 flex items-center gap-3 rounded-full px-5 py-2.5 text-18 font-bold" role="status"
      style={{ background: "rgba(255,85,102,.16)", border: "1px solid rgba(255,85,102,.55)", color: "var(--color-no)", zIndex: 25 }}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M4 22V4" /><path d="M4 4h13l-2 4 2 4H4" /></svg>
      Flagged: {now.map(flagText).join(", ")}
    </div>);
}
/* the night's tally: who left the game screen, and how often */
function awayTotals(pub: Pub) {
  const by: Record<string, number> = {};
  (pub.flags || []).forEach((f) => { by[f.name] = (by[f.name] || 0) + 1; });
  return Object.entries(by).map(([n, c]) => `${n} ${c === 1 ? "once" : c + " times"}`).join(", ");
}

/* no host: whose tap the room is waiting for (after a while, either captain's) */
function NextHint({ pub }: { pub: Pub }) {
  const open = useAfter(pub.nextOpenAt), auto = useSecondsLeft(pub.autoAt);
  if (pub.autoAt && auto > 0) return <span className="next-hint">Next in <b>{auto} s</b>, or <b>{pub.nextBy}</b> taps Next</span>;
  const label = pub.screen === "rouletteIntro" || (pub.screen === "rouletteReveal" && (pub.mini?.leg ?? 0) < (pub.mini?.of ?? 0)) ? "Spin"
    : /Intro$|^roundIntro$/.test(pub.screen) || pub.screen === "battleHandoff" || pub.screen === "sudden" ? "Start" : "Next";
  return <span className="next-hint">Waiting for <b>{pub.nextBy}</b>{open && pub.nextOther ? <> or <b>{pub.nextOther}</b></> : null} to {TIE_SCREENS.includes(pub.screen) || pub.screen === DECIDED ? "choose" : `tap ${label}`}</span>;
}


/* the chart of the night: both scores drawing themselves across the screen (29 Oct), as the 3-8 team end draws it
   (30 Oct): the night's parts along the bottom, a question round narrow ("R2"), a mini-game wider, named in full on
   up to three lines; each part's scores spread across it; each team's place, name and score at the end of its line */
function NightChart({ pub, short }: { pub: Pub; short?: boolean }) {
  const T = pub.teams, R = pub.recap!, W = 890, H = short ? 184 : 250, PAD = 14, FOOT = 46, B = H - FOOT;
  /* the parts (an old night without them: the scores as one stretch) */
  const S = R.segs && R.segs.length > 1 ? R.segs : [{ label: "", pts: (R.chart || []).slice(1) }];
  const wt = S.map((g) => (/^R\d+$/.test(g.label) ? 1 : 1.7)), sum = wt.reduce((a, b) => a + b, 0) || 1;
  const x0 = S.map((_, k) => (wt.slice(0, k).reduce((a, b) => a + b, 0) / sum) * W), sw = wt.map((v) => (v / sum) * W);
  /* the points: the night's start, then each part's scores across it (a part with none stays level to its end) */
  const pts: { x: number; v: Two<number> }[] = [{ x: 0, v: [0, 0] }];
  S.forEach((g, k) => { const prev = pts[pts.length - 1].v, P = g.pts.length ? g.pts : [prev];
    P.forEach((v, j) => pts.push({ x: x0[k] + ((j + 1) / P.length) * sw[k], v })); });
  const max = Math.max(1, ...pts.map((p) => Math.max(p.v[0], p.v[1]))), y = (v: number) => B - (v / max) * (B - PAD);
  /* a mini-game's name in lines that fit its part (about 8px a letter at this size) */
  const lines = (label: string, w: number) => { const fit = Math.max(4, Math.floor((w - 6) / 8)), out: string[] = [];
    for (const word of label.toUpperCase().split(" ")) { const l = out[out.length - 1]; if (l != null && (l + " " + word).length <= fit) out[out.length - 1] = l + " " + word; else out.push(word); }
    return out.slice(0, 3); };
  const order = ([0, 1] as const).slice().sort((a, b) => T[b].score - T[a].score || a - b);
  const place = (t: 0 | 1) => (T[t].score >= T[t ? 0 : 1].score ? 1 : 2);
  /* the end labels, at least 22 apart, the leader's on top */
  const at: Record<number, number> = {}; let last = -Infinity;
  for (const t of order) { const v = Math.max(y(pts[pts.length - 1].v[t]), last + 22); at[t] = v; last = v; }
  const over = last - (B + 6); if (over > 0) for (const t of order) at[t] -= over;
  /* (the labels' room, measured: the chart as wide as it is drawn, so it sits centred: components/chartRoom.ts) */
  const label = (t: 0 | 1) => `${place(t)}. ${T[t].name.length > 22 ? T[t].name.slice(0, 21) + "…" : T[t].name} · ${T[t].score}`;
  const [labRef, labW] = useLabelRoom(order.map(label)), VW = W + 20 + labW + 4;
  return (
    <svg className="night-chart shrink-0" viewBox={`0 0 ${VW} ${H}`} width={VW} height={H} aria-label={"The scores through the night: " + order.map((t) => `${T[t].name} ${T[t].score}`).join(", ")}>
      <line x1={0} y1={B} x2={W} y2={B} stroke="rgba(255,255,255,.14)" strokeWidth={2} />
      {S.map((g, k) => k > 0 && <line key={"s" + k} x1={x0[k]} y1={PAD} x2={x0[k]} y2={B} stroke="rgba(255,255,255,.06)" strokeWidth={1} />)}
      {S.map((g, k) => g.label && (
        <text key={"g" + k} x={x0[k] + sw[k] / 2} y={B + 18} textAnchor="middle" fill="rgba(185,192,222,.75)" fontSize={12} fontWeight={700} letterSpacing=".08em">
          {lines(g.label, sw[k]).map((l, i) => <tspan key={i} x={x0[k] + sw[k] / 2} dy={i ? 13 : 0}>{l}</tspan>)}
        </text>))}
      {([0, 1] as const).map((t) => <polyline key={t} points={pts.map((p) => `${p.x.toFixed(1)},${y(p.v[t]).toFixed(1)}`).join(" ")} fill="none" stroke={tc(t)} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round" pathLength={1} className="chart-line" style={{ animationDelay: t ? ".3s" : "0s" }} />)}
      <g ref={labRef}>{order.map((t) => (
        <g key={"l" + t}>
          <line x1={W} y1={y(pts[pts.length - 1].v[t])} x2={W + 14} y2={at[t]} stroke={tc(t)} strokeWidth={1.5} opacity={0.6} />
          <text x={W + 20} y={at[t] + 6} fill={tc(t)} fontSize={17} fontWeight={800}>{label(t)}</text>
        </g>))}</g>
    </svg>);
}
