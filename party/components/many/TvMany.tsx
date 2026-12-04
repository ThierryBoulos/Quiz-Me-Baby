"use client";
/* MANY TEAMS: the TV's screens, drawn as the two-team TV draws its mini-games (components/TvGame.tsx): the same
   tracker along the top, the same intro, the same question layouts, the same reveal moves (the answer slams in,
   the calls come down as stamps), a game's result as a board of columns, the winner's slam at the end. Only the
   number of teams changes: up to four sit as the two do, eight pack into rows. No buttons: the host's phone runs it. */
import { MascotParade, mascotOf, useMascotPicks } from "../Mascot";
import { wholeSentences } from "@/lib/sentences";
import { Fragment, useEffect, useState } from "react";
import { FitBody } from "../TvStage";
import { LOSERS_SCREENS, LosersTv } from "../LosersPick";
import { FinalShowTv, useFinalShow } from "../FinalShow";
import { KickoffTv, useKickoff } from "../Kickoff";
import { ComebackShowTv, useComebackShow } from "../ComebackShow";
import { StandoffTv, useStandoff } from "../Standoff";
import { OpeningHold } from "../Opening";
import { LastRoundTv, useLastRound } from "../LastRound";
import { lastGameM, lastId } from "@/lib/lastRound";
import { Bill } from "../Poster";
import { topOf } from "@/lib/mascots";
import { useToastOn } from "../Motion";
import { MajorityJoin, MajorityRevealTv, MajorityTv, WhoPlaysTv } from "../MajorityGame";
import { Clock, useSecondsLeft } from "../Clock";
import { d, PausedTv, WinSign } from "../TvBits";
import { AwardShelf } from "../AwardShelf";
import { PinMap } from "../PinMap";
import { possEnd, showKm } from "@/lib/game";
import { LETTERS } from "@/lib/many/logic";
import type { PubMany } from "@/lib/many/view";
import { Ruler } from "../Ruler";
import { NightIntroTv } from "../NightIntro";
import { RouletteTv } from "../Roulette";
import { StakesTv } from "../Stakes";
import { StakesTableTv, stakesOfMany } from "../StakesTable";
import { HighNoonTv, highNoonOfMany } from "../HighNoon";
import { QuizShowTv, quizOfMany } from "../QuizShow";
import { qzsPlan } from "@/lib/quizShow";
import { ElectionTv, electionOfMany } from "../ElectionNight";
import { FoolResult, FoolTv } from "../Fool";
import { BuzzLine, SeeCredit, SeePicture, SeeTv, seeWho } from "../See";
import { outOf } from "@/lib/see";
import { AirportRevealTv, AirportTv } from "../Airport";
import { MapRevealTv, MapTv } from "../MapGame";
import { SayRevealTv, SayTv, sayWord } from "../SayGame";
import { DishTv } from "../DishGame";
import { ClosestRevealTv, ClosestTv } from "../Closest";
import { PinRevealTv, PinTv } from "../Pin";
import { FlagTv } from "../Flag";
import { answerLast, SentLine, TeamCalls } from "../TeamCalls";
import { ComebackIntro, ComebackQTv, ComebackResult, ComebackRevealTv } from "../Comeback";
import { BarsMany, PilesMany, WordsMany, BoardMany, BubblesMany, byDistance, DartboardMany, FlapsMany, GlassesMany, PinsMapMany, finalCols, HudMany, IntroMany, kmOf, leader, paid, RowsMany, takes, resultDone } from "./PartsMany";
import { MomentLayer } from "../Moments";
import { DishBarTv, dishOfMany } from "../DishBar";
import { FlagNightTv, flagOfMany } from "../FlagNight";
import { AirportNightTv, airportOfMany } from "../AirportNight";
import { GalleryNightTv, galleryOfMany } from "../GalleryNight";
import { PinNightTv, pinOfMany } from "../PinNight";
import { MapNightTv, mapOfMany } from "../MapNight";
import { FortuneTentTv, fortuneOfMany } from "../FortuneTent";
import { DartsPubTv, closestOfMany } from "../DartsPub";
import { InterrogationTv, foolOfMany } from "../Interrogation";
import { PeekLayer } from "../Peek";
import { RideChips } from "../RideChips";
import { ReactLayer } from "../Reactions";
import { reactScreenMany } from "@/lib/react";
import { LeaderboardTv, useLeaderboard } from "../Leaderboard";
import { withThemes } from "../gameCheers";
import { useLabelRoom } from "../chartRoom";

/* a mini-game's reveal: no drumroll, so its pieces land straight away (the same moves, a shorter beat) */
const QUICK = { ["--beat" as string]: ".15s" };

/* join: where a phone joins this room (Majority Rules puts the QR code up again before it starts)
   host: who taps Start and Next (the strip at the bottom says so) */
/* sound: this is the TV itself (it plays the pours and the coins landing; another screen showing the TV stays quiet) */
/* the TV's line while the night waits for a host (8 Nov): big enough to read across the room */
function HostGoneTv({ info }: { info: { name: string | null; openAt: number } }) {
  const left = useSecondsLeft(info.openAt);
  return <span className="tv-note enter" style={{ color: "var(--color-gold)", fontWeight: 800 }}>
    {info.name ? <><bdi>{info.name}</bdi>&rsquo;s phone has gone quiet: the night is waiting for a host. </> : "The night has no host, so it is waiting. "}
    {left > 0 ? `In ${left} s, anyone can take over as the host on their phone.` : "Anyone can take over now: tap Be the host on your phone."}</span>;
}

export function TvMany({ pub, join, host, sound = false }: { pub: PubMany; join?: { url: string; code: string }; host?: string; sound?: boolean }) {
  const g = pub.game, R = pub.reveal, T = pub.teams, k = T.length, dense = k > 4;
  const key = pub.screen + pub.step;
  /* (the Cocktail or Dish: its question and its reveal one screen, the answer coming in: 2 Dec, the owner) */
  const bodyKey = pub.game?.key === "dish" && (pub.screen === "q" || pub.screen === "reveal") ? "dish" + pub.qid : key;
  /* the leaderboard, as the next game's intro comes up (components/Leaderboard.tsx) */
  const lb = useLeaderboard(join?.code, pub.screen, pub.screen === "summary", pub.screen === "intro" || pub.screen === "losersPick", T);
  /* a message shows for four seconds, then goes */
  const toastOn = useToastOn(pub.toast);
  /* the end: celebrate the winner first, then the standings come up under it */
  const [recap, setRecap] = useState(false);
  /* the kick-off show, once, as the night's plan first comes up right after Start (components/Kickoff.tsx, 1 Dec) */
  const ko = useKickoff(join?.code, !!pub.intro);
  /* the Comeback's montage, once, as its announcement first comes up (components/ComebackShow.tsx, 2 Dec) */
  const cbs = useComebackShow(join?.code, pub.screen === "intro" && g?.key === "comeback" && !!pub.comeback?.teams.length && !pub.intro);
  /* sudden death: the standoff, once, before the card, after the leaderboard (components/Standoff.tsx, 2 Dec) */
  const sdTied = g?.key === "sudden" ? g.only ?? [] : [];
  const sd = useStandoff(join?.code ? join.code + ":sdm" : null, pub.screen === "intro" && g?.key === "sudden" && sdTied.length > 1 && !pub.intro && !lb);
  /* the last round, once, as the night's last game opens: after the leaderboard, before its opening (components/LastRound.tsx, 2 Dec) */
  const lr = useLastRound(lastId(join?.code, (g?.key ?? "") + (g?.index ?? ""), T.map((t) => t.score)), lastGameM(pub), !!pub.intro || ko, !!lb);
  /* the winner's moment first (components/FinalShow.tsx, 30 Nov, the owner); tied at the top: as before */
  const fsOrder = pub.final ? [...pub.final.order].sort((a, b) => a.place - b.place) : [];
  const fs = useFinalShow(join?.code ? `${join.code}:${pub.step}` : null, pub.screen === "final" && fsOrder.filter((o) => o.place === 1).length === 1, () => { setAfterFs(true); setRecap(true); });
  const [afterFs, setAfterFs] = useState(false); useEffect(() => { if (pub.screen !== "final") setAfterFs(false); }, [pub.screen]);
  useEffect(() => { if (pub.screen !== "final" || fs) { setRecap(false); return; } const t = setTimeout(() => setRecap(true), 2500); return () => clearTimeout(t); }, [pub.screen, fs]);
  const lead = leader(pub);
  /* (Russian Roulette: the host's Start and Next spin the barrel, so the strip says Spin) */
  const spinNext = g?.key === "roulette" && (pub.screen === "intro" || (pub.screen === "reveal" && g.leg < g.of));
  const next = spinNext ? "Spin" : pub.screen === "intro" ? "Start" : pub.screen === "reveal" || pub.screen === "summary" ? "Next" : null;
  const W = takes(pub);
  const picks = useMascotPicks();
  return (
    /* nothing on the TV can be selected or copied */
    <OpeningHold.Provider value={!!pub.intro || ko || sd || lr.hold}>
    <div className="relative flex flex-col h-full noselect" onCopy={(e) => e.preventDefault()} onContextMenu={(e) => e.preventDefault()}>
      <HudMany pub={pub} size="tv" code={join?.code} sound={sound} />
      {/* at every game's answer, the teams that take it walk out together, holding hands, and celebrate (28 Nov, the owner) */}
      {/* (Majority Rules has no winners of its own: the teams with the most players in the majority walk, 28 Nov) */}
      {/* (and at the results: a game's 1st place, and at the end the night's: 28 Nov, the owner) */}
      <MascotParade game={g ? (g.key === "quiz" ? (pub.theme ? "t:" + pub.theme : null) : withThemes(g.key, pub)) : null} walkers={(pub.screen === "reveal" && R ? shownTeams(pub).filter((t) => (g?.key === "majority" ? topOf(R.right) : R.winners || []).includes(t.i))
        : pub.screen === "summary" && pub.summary ? shownTeams(pub).filter((t) => pub.summary!.places?.[t.i] === 1)
        /* (the night's end: no march, the winner's moment has had its celebration: 30 Nov, the owner) */
        : []).map((t) => ({ t: t.i, kind: mascotOf(picks, t.i), color: t.color }))}
        on={!pub.intro && !pub.paused && !fs && ["reveal", "summary", "final"].includes(pub.screen)} big={pub.screen !== "reveal"} first={g?.key === "quiz" && pub.screen === "summary" ? Math.round(qzsPlan(pub.teams.length).end * 1000) + 400 : 4600} key={"walk" + pub.screen + (g?.key ?? "") + (g?.leg ?? "")} />
      {/* (the owner's pick, 29 Nov: each team's "+N" flies up to its number in "This game" with its mascot riding it) */}
      <RideChips id={"rc" + pub.screen + (g?.key ?? "") + (pub.qid ?? "")} on={!pub.paused && !pub.intro && pub.screen === "reveal" && !!g && g.key !== "stakes"}
        teams={shownTeams(pub).map((t) => ({ t: t.i, kind: mascotOf(picks, t.i), color: t.color }))} />
      {/* (the owner's pick, 29 Nov: the teams still thinking peek over the poster, the flag, the map, the photo, the picture,
          the board, in a row; each ducks down when its team's answer is in) */}
      <PeekLayer id={"pk" + pub.screen + (g?.key ?? "") + (pub.qid ?? "")} on={!pub.paused && !pub.intro && !!g && (pub.screen === "q" || (pub.screen === "pick" && (g.key === "stakes" || g.key === "fool")))}
        who={shownTeams(pub).map((t) => pub.bz ? { t: t.i, kind: mascotOf(picks, t.i), color: t.color, in: false, buzz: pub.bz.buzz === t.i }
          : { t: t.i, kind: mascotOf(picks, t.i), color: t.color, in: !!pub.sent[t.i] })} />
      {/* (idea 7, the owner's picks, 29 Nov: nobody gets it, a tumbleweed; every team gets it, the confetti; no steals with 3 to 8) */}
      {/* the room's reactions, rising (29 Nov, the owner: components/Reactions.tsx) */}
      <ReactLayer reacts={pub.reacts} k={pub.screen + ":" + pub.step} on={reactScreenMany(pub.screen)} />
      <LeaderboardTv rows={lb} />
      <MomentLayer id={"mo" + pub.screen + (g?.key ?? "") + (pub.qid ?? "")} m={pub.screen === "reveal" && R && !pub.paused && g && !["majority", "fool", "stakes"].includes(g.key) && R.winners
        ? (R.winners.length === 0 ? { k: "none" } : shownTeams(pub).length > 1 && shownTeams(pub).every((t) => R.winners!.includes(t.i)) ? { k: "all" } : null) : null} />
      {/* the night's intro, before the first game: the plan, until the host's Let's go */}
      {ko && <KickoffTv teams={pub.teams.map((t) => ({ name: t.name, color: t.color }))} />}
      {cbs && pub.comeback && <ComebackShowTv teams={pub.teams.map((t) => ({ name: t.name, color: t.color }))} inIt={pub.comeback.teams} />}
      {sd && <StandoffTv teams={pub.teams.map((t) => ({ name: t.name, color: t.color, score: t.score }))} tied={sdTied} />}
      {lr.show && <LastRoundTv teams={T.map((t) => ({ name: t.name, score: t.score, color: t.color }))} />}
      {pub.intro && <NightIntroTv intro={pub.intro} who={`${host || "The host"} starts the game`} />}
      {/* the host paused it: the question hides until the clock restarts, as with two teams */}
      {(pub.screen === "q" || pub.screen === "pick") && pub.paused && (
        <div className="tv-cover absolute inset-0 grid place-items-center" style={{ zIndex: 20 }}>
          {/* (who paused it, as the phones and the 2-team TV say: 22 Nov, the owner; the TV out of sight paused it: no "who", 27 Nov) */}
          <div className="text-center"><PausedTv who={pub.pausedAway ? null : "The host paused it. "} /></div>
        </div>)}

      <FitBody className={"flex-1 flex flex-col items-center justify-center text-center enter min-h-0" + (pub.screen === "reveal" && (g?.key === "airport" || g?.key === "map") ? " gap-4" : " gap-5") + (pub.screen === "final" && recap ? " recap-on" : "")} key={bodyKey + (sd ? ":sd" : "")}>
        {/* the losers pick (30 Nov, the owner): who's picking, then what they picked (components/LosersPick.tsx) */}
        {pub.losers && LOSERS_SCREENS.includes(pub.screen) && <LosersTv L={pub.losers} teams={pub.teams} deadline={pub.deadline} left={pub.left} />}
        {/* the intro: the rules; Majority Rules puts the QR code up again, and how many each team has in */}
        {pub.screen === "intro" && g && (g.key === "majority" ? (
          <div className="flex gap-10 items-start w-full">
            <div className="flex-1 min-w-0"><IntroMany pub={pub} size="tv" compact /></div>
            {/* joining: the code and its QR side by side, one short line under them; then who's in, a team a row,
                the name on the left and its count lined up on the right (the owner, 31 Oct: it read untidy) */}
            <div className="w-[560px] shrink-0 flex flex-col gap-4 text-left">
              {join && <MajorityJoin join={join} dense={dense} />}
              {/* (who plays: one copy for every setup, components/MajorityGame.tsx: 25 Nov) */}
              <WhoPlaysTv teams={T.map((t) => ({ name: t.name, color: t.color }))} list={pub.mrList || []} />
            </div>
          </div>) : g.key === "comeback" && pub.comeback ? (<Fragment key={cbs ? "cbs" : "cb"}>
            {/* the comeback (17 Nov, the owner): the announcement in the owner's words, what it takes, what each team can win
                (after the montage, it comes up afresh, as it is: components/ComebackShow.tsx, 2 Dec) */}
            <div className="display text-80 leading-none slam" style={{ color: "var(--color-gold)" }}>{g.title}</div>
            <ComebackIntro teams={T.map((t) => ({ name: t.name, color: t.color }))} c={pub.comeback} tv />
          </Fragment>) : <div className="w-full max-w-[1080px]"><IntroMany pub={pub} size="tv" /></div>)}

        {/* the question: the same screens as the two-team TV, with every team's state under the clock */}
        {/* (Guess the Flag: one copy for every setup, components/Flag.tsx) */}
        {pub.screen === "q" && g && g.key === "flag" && <FlagTv flag={pub.flag} dense={dense} clock={<Clock deadline={pub.deadline} left={pub.left} timeUp={pub.timeUp} size={dense ? 110 : 120} />} sent={<Sent pub={pub} mascots />} />}
        {/* What Do You See? (12 Nov, the owner: a buzzer): the picture clears as the clock runs and stops at a buzz; the
            team that buzzed says it out loud and types it, with its own 10 seconds on the clock; every team's state */}
        {pub.screen === "q" && g && g.key === "see" && pub.see && (
          /* (the 2-team screen, one piece: 23 Nov, the owner) */
          <SeeTv see={pub.see} screen="seeQ" teams={T.map((t, i) => ({ name: t.name, color: t.color, letter: LETTERS[i] }))} deadline={pub.deadline} left={pub.left} dense={dense}
            clock={<Clock deadline={pub.deadline} left={pub.left} timeUp={pub.timeUp} size={130} />}
            /* (5 to 8 teams: typed, one guess each, the faster right the more points: 29 Nov, the owner) */
            {...(pub.bz ? { foot: `Right, and you score ${T.length} points. Wrong, and you’re out of this picture.` } : { typed: <Sent pub={pub} mascots column={false} />, foot: "One guess each. The faster your right answer, the more points." })} />)}
        {/* a question round, and Don't Say the Same's prompt: the words big, the clock, every team's state */}
        {pub.screen === "q" && g && g.key === "say" && <SayTv question={pub.question} many clock={<Clock deadline={pub.deadline} left={pub.left} timeUp={pub.timeUp} size={130} />} sent={<Sent pub={pub} mascots column={false} />} />}
        {/* (the comeback: one screen for every setup, components/Comeback.tsx: 25 Nov) */}
        {pub.screen === "q" && g && g.key === "comeback" && pub.comeback && <ComebackQTv teams={T.map((t) => ({ name: t.name, color: t.color }))} c={pub.comeback} question={pub.question}
          clock={<Clock deadline={pub.deadline} left={pub.left} timeUp={pub.timeUp} size={130} />} sent={<Sent pub={pub} mascots />} />}
        {/* tonight's bill (28 Nov, the owner: idea 2, option C): a question round's question beside its theme's poster,
            the level as its rating; the clock and every team's state beside each other under the question (as with 2
            teams with no lifelines) */}
        {pub.screen === "q" && g && g.key === "quiz" && pub.theme && (() => { const len = (pub.question || "").length; return (
          <Bill theme={pub.theme} level={pub.level} u={10}>
            <div className="font-bold" style={{ fontSize: len > 150 ? 30 : len > 96 ? 34 : len > 56 ? 40 : 46, lineHeight: 1.15 }}>{pub.question}</div>
            <div className="flex items-center gap-6 w-full">
              <Clock deadline={pub.deadline} left={pub.left} timeUp={pub.timeUp} size={120} />
              {/* (up to 4 teams, one under the other, a small mascot before each name; 5 or more, one row of mascots) */}
              <div className="flex-1 min-w-0"><Sent pub={pub} mascots column={!dense} roomy /></div>
            </div>
          </Bill>); })()}
        {pub.screen === "q" && g && (g.key === "sudden" || (g.key === "quiz" && !pub.theme)) && (<>
          {g.key === "sudden" && <div className="display text-36 leading-none" style={{ color: "var(--color-gold)" }}>First right answer wins the night</div>}
          {pub.theme && <div className="eyebrow text-18" style={{ color: "var(--color-gold)" }}>{pub.theme}</div>}
          <div className="font-bold max-w-[1100px]" style={{ fontSize: (pub.question || "").length > 160 ? 34 : (pub.question || "").length > 100 ? 40 : 50, lineHeight: 1.15 }}>{pub.question}</div>
          {/* (sudden death, up to 4 teams tied: the buzzer, as the Cocktail or Dish; 5 to 8, typed: 2 Dec, the owner) */}
          {g.key === "sudden" && pub.bz?.typeBy ? <Clock deadline={pub.bz.typeBy} size={130} /> : <Clock deadline={pub.deadline} left={pub.left} timeUp={pub.timeUp} size={130} />}
          {g.key === "sudden" && pub.bz ? <BuzzLine teams={T.map((t, i) => ({ name: t.name, color: t.color, letter: LETTERS[i] }))} buzz={pub.bz.buzz} out={pub.out} what={outOf("sudden")} only={g.only} />
            : <Sent pub={pub} mascots />}
        </>)}
        {/* Guess the Airport, Guess the Map: the board or the map, the clock and the teams beside it */}
        {pub.screen === "q" && g && g.key === "airport" && <AirportTv air={pub.airport} dense={dense} clock={pub.bz?.typeBy ? <Clock deadline={pub.bz.typeBy} size={dense ? 120 : 130} /> : <Clock deadline={pub.deadline} left={pub.left} timeUp={pub.timeUp} size={dense ? 120 : 130} />}
          /* (the buzzer, 3 or 4 teams: 29 Nov, the owner) */
          sent={pub.bz ? <BuzzLine teams={T.map((t, i) => ({ name: t.name, color: t.color, letter: LETTERS[i] }))} buzz={pub.bz.buzz} by={pub.bz.by} out={pub.out} what={outOf("airport")} /> : <Sent pub={pub} mascots column={!dense} />} />}
        {pub.screen === "q" && g && g.key === "map" && <MapTv map={pub.map} clock={<Clock deadline={pub.deadline} left={pub.left} timeUp={pub.timeUp} size={120} />} sent={<Sent pub={pub} mascots column={!dense} />} />}
        {/* the Cocktail or Dish: one copy for every setup (components/DishGame.tsx): the ingredients one by one, who has answered */}
        {/* (the reveal in the question's own layout, the same piece, so only the answer comes in: 2 Dec, the owner) */}
        {(pub.screen === "q" || (pub.screen === "reveal" && R)) && g && g.key === "dish" && pub.dish && <DishTv dish={pub.dish} dense={dense} clock={pub.bz?.typeBy ? <Clock deadline={pub.bz.typeBy} size={120} /> : <Clock deadline={pub.deadline} left={pub.left} timeUp={pub.timeUp} size={120} />}
          under={pub.bz ? <BuzzLine teams={T.map((t, i) => ({ name: t.name, color: t.color, letter: LETTERS[i] }))} buzz={pub.bz.buzz} out={pub.out} what={outOf("dish")} /> : <Sent pub={pub} mascots column={!dense} />}
          rev={pub.screen === "reveal" && R ? { answer: R.answer || "", dense, k: shownTeams(pub).length,
            rows: <FlagRowsMany pub={pub} size="tv" delay={(i) => d(i * 0.08)} callsAt={answerLast(shownTeams(pub).length).calls} mascots />, head: W, headStyle: d(0.5) } : undefined} />}
        {/* Secret Stakes: the themes and who has bet; "Bets are in" while each team answers on its own phones; the reveal,
            last place first; what each team won or lost */}
        {/* (its result: the casino table, under the header, its points flying into the header's totals: components/StakesTable.tsx, 3 Dec) */}
        {g && g.key === "stakes" && pub.screen === "summary" && stakesOfMany(pub) && <StakesTableTv d={stakesOfMany(pub)!} sound={sound} />}
        {/* (Majority Rules' result: election night, under the header, its points flying into the header's totals: components/ElectionNight.tsx, 3 Dec) */}
        {g && g.key === "majority" && pub.screen === "summary" && electionOfMany(pub) && <ElectionTv d={electionOfMany(pub)!} sound={sound} />}
        {g && g.key === "stakes" && pub.stakes && ["pick", "q", "reveal"].includes(pub.screen) && (
          <StakesTv sk={pub.stakes} screen={({ pick: "stakesPick", q: "stakesQ", reveal: "stakesReveal" } as Record<string, string>)[pub.screen]}
            teams={T.map((t, i) => ({ name: t.name, color: t.color, letter: LETTERS[i] }))} sent={pub.sent}
            clock={<Clock deadline={pub.deadline} left={pub.left} timeUp={pub.timeUp} size={pub.screen === "q" ? 150 : 110} />} />)}
        {/* Russian Roulette: the barrel spins, each team's chamber lights up; at the reveal they click, the bullet last */}
        {/* Fool Me Twice: the fact while the lies are written; the answers while they pick (and say who'll fall for theirs);
            then the reveal: the truth first, then a lie at a time */}
        {/* (one copy in every setup: components/Fool.tsx, 27 Nov, the merge) */}
        {g && g.key === "fool" && pub.fool && ["q", "pick", "reveal"].includes(pub.screen) && (
          <FoolTv fool={pub.fool} step={pub.screen === "q" ? "write" : pub.screen === "pick" ? "pick" : "reveal"} teams={T.map((t) => ({ name: t.name, color: t.color }))} dense={dense}
            clock={(size) => <Clock deadline={pub.deadline} left={pub.left} timeUp={pub.timeUp} size={size} />} />)}
        {(pub.screen === "q" || pub.screen === "reveal") && g && g.key === "roulette" && pub.roulette && (
          <RouletteTv rr={pub.roulette} teams={T.map((t, i) => ({ name: t.name, color: t.color, letter: LETTERS[i] }))} sent={pub.sent} typed={R?.typed} ok={R?.ok}
            reveal={pub.screen === "reveal"} sound={sound} clock={<Clock deadline={pub.deadline} left={pub.left} timeUp={pub.timeUp} size={110} />} />)}
        {/* (Closest To Wins, Drop the Pin, Guess the Airport: one copy for every setup, components/Closest.tsx, Pin.tsx, Airport.tsx) */}
        {pub.screen === "q" && g && g.key === "closest" && <ClosestTv question={pub.question} dense={dense} clock={<Clock deadline={pub.deadline} left={pub.left} timeUp={pub.timeUp} size={dense ? 140 : 150} />} sent={<Sent pub={pub} mascots />} />}
        {pub.screen === "q" && g && g.key === "pin" && <PinTv pin={pub.pin} dense={dense} clock={<Clock deadline={pub.deadline} left={pub.left} timeUp={pub.timeUp} size={dense ? 120 : 130} />} sent={<Sent pub={pub} mascots column={!dense} />} />}
        {pub.screen === "q" && g && g.key === "majority" && pub.options && <MajorityTv question={pub.question} options={pub.options} teams={T.map((t) => ({ name: t.name, color: t.color }))}
          answered={pub.mrAnswered || []} clock={<Clock deadline={pub.deadline} left={pub.left} timeUp={pub.timeUp} size={100} />} sent={<Sent pub={pub} mascots />} />}

        {/* the reveal: the answer lands, then the calls, then who takes it */}
        {pub.screen === "reveal" && g && R && g.key === "flag" && <FlagTv flag={pub.flag} reveal dense={dense} answer={R.answer} notes={R.notes} k={shownTeams(pub).length}
          rows={<FlagRowsMany pub={pub} size="tv" delay={(i) => d(i * 0.08)} callsAt={answerLast(shownTeams(pub).length).calls} mascots />} head={W} headStyle={d(0.5)} />}
        {/* What Do You See?: the whole picture and what it is, who got it first and how fast, then every team's guess */}
        {pub.screen === "reveal" && g && R && g.key === "see" && pub.see && (() => { const who = seeWho(pub.see, T.map((t, i) => ({ name: t.name, color: t.color, letter: LETTERS[i] })), R.winners?.length); return (<>
          {/* (the picture and what it is side by side, in the middle: 12 Nov) */}
          <div className="grid items-center justify-center gap-12 w-full max-w-[1160px]" style={{ gridTemplateColumns: `${dense ? 400 : 620}px minmax(0, 520px)` }}>
            <div className="flex flex-col items-center gap-1 min-w-0"><SeePicture see={pub.see} clear w={dense ? 400 : 620} big alt={R.answer} /><SeeCredit see={pub.see} size={dense ? 13 : 14} /></div>
            <div className="flex flex-col items-center gap-3 min-w-0">
              <div className="eyebrow text-18 beat" style={{ ["--beat" as string]: answerLast(shownTeams(pub).length).board + "s" }}>It&rsquo;s</div>
              {/* (the 2-team sizes up to four teams; the fact under it: 23 Nov, the owner) */}
              <div className="ans-board display beat slam leading-none" style={{ ["--beat" as string]: 0.15 + answerLast(shownTeams(pub).length).board + "s", fontSize: (R.answer || "").length > 22 ? (dense ? 40 : 44) : (R.answer || "").length > 14 ? (dense ? 48 : 56) : dense ? 56 : 70, color: "var(--color-gold)" }}>{R.answer}</div>
              {R.notes && <div className={(dense ? "text-18" : "text-20") + " text-[var(--color-ink-2)] leading-snug text-center beat"} style={{ ["--beat" as string]: answerLast(shownTeams(pub).length).board + 0.35 + "s" }}>{wholeSentences(R.notes, 120)}</div>}
              <div className="display text-36 beat" style={{ ...QUICK, ...d(answerLast(shownTeams(pub).length).head), color: who.color }}>{who.text}</div>
            </div>
          </div>
          <FlagRowsMany pub={pub} size="tv" delay={(i) => d(i * 0.08)} callsAt={answerLast(shownTeams(pub).length).calls} mascots />
        </>); })()}
        {/* a typed answer's reveal (question rounds, airports, maps, Don't Say the Same, the Cocktail or Dish): what was
            asked, small; the answer slams in; every team's answer and its call; who takes it */}
        {pub.screen === "reveal" && g && R && g.key === "airport" && <AirportRevealTv air={pub.airport} answer={R.answer || ""} notes={R.notes} dense={dense} k={shownTeams(pub).length}
          rows={<FlagRowsMany pub={pub} size="tv" delay={(i) => d(i * 0.08)} callsAt={answerLast(shownTeams(pub).length).calls + 0.6} mascots />} head={W} headStyle={d(0.5)} />}
        {pub.screen === "reveal" && g && R && g.key === "map" && <MapRevealTv map={pub.map} answer={R.answer || ""} notes={R.notes} dense={dense} k={shownTeams(pub).length}
          rows={<FlagRowsMany pub={pub} size="tv" delay={(i) => d(i * 0.08)} callsAt={answerLast(shownTeams(pub).length).calls} mascots />} head={W} headStyle={d(0.5)} />}
        {pub.screen === "reveal" && g && R && g.key === "say" && <SayRevealTv question={pub.question || undefined} answer={R.answer || ""} dense={dense} k={shownTeams(pub).length}
          rows={<FlagRowsMany pub={pub} size="tv" delay={(i) => d(i * 0.08)} callsAt={answerLast(shownTeams(pub).length).calls} mascots />} head={W} headStyle={d(0.5)} />}
        {pub.screen === "reveal" && g && R && g.key === "comeback" && <ComebackRevealTv question={pub.question} answer={R.answer || ""} notes={R.notes} dense={dense} k={shownTeams(pub).length}
          rows={<FlagRowsMany pub={pub} size="tv" delay={(i) => d(i * 0.08)} callsAt={answerLast(shownTeams(pub).length).calls} mascots />} head={W} />}
        {pub.screen === "reveal" && g && R && ["quiz", "sudden"].includes(g.key) && (<>
          {pub.question ? <div className="text-22 text-[var(--color-ink-2)] max-w-[1000px] leading-snug clamp2">{pub.question}</div> : null}
          {/* (the teams' answers first, then the answer, then the stamps: components/TeamCalls answerLast, 28 Nov) */}
          <div className="ans-board display beat slam leading-none max-w-[1160px]" style={{ ["--beat" as string]: 0.15 + answerLast(shownTeams(pub).length).board + "s", fontSize: (R.answer || "").length > 34 ? (dense ? 40 : 44) : (R.answer || "").length > 24 ? (dense ? 44 : 56) : dense ? 64 : 80, color: "var(--color-gold)" }}>{R.answer}</div>
          {R.notes && <div className="text-20 text-[var(--color-ink-2)] max-w-[1000px] leading-snug beat" style={{ ...QUICK, ...d(answerLast(shownTeams(pub).length).board + 0.2) }}>{wholeSentences(R.notes)}</div>}
          <FlagRowsMany pub={pub} size="tv" delay={(i) => d(i * 0.08)} callsAt={answerLast(shownTeams(pub).length).calls} mascots />
          <div className="display text-44 beat" style={{ ...QUICK, ...d(answerLast(shownTeams(pub).length).head), color: W.color }}>{W.text}</div>
        </>)}
        {pub.screen === "reveal" && g && R && g.key === "closest" && <ClosestRevealTv question={pub.question} answer={Number(R.answer)} notes={R.notes} dense={dense} head={W} headStyle={d(0.6)}
          ruler={T.map((t, i) => ({ name: t.name, color: t.color, letter: LETTERS[i], guess: R.nums?.[i] ?? null, win: R.winners.includes(i), pts: R.pts?.[i] }))} />}
        {pub.screen === "reveal" && g && R && g.key === "pin" && R.at && <PinRevealTv dense={dense} name={R.answer} place={R.place} head={W}
          marks={[{ at: R.at, kind: "truth", color: "#F5C518", label: R.answer },
            ...T.map((t, i) => (R.pins?.[i] ? { at: R.pins[i]!, kind: "pin" as const, color: t.color, ...(T.length > 4 ? { label: showKm(R.off?.[i] ?? 0), letter: LETTERS[i] } : { label: `${t.name.replace(/[⁨⁩]/g, "")} · ${showKm(R.off?.[i] ?? 0)}` }) } : null)).filter((x): x is NonNullable<typeof x> => !!x)]}
          rows={<RowsMany pub={pub} order={byDistance(pub)} right={(t) => kmOf(pub, t)} size="tv" pts={R.pts} />} />}
        {pub.screen === "reveal" && g && R && g.key === "majority" && R.counts && <MajorityRevealTv question={pub.question} options={pub.options || []} answer={R.answer || ""} notes={R.notes}
          teams={T.map((t) => ({ name: t.name, color: t.color }))} byTeam={R.byTeam} counts={R.counts} right={R.right || []} of={R.of || []} fire={pub.mrFire} />}

        {/* a game's result: the board, and who it pays */}
        {/* (Russian Roulette's result: High Noon, under the header, its points flying into the header's totals: components/HighNoon.tsx, 3 Dec) */}
        {pub.screen === "summary" && g && g.key === "roulette" && highNoonOfMany(pub) && <HighNoonTv d={highNoonOfMany(pub)!} sound={sound} />}
        {/* (Standard Trivia's result: the game-show studio, under the header, its points flying into the header's totals:
            components/QuizShow.tsx, 3 Dec) */}
        {g && g.key === "quiz" && pub.screen === "summary" && quizOfMany(pub) && <QuizShowTv d={quizOfMany(pub)!} sound={sound} />}
        {pub.screen === "summary" && g && g.key !== "stakes" && g.key !== "quiz" && g.key !== "majority" && !(g.key === "roulette" && highNoonOfMany(pub)) && pub.summary && (<>
          {/* five teams or more with the bars: a size smaller, so it all sits under the tracker */}
          {/* (one size for every game's result, every setup: 44, as with 2 teams: 23 Nov, the owner) */}
          <div className={"display leading-none slam " + (dense ? "text-40" : "text-44")} style={{ color: "var(--color-gold)" }}>{g.title}</div>
          {/* each game's points in a look of its own, never the totals' row (the owner, 30 Oct) */}
          {g.key === "see" && galleryOfMany(pub) ? <GalleryNightTv d={galleryOfMany(pub)!} sound={sound} />   /* (What Do You See?: opening night at the gallery, components/GalleryNight.tsx, 3 Dec) */
            : g.key === "see" ? <PilesMany pub={pub} />
            /* (Guess the Flag: medal night, under the header while the result is up: components/FlagNight.tsx, 3 Dec) */
            : g.key === "flag" && flagOfMany(pub) ? <FlagNightTv d={flagOfMany(pub)!} sound={sound} />
            : g.key === "closest" && closestOfMany(pub) ? <DartsPubTv d={closestOfMany(pub)!} sound={sound} />   /* (Closest To Wins: the darts pub, components/DartsPub.tsx, 3 Dec) */
            : g.key === "closest" ? <Ruler ans={0} scale teams={T.map((t, i) => ({ name: t.name, color: t.color, letter: LETTERS[i], guess: pub.summary!.pts[i], win: pub.summary!.places[i] === 1 && pub.summary!.award[i] > 0, pts: pub.summary!.award[i] }))} />
            : g.key === "pin" && pinOfMany(pub) ? <PinNightTv d={pinOfMany(pub)!} sound={sound} />   /* (Drop the Pin: the skydive, components/PinNight.tsx, 3 Dec) */
            : g.key === "pin" ? <DartboardMany pub={pub} />
            : g.key === "map" && mapOfMany(pub) ? <MapNightTv d={mapOfMany(pub)!} sound={sound} />   /* (Guess the Map: the expedition map, components/MapNight.tsx, 4 Dec) */
            : g.key === "map" ? <PinsMapMany pub={pub} map={<PinMap marks={[]} interactive={false} height="100%" label="The world" bare />} />
            : g.key === "airport" && airportOfMany(pub) ? <AirportNightTv d={airportOfMany(pub)!} sound={sound} />   /* (Guess the Airport: the departures hall, components/AirportNight.tsx, 3 Dec) */
            : g.key === "airport" ? <FlapsMany pub={pub} />
            /* (the Cocktail or Dish: the cocktail bar, over the whole screen while the result is up: components/DishBar.tsx, 2 Dec) */
            : g.key === "dish" && dishOfMany(pub) ? <DishBarTv d={dishOfMany(pub)!} sound={sound} />
            : g.key === "dish" ? <GlassesMany pub={pub} sound={sound} />
            : g.key === "say" && fortuneOfMany(pub) ? <FortuneTentTv d={fortuneOfMany(pub)!} sound={sound} />   /* (Don't Say the Same as Me: the fortune teller's tent, components/FortuneTent.tsx, 4 Dec) */
            : g.key === "say" ? (pub.summary.words ? <WordsMany pub={pub} /> : <BubblesMany pub={pub} />)
            : g.key === "comeback" && pub.comeback ? <ComebackResult teams={T.map((t) => ({ name: t.name, color: t.color }))} c={pub.comeback} tv />
            /* Fool Me Twice: the lie detector, and its four awards (16 Nov, the owner's pick) */
            /* (now the interrogation room, under the header while the result is up: components/Interrogation.tsx, 3 Dec) */
            : g.key === "fool" && foolOfMany(pub) ? <InterrogationTv d={foolOfMany(pub)!} sound={sound} />
            : g.key === "fool" && pub.summary.fool ? <FoolResult teams={T.map((t) => ({ name: t.name, color: t.color }))} sum={pub.summary.fool} pts={pub.summary.pts} places={pub.summary.places} award={pub.summary.award} />
            : <BarsMany pub={pub} />}
          {/* the line comes once the last team (the winner) is in */}
          <div className={"rv display " + (dense ? "text-44" : "text-52")} style={{ color: paid(pub).color, animationDelay: resultDone(pub) + "s" }}>{paid(pub).text}</div>
          {pub.summary.line && <div className="rv text-18 max-w-[900px] truncate" style={{ color: "var(--color-gold)", animationDelay: resultDone(pub) + 0.2 + "s" }}><bdi>{pub.summary.line}</bdi></div>}
        </>)}

        {/* the end: "The winner", a beat, then the name slams down with a flash and a shockwave, and the confetti
            bursts; then the standings come up under it */}
        {pub.screen === "final" && fs && <FinalShowTv teams={T.map((t) => ({ name: t.name, score: t.score, color: t.color }))} order={fsOrder} />}
        {pub.screen === "final" && pub.final && (!fs || recap) && (() => {
          const tops = pub.final!.order.filter((x) => x.place === 1).map((x) => x.team), c = tops.length === 1 ? T[tops[0]].color : "var(--color-gold)";
          const name = tops.map((t) => T[t].name).join(" & ");
          return (<>
            {!afterFs && <WinSign color={c} eyebrow={tops.length > 1 ? "Tied at the top" : "The winner"} tag={tops.length > 1 ? "Tied at the top" : "Tonight\u2019s winner"} recap={!!recap} label={name} lift><bdi>{name}</bdi></WinSign>}
            {/* the recap: the night drawn across the whole screen, the award cards under it (the owner, 30 Oct: no
                nutshell, it crowded the chart) */}
            {recap && (<>
              <div className="flex justify-center w-full enter" style={{ position: "relative", zIndex: 60 }}>
                {pub.final!.log.length > 2 ? <NightChartMany pub={pub} /> : <BoardMany pub={pub} cols={finalCols(pub)} size="tv" label="Final standings" />}
              </div>
              {/* (solid cards: the confetti behind them stays behind them) */}
              {pub.final!.awards.length > 0 && <AwardShelf awards={pub.final!.awards} color={(t) => T[t].color} />}
            </>)}
          </>); })()}
      </FitBody>

      {/* between questions: a soft glow in the leader's colour; it fades out when a question comes up */}
      <div className="tv-glow" style={{ ["--c" as string]: lead != null ? T[lead].color : "transparent", opacity: lead != null && pub.screen !== "q" ? 1 : 0 }} aria-hidden />
      {/* the strip along the bottom, kept clear of the screen's content: news, and who taps Next, small, on the right */}
      <div className="tv-foot" role="status" aria-live="polite">
        {toastOn && <span key={pub.toast!.id} className="tv-note enter">{pub.toast!.text}</span>}
        {/* the host gone quiet (8 Nov): the night waits; anyone can take over on their phone */}
        {pub.hostGone && <HostGoneTv info={pub.hostGone} />}
        {/* a captain's contest, open: the host decides (8 Nov) */}
        {pub.screen === "reveal" && pub.contest ? <span className="next-hint"><b style={{ color: T[pub.contest.by].color }}><bdi>{T[pub.contest.by].name}</bdi></b> contest {pub.contest.t !== pub.contest.by ? <><b style={{ color: T[pub.contest.t].color }}><bdi>{T[pub.contest.t].name}</bdi></b>{possEnd(T[pub.contest.t].name)} </> : "their "}call. The host decides.</span>
          /* (the host, not their name: 22 Nov, the owner, every setup) */
          : next && <span className="next-hint">Waiting for <b>the host</b> to tap {next}</span>}
      </div>
    </div>
    </OpeningHold.Provider>);
}

/* sudden death: the fastest right answer, the night's winner */
/* every team: locked in, or still thinking (the two-team "Team A: thinking…", for N teams: a row that wraps, or a
   column); in sudden death only the teams tied at the top */
/* who has answered, and each team's call at the reveal: one copy for every setup (components/TeamCalls.tsx); here,
   which teams are in this question (sudden death's tied ones, the comeback's still in it) and this setup's words */
const shownTeams = (pub: PubMany) => pub.teams.map((t, i) => ({ i, name: t.name, color: t.color })).filter((t) => (!pub.game?.only || pub.game.only.includes(t.i)) && !pub.comeback?.out[t.i]);
function Sent({ pub, column, mascots, roomy }: { pub: PubMany; column?: boolean; mascots?: boolean; roomy?: boolean }) {
  const pin = pub.game?.key === "pin", mr = pub.game?.key === "majority";
  /* (a wrong guess in the Cocktail or Dish reads "locked in" too: who got it shows at the reveal, the owner, 2 Nov) */
  return <SentLine teams={shownTeams(pub)} sent={(i) => !!pub.sent[i]} column={column} on={pin ? "pin in" : "locked in"} off={pin ? "placing…" : mr ? "answering…" : "thinking…"} mascots={mascots} roomy={roomy} />;
}
function FlagRowsMany({ pub, size, delay, callsAt, mascots }: { pub: PubMany; size: "tv" | "phone"; delay?: (i: number) => React.CSSProperties; callsAt?: number; mascots?: boolean }) {
  const R = pub.reveal!, say = pub.game?.key === "say";
  return <TeamCalls teams={shownTeams(pub)} size={size} delay={delay} callsAt={callsAt} ok={(i) => R.ok?.[i]} typed={(i) => R.typed?.[i]} pts={(i) => R.pts?.[i]} places={(i) => (say ? null : R.places?.[i])}
    word={say ? (i) => sayWord(R.ok?.[i], R.typed?.[i], R.why?.[i]) : undefined} mascots={mascots} aloud={(i) => pub.heard?.[i] === false} />;
}

/* a game's name in lines that fit its stretch of the chart (a capital about 0.7 of the size wide, with the spacing) */
const wrap = (label: string, w: number, size: number) => { const fit = Math.max(4, Math.floor((w - 6) / (size * 0.72))), out: string[] = [];
  for (const word of label.toUpperCase().split(" ")) { const l = out[out.length - 1]; if (l != null && (l + " " + word).length <= fit) out[out.length - 1] = l + " " + word; else out.push(word); }
  return out.slice(0, 3); };
/* (a long night: a game's stretch is narrower than its longest word, and the names ran into each other. From 12 games
   they sit on two rows, every other one lower, so each has twice the room: 26 Nov, the owner) */
const STAGGER_FROM = 12;
/* the night, drawn (the two-team NightChart, for N teams), the whole width of the screen: every team's score after
   each game, drawing itself across, the games named along the bottom; each line ends on the team's place and score,
   the labels kept apart so none sits on another */
function NightChartMany({ pub }: { pub: PubMany }) {
  const two = pub.final!.games.length >= STAGGER_FROM;
  const L = pub.final!.log, T = pub.teams, W = 890, n = L.length, H = two ? 325 : n > 6 ? 284 : 270, PAD = 16, B = H - (two ? 89 : n > 6 ? 48 : 30), max = Math.max(1, ...L.flat());
  const x = (i: number) => (i / (n - 1)) * W, y = (v: number) => B - (v / max) * (B - PAD);
  const place = Object.fromEntries(pub.final!.order.map((o) => [o.team, o.place]));
  /* the labels: in score order, each at least 22 apart, kept inside the chart */
  const lab = T.map((_, t) => t).sort((a, b) => T[b].score - T[a].score || a - b), at: Record<number, number> = {};
  let last = -Infinity; for (const t of lab) { const v = Math.max(y(L[n - 1][t]), last + 22); at[t] = v; last = v; }
  const over = last - (B + 6); if (over > 0) for (const t of lab) at[t] -= over;
  /* (the labels' room, measured: the chart as wide as it is drawn, so it sits centred: components/chartRoom.ts) */
  const label = (t: number) => `${place[t]}. ${T[t].name.length > 22 ? T[t].name.slice(0, 21) + "…" : T[t].name}  ${T[t].score}`;
  const [labRef, labW] = useLabelRoom(lab.map(label)), VW = W + 20 + labW + 4;
  return (
    <svg className="night-chart shrink-0" viewBox={`0 0 ${VW} ${H}`} width={VW} height={H} aria-label={"The scores through the night: " + lab.map((t) => `${T[t].name} ${T[t].score}`).join(", ")}>
      <line x1={0} y1={B} x2={W} y2={B} stroke="rgba(255,255,255,.14)" strokeWidth={2} />
      {L.map((_, i) => i > 0 && <line key={i} x1={x(i)} y1={PAD} x2={x(i)} y2={B} stroke="rgba(255,255,255,.06)" strokeWidth={1} />)}
      {/* each game under its own stretch of the chart, on as many lines as it needs to fit (up to three) */}
      {pub.final!.games.map((gm, i) => { const w = x(i + 1) - x(i), cx = (x(i) + x(i + 1)) / 2, low = two && i % 2 === 1, L2 = wrap(gm, two ? 2 * w - 8 : w, n > 6 ? 12 : 14); return (
        /* (the first one starts at the chart's edge on two rows: centred on its narrow stretch it ran off the left) */
        <text key={"g" + i} x={two && i === 0 ? 0 : cx} y={B + 18 + (low ? 43 : 0)} textAnchor={two && i === 0 ? "start" : "middle"} fill="rgba(185,192,222,.75)" fontSize={n > 6 ? 12 : 14} fontWeight={700} letterSpacing=".1em">
          {L2.map((l, j) => <tspan key={j} x={two && i === 0 ? 0 : cx} dy={j ? (n > 6 ? 13 : 15) : 0}>{l}</tspan>)}</text>); })}
      {T.map((t, i) => <polyline key={i} points={L.map((row, j) => `${x(j).toFixed(1)},${y(row[i]).toFixed(1)}`).join(" ")} fill="none" stroke={t.color} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round" pathLength={1} className="chart-line" style={{ animationDelay: i * 0.12 + "s" }} />)}
      <g ref={labRef}>{lab.map((t) => (
        <g key={"l" + t}>
          <line x1={W} y1={y(L[n - 1][t])} x2={W + 14} y2={at[t]} stroke={T[t].color} strokeWidth={1.5} opacity={0.6} />
          <text x={W + 20} y={at[t] + 6} fill={T[t].color} fontSize={17} fontWeight={800}>{label(t)}</text>
        </g>))}</g>
    </svg>);
}
