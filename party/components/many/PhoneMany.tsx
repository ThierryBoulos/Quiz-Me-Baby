"use client";
/* MANY TEAMS: the phones, laid out as the two-team phones are (components/PhoneGame.tsx): the host's answer
   card on top and one main button docked at the bottom; a captain's answer box, the pin map, the four answers
   of Majority Rules; a result as a headline, then the rows. No score strip: the scores sit behind the Scores
   button in the header, and the tracker lights your team. */
import { motionOff } from "../Marquee";
import { useEffect, useState, type ReactNode } from "react";
import { Clock } from "../Clock";
import { Board, FlagImg, RulingPicker } from "../GameParts";
import { WrongAloud } from "../TeamCalls";
import { MapView } from "../MapView";
import { PinMap } from "../PinMap";
import { sendAction, sendDraft, sb } from "@/lib/supabase";
import { poss, possEnd, showKm, showNum, type LatLon } from "@/lib/game";
import { QMB } from "@/lib/engine";
import type { Member } from "@/lib/room";
import type { PubMany, SecretMany } from "@/lib/many/view";
import { LETTERS, typedKey } from "@/lib/many/logic";
import { BuzzPad, buzzHand, Line, noCopy, PinBeside, ScoreSheet, SeeAsk, SuggestBox } from "../PhoneBits";
import { useNoPaste, useSuggestions } from "../PhoneGame";
import { ToSide, useSideways } from "../Side";
import { ING_ROW_PH } from "../DishGame";
import { Dot, IntroMany, paid, pct, place, resultDone, splitIng, takes } from "./PartsMany";
import { ComebackIntro, ComebackResult, ComebackStatus } from "../Comeback";
import { CB_OUT, CB_TOP_CAP, CB_TOP_PLAYER, cbSumPill, cbTopWatch, cbYouPill, listNames } from "@/lib/comeback";
import { useRevealHold, WatchTv } from "../WatchTv";
import { useNoTv } from "../NoTv";
import { Rating } from "../Poster";
import { WhoAnswered } from "../WhoAnswered";
import { AirportFact } from "../Airport";
import { ClosestAnswer } from "../Closest";
import { FlagAnswer } from "../Flag";
import { PinAnswer } from "../Pin";
import { HostAnswerCard, HostAnswersCard } from "../HostAnswer";
import { AIRPORT } from "@/lib/minis/airport";
import { MAP } from "@/lib/minis/map";
import { MapAnswer } from "../MapGame";
import { HostCalls } from "../HostCalls";
import { SAY } from "@/lib/minis/say";
import { DISH } from "@/lib/minis/dish";
import { MAJ } from "@/lib/minis/majority";
import { RR_TOP_CAP, rrRowSub } from "@/lib/roulette";
import { FOOL } from "@/lib/minis/fool";
import { MajorityPad as MajorityPadAll, MajorityRevealPhone, MajorityStart, WhoPlaysDuring, WhoPlaysPhone, WhoSaidWhat } from "../MajorityGame";
import { sayWord } from "../SayGame";
import { CLOSEST } from "@/lib/minis/closest";
import { FLAG } from "@/lib/minis/flag";
import { PIN } from "@/lib/minis/pin";
import { AnswerLine, AwardList, Pts, ResultTable, TitleLine, WinnerCard, YouPill, type RRow, type Tone } from "../ResultTable";
import { RrPhone, RrPhoneReveal, rrLevelWord, rrPill, SPINNING, useSpinTap, useSpun } from "../Roulette";
import { SkSub, StakesBet, StakesHostBets, StakesPhone } from "../Stakes";
import { FoolFact, FoolHostCard, FoolOptions, FoolPredict, FoolRevealAll, FoolStatus, foolAwardList, foolVotes, ownIndex } from "../Fool";
import { FOOL_MAX } from "@/lib/fool";
import { SeeCredit, SeePicture, SeeTicks, seeWho } from "../See";
import { HEARD_HOST, outOf } from "@/lib/see";
import { SK_TOP_CAP, SK_TOP_PLAYER, SK_TOP_REVEAL, skBetLine, skLevelWord, skRevealPill, skSumPill } from "@/lib/stakes";
import { WaitMascot } from "../PhoneMascot";
import { GameEndReact } from "../Reactions";
import { LeaderboardPhone, useLeaderboard } from "../Leaderboard";
import { LastRoundPhoneShow, useLastRound } from "../LastRound";
import { OpeningHold } from "../Opening";
import { lastGameM, lastId } from "@/lib/lastRound";
import { LOSERS_SCREENS, LosersPhone } from "../LosersPick";
import { FinalShowPhone, useFinalShow } from "../FinalShow";
import { StandoffPhoneShow, useStandoff } from "../Standoff";
import { DishBarPhone, dishOfMany, useDishBarShow, useDishNextHold } from "../DishBar";
import { StakesTablePhone, stakesOfMany, useStakesNextHold, useStakesTableShow } from "../StakesTable";
import { FlagNightPhone, flagOfMany, useFlagNextHold, useFlagNightShow } from "../FlagNight";
import { AirportNightPhone, airportOfMany, useAirportNextHold, useAirportNightShow } from "../AirportNight";
import { GalleryNightPhone, galleryOfMany, useGalleryNextHold, useGalleryNightShow } from "../GalleryNight";
import { PinNightPhone, pinOfMany, usePinNextHold, usePinNightShow } from "../PinNight";
import { MapNightPhone, mapOfMany, useMapNextHold, useMapNightShow } from "../MapNight";
import { FortuneTentPhone, fortuneOfMany, useFortuneNextHold, useFortuneShow } from "../FortuneTent";
import { DartsPubPhone, closestOfMany, useDartsNextHold, useDartsPubShow } from "../DartsPub";
import { InterrogationPhone, foolOfMany, useInterrogationNextHold, useInterrogationShow } from "../Interrogation";
import { HighNoonPhone, highNoonOfMany, useHighNoonNextHold, useHighNoonShow } from "../HighNoon";
import { QuizShowPhone, quizOfMany, useQuizNextHold, useQuizShow } from "../QuizShow";
import { ElectionPhone, electionOfMany, useElectionNextHold, useElectionShow } from "../ElectionNight";
import { PhoneMomentsMany, PhonePeeks } from "../PhoneStage";
import { AwardShelf } from "../AwardShelf";
import { reactScreenMany } from "@/lib/react";
import { SHOW_WAIT } from "@/lib/showHold";

/* the host's answer card: read straight from the secrets row (only the TV and the host can) */
/* (only the one for this very question: the TV writes the screen first and the answer just after, so a read in between
   brought the last question's answer for a second or more; it asks again until they match. The 4 Nov audit, 1.12) */
function useSecretMany(code: string, on: boolean, step: number, again = "") {
  const [s, setS] = useState<SecretMany>({});
  useEffect(() => {
    if (!on) return;
    let live = true, n = 0, t: ReturnType<typeof setTimeout> | undefined;
    const pull = () => void sb().from("secrets").select("data").eq("room", code).maybeSingle().then(({ data }) => {
      if (!live) return;
      const d = (data?.data || {}) as SecretMany;
      if (d.step === step || d.step == null) { setS(d); return; }
      if (++n < 12) t = setTimeout(pull, Math.min(3000, 400 * n));
    }, () => { if (live && ++n < 12) t = setTimeout(pull, 1500); });
    pull();
    return () => { live = false; clearTimeout(t); };
  }, [code, on, step, again]);
  return s.step == null || s.step === step ? s : {};
}

/* Contesting a call on the reveal (8 Nov, the owner: the same as with two teams, the host decides). A captain: their own
   team's WRONG, or another team's RIGHT, once each. The host: Agree or No. Everyone else: who contests, and that the host decides */
function ContestMany({ pub, mine, host, busy, act }: { pub: PubMany; mine: number | null; host: boolean; busy: boolean; act: (move: Record<string, unknown>) => void }) {
  const R = pub.reveal, T = pub.teams, K = pub.contest, g = pub.game;
  if (!R || !g || !typedKey(g.key)) return null;
  const say = g.key === "say", word = (ok: boolean) => (say ? (ok ? "scores" : "doesn't score") : ok ? "RIGHT" : "WRONG");
  const nm = (t: number) => <b style={{ color: T[t].color }}><bdi>{T[t].name}</bdi></b>;
  if (K) return host ? (
    <div className="card flex flex-col gap-2 text-center" role="alert">
      <div className="text-14">{nm(K.by)} say {K.t !== K.by ? <>{nm(K.t)}{possEnd(T[K.t].name)} </> : null}&ldquo;<bdi>{K.text}</bdi>&rdquo; {say ? (K.ok ? "shouldn't score" : "should score") : <>was <b>{word(!K.ok)}</b></>}. Your call.</div>
      <div className="flex gap-2 justify-center">
        <button className="btn btn-sm" disabled={busy} onClick={() => act({ type: "m/contestOk", v: true })}>{say ? (K.ok ? "Make it not score" : "Make it score") : `Make it ${word(!K.ok)}`}</button>
        <button className="btn btn-sm btn-ghost" disabled={busy} onClick={() => act({ type: "m/contestOk", v: false })}>{say ? "Keep the call" : `Keep ${word(K.ok)}`}</button>
      </div>
    </div>)
    : <Line>{nm(K.by)} contest {K.t !== K.by ? <>{nm(K.t)}{possEnd(T[K.t].name)}</> : "their"} &ldquo;<bdi>{K.text}</bdi>&rdquo;. The host decides.</Line>;
  if (host || mine == null) return null;
  const can = T.map((_, t) => t).filter((t) => R.typed?.[t] != null && !(pub.contested || []).includes(t) && (t === mine ? !R.ok?.[t] : !!R.ok?.[t]));
  if (!can.length) return null;
  return (
    <div className="card flex flex-col gap-2 !p-3">
      <div className="eyebrow">Think a call is wrong? The host decides</div>
      {can.map((t) => (
        <div key={t} className="flex items-center gap-3">
          <div className="flex-1 min-w-0 text-15 leading-snug break-words">{nm(t)}: &ldquo;<bdi>{R.typed?.[t]}</bdi>&rdquo; <span className="text-[var(--color-ink-3)]">{word(!!R.ok?.[t])}</span></div>
          <button className="btn btn-sm shrink-0" disabled={busy} onClick={() => act({ type: "m/contest", t })}>Contest</button>
        </div>))}
    </div>);
}

/* the host's Adjust the scores, in the teams sheet (8 Nov, the owner: as with two teams): every team's total, an
   "Are you sure?", and the TV and every phone show the new scores at once */
export function ScoreFixMany({ pub, code, trigger }: { pub: PubMany; code: string; trigger?: (open: () => void) => ReactNode }) {
  const noTv = useNoTv(), T = pub.teams;
  const [busy, setBusy] = useState(false), [err, setErr] = useState<string | null>(null);
  /* (the sheet: components/PhoneBits.tsx, every setup) */
  return <ScoreSheet trigger={trigger} teams={T} busy={busy} err={err} about={<>Only if something went wrong. {noTv ? "Every phone shows" : "The TV and every phone show"} the new scores at once.</>}
    save={(v, close) => {
      const what = T.map((t, i) => (v[i] !== t.score ? `${t.name}: ${t.score} → ${v[i]}` : null)).filter(Boolean).join(". ");
      if (!window.confirm(`Are you sure? ${what}.`)) return;
      setBusy(true); setErr(null);
      void sendAction(code, "judge", { move: { type: "m/setScores", scores: v }, step: pub.step }).then(() => close())
        .catch(() => setErr(noTv ? "That didn't go through. Try again." : "That didn't reach the TV. Try again.")).finally(() => setBusy(false));
    }} />;
}

/* the line at the top of a captain's phone on a question, the 2-team words (PhoneGame's status) */
const TOP_CAP: Record<string, string> = { roulette: RR_TOP_CAP, stakes: SK_TOP_CAP, flag: FLAG.topCaptain, closest: CLOSEST.topCaptain, pin: PIN.topCaptain, airport: AIRPORT.topCaptain, map: MAP.topCaptain, say: SAY.topCaptain, dish: DISH.topCaptain };
/* (the buzzer, up to 4 teams: its own captain's line) */
const TOP_CAP_BZ: Record<string, string> = { airport: AIRPORT.topCaptainBuzz, dish: DISH.topCaptainTwo };
/* (the room's reactions on a game's result, under everything: components/Reactions.tsx) */
/* the winner's moment, with no TV, on every phone (components/FinalShow.tsx); tied at the top: as before */
function FinalMany({ pub, code }: { pub: PubMany; code: string }) {
  const noTv = useNoTv(), order = pub.final ? [...pub.final.order].sort((a, b) => a.place - b.place) : [];
  const on = useFinalShow(`${code}:${pub.step}`, noTv && pub.screen === "final" && order.filter((o) => o.place === 1).length === 1);
  if (!on) return null;
  return <FinalShowPhone teams={pub.teams.map((t) => ({ name: t.name, score: t.score, color: t.color }))} order={order} />;
}
/* sudden death's standoff, with no TV, on every phone, once, before the card, after the leaderboard (components/Standoff.tsx) */
function SuddenMany({ pub, code, wait }: { pub: PubMany; code: string; wait: boolean }) {
  const noTv = useNoTv(), g = pub.game, tied = g?.key === "sudden" ? g.only ?? [] : [];
  const on = useStandoff(code + ":sdm", noTv && pub.screen === "intro" && g?.key === "sudden" && tied.length > 1 && !pub.intro && !wait);
  return on ? <StandoffPhoneShow teams={pub.teams.map((t) => ({ name: t.name, color: t.color, score: t.score }))} tied={tied} /> : null;
}
/* the Cocktail or Dish's result, with no TV, on every phone, the whole screen (components/DishBar.tsx, 2 Dec) */
function DishMany({ pub, code, me }: { pub: PubMany; code: string; me: number | null }) {
  const noTv = useNoTv(), d = noTv ? dishOfMany(pub) : null;
  const s = useDishBarShow(`${code}:${pub.step}`, !!d && !pub.paused, d);
  return s.show && d ? <DishBarPhone d={d} me={me} hold={s.again} /> : null;
}
/* Secret Stakes' result, with no TV, on every phone, under the phone's header (components/StakesTable.tsx, 3 Dec) */
function StakesMany({ pub, code }: { pub: PubMany; code: string }) {
  const noTv = useNoTv(), d = noTv ? stakesOfMany(pub) : null;
  const s = useStakesTableShow(`${code}:${pub.step}`, !!d && !pub.paused, d);
  return s.show && d ? <StakesTablePhone d={d} hold={s.again} /> : null;
}
/* Guess the Flag's result, medal night, with no TV, on every phone, under the phone's header (components/FlagNight.tsx, 3 Dec) */
function FlagMany({ pub, code }: { pub: PubMany; code: string }) {
  const noTv = useNoTv(), d = noTv ? flagOfMany(pub) : null;
  const s = useFlagNightShow(`${code}:${pub.step}`, !!d && !pub.paused, d);
  return s.show && d ? <FlagNightPhone d={d} hold={s.again} /> : null;
}
/* Guess the Airport's result, the departures hall, with no TV, on every phone, under the phone's header (components/AirportNight.tsx, 3 Dec) */
/* What Do You See?'s result, opening night at the gallery, with no TV, on every phone, under the phone's header (components/GalleryNight.tsx, 3 Dec) */
/* Closest To Wins' result, the darts pub, with no TV, on every phone, under the phone's header (components/DartsPub.tsx, 3 Dec) */
function ClosestMany({ pub, code }: { pub: PubMany; code: string }) {
  const noTv = useNoTv(), d = noTv ? closestOfMany(pub) : null;
  const s = useDartsPubShow(`${code}:${pub.step}`, !!d && !pub.paused, d);
  return s.show && d ? <DartsPubPhone d={d} hold={s.again} /> : null;
}
/* Fool Me Twice's result, the interrogation room, with no TV, on every phone, under the phone's header (components/Interrogation.tsx, 3 Dec) */
function FoolMany({ pub, code }: { pub: PubMany; code: string }) {
  const noTv = useNoTv(), d = noTv ? foolOfMany(pub) : null;
  const s = useInterrogationShow(`${code}:${pub.step}`, !!d && !pub.paused, d);
  return s.show && d ? <InterrogationPhone d={d} hold={s.again} /> : null;
}
/* Drop the Pin's result, the skydive, with no TV, on every phone, under the phone's header (components/PinNight.tsx, 3 Dec) */
function PinMany({ pub, code }: { pub: PubMany; code: string }) {
  const noTv = useNoTv(), d = noTv ? pinOfMany(pub) : null;
  const s = usePinNightShow(`${code}:${pub.step}`, !!d && !pub.paused, d);
  return s.show && d ? <PinNightPhone d={d} hold={s.again} /> : null;
}
/* Don't Say the Same as Me's result, the fortune teller's tent, with no TV, on every phone, under the phone's header (components/FortuneTent.tsx, 4 Dec) */
function SayMany({ pub, code }: { pub: PubMany; code: string }) {
  const noTv = useNoTv(), d = noTv ? fortuneOfMany(pub) : null;
  const s = useFortuneShow(`${code}:${pub.step}`, !!d && !pub.paused, d);
  return s.show && d ? <FortuneTentPhone d={d} hold={s.again} /> : null;
}
/* Guess the Map's result, the expedition map, with no TV, on every phone, under the phone's header (components/MapNight.tsx, 4 Dec) */
function MapMany({ pub, code }: { pub: PubMany; code: string }) {
  const noTv = useNoTv(), d = noTv ? mapOfMany(pub) : null;
  const s = useMapNightShow(`${code}:${pub.step}`, !!d && !pub.paused, d);
  return s.show && d ? <MapNightPhone d={d} hold={s.again} /> : null;
}
function SeeMany({ pub, code }: { pub: PubMany; code: string }) {
  const noTv = useNoTv(), d = noTv ? galleryOfMany(pub) : null;
  const s = useGalleryNightShow(`${code}:${pub.step}`, !!d && !pub.paused, d);
  return s.show && d ? <GalleryNightPhone d={d} hold={s.again} /> : null;
}
function AirportMany({ pub, code }: { pub: PubMany; code: string }) {
  const noTv = useNoTv(), d = noTv ? airportOfMany(pub) : null;
  const s = useAirportNightShow(`${code}:${pub.step}`, !!d && !pub.paused, d);
  return s.show && d ? <AirportNightPhone d={d} hold={s.again} /> : null;
}
/* Russian Roulette's result, High Noon, with no TV, on every phone, under the phone's header (components/HighNoon.tsx, 3 Dec) */
function RouletteMany({ pub, code }: { pub: PubMany; code: string }) {
  const noTv = useNoTv(), d = noTv ? highNoonOfMany(pub) : null;
  const s = useHighNoonShow(`${code}:${pub.step}`, !!d && !pub.paused, d);
  return s.show && d ? <HighNoonPhone d={d} hold={s.again} /> : null;
}
/* Standard Trivia's result, with no TV, on every phone, under the phone's header (components/QuizShow.tsx, 3 Dec) */
function QuizMany({ pub, code }: { pub: PubMany; code: string }) {
  const noTv = useNoTv(), d = noTv ? quizOfMany(pub) : null;
  const s = useQuizShow(`${code}:${pub.step}`, !!d && !pub.paused, d);
  return s.show && d ? <QuizShowPhone d={d} hold={s.again} /> : null;
}
/* Majority Rules' result, election night, with no TV, on every phone, under the phone's header (components/ElectionNight.tsx, 3 Dec) */
function ElectionMany({ pub, code }: { pub: PubMany; code: string }) {
  const noTv = useNoTv(), d = noTv ? electionOfMany(pub) : null;
  const s = useElectionShow(`${code}:${pub.step}`, !!d && !pub.paused, d);
  return s.show && d ? <ElectionPhone d={d} hold={s.again} /> : null;
}
export function PhoneMany(p: { pub: PubMany; me: Member; code: string; members?: Member[] }) {
  const lb = useLeaderboard(p.code, p.pub.screen, p.pub.screen === "summary", p.pub.screen === "intro" || p.pub.screen === "losersPick", p.pub.teams);
  /* with no TV, the last round after the leaderboard, as the night's last game opens; the game's opening waits for it
     (components/LastRound.tsx, 2 Dec) */
  const noTv = useNoTv(), g = p.pub.game, lr = useLastRound(lastId(p.code, (g?.key ?? "") + (g?.index ?? ""), p.pub.teams.map((t) => t.score)), noTv && lastGameM(p.pub), false, !!lb);
  return <OpeningHold.Provider value={lr.hold}>{p.pub.losers && !p.pub.intro && LOSERS_SCREENS.includes(p.pub.screen)
    ? <LosersPhone L={p.pub.losers} teams={p.pub.teams} mine={p.me.team as number | null} captain={p.me.role === "captain"} deadline={p.pub.deadline} left={p.pub.left} held={!!p.pub.showing}
        send={(move) => sendAction(p.code, "next", { move, step: p.pub.step, on: p.pub.screen })} />
    : <PhoneManyBody {...p} />}<GameEndReact on={reactScreenMany(p.pub.screen) && p.me.role !== "host"} k={p.pub.screen + ":" + p.pub.step} code={p.code} reacts={p.pub.reacts} name={p.me.name} /><LeaderboardPhone rows={lb} /><SuddenMany pub={p.pub} code={p.code} wait={!!lb} />{lr.show && <LastRoundPhoneShow teams={p.pub.teams.map((t) => ({ name: t.name, score: t.score, color: t.color }))} />}<FinalMany pub={p.pub} code={p.code} /><DishMany pub={p.pub} code={p.code} me={p.me.team as number | null} /><StakesMany pub={p.pub} code={p.code} /><FlagMany pub={p.pub} code={p.code} /><AirportMany pub={p.pub} code={p.code} /><SeeMany pub={p.pub} code={p.code} /><PinMany pub={p.pub} code={p.code} /><MapMany pub={p.pub} code={p.code} /><SayMany pub={p.pub} code={p.code} /><ClosestMany pub={p.pub} code={p.code} /><FoolMany pub={p.pub} code={p.code} /><RouletteMany pub={p.pub} code={p.code} /><QuizMany pub={p.pub} code={p.code} /><ElectionMany pub={p.pub} code={p.code} /><PhoneMomentsMany pub={p.pub} /></OpeningHold.Provider>;
}
function PhoneManyBody({ pub, me, code, members = [] }: { pub: PubMany; me: Member; code: string; members?: Member[] }) {
  const host = me.role === "host", cap = me.role === "captain", mine = me.team as number | null;
  const g = pub.game, R = pub.reveal, T = pub.teams, sc = pub.screen;
  const noTv = useNoTv();
  /* (read again as answers come in during the Cocktail or Dish: who's out is on the host's card only; 5 Nov review) */
  const secret = useSecretMany(code, host, pub.step, pub.screen === "q" ? (pub.sent || []).join() : "");
  const [busy, setBusy] = useState(false), [err, setErr] = useState<string | null>(null);
  const [text, setText] = useState(""), [pin, setPin] = useState<LatLon | null>(null), [sentTxt, setSentTxt] = useState<string | null>(null);
  useEffect(() => { setText(""); setPin(null); setErr(null); setSentTxt(null); }, [pub.qid]);
  /* a tap holds the buttons (no second tap) but they only dim if the TV takes more than half a second (1 Nov) */
  const [busyLong, setBusyLong] = useState(false);
  useEffect(() => { if (!busy) { setBusyLong(false); return; } const t = setTimeout(() => setBusyLong(true), 450); return () => clearTimeout(t); }, [busy]);
  /* the TV's receipt for the last tap: one it turned down says why (the 4 Nov audit, 3.3: the reasons were written, never shown) */
  const [lastTap, setLastTap] = useState<string | null>(null);
  const got = lastTap ? pub.ack?.[me.user_id]?.[lastTap] : undefined;
  useEffect(() => { if (got && got !== "+" && got !== "-") { setErr(got); setSentTxt(null);
    /* (Fool Me Twice: a lie the TV turned down isn't this team's lie: it mustn't hide the truth from its picks, 25 Nov) */
    if (pub.game?.key === "fool" && pub.screen === "q" && mine != null && !pub.sent[mine]) { try { localStorage.removeItem("qmb.fool.lie." + code + "." + pub.qid); } catch { /* none */ } } } }, [got]);   // eslint-disable-line react-hooks/exhaustive-deps
  /* What Do You See?: a BUZZ shows at once on this phone (the TV confirms it a moment later, or says who was first) */
  const [buzzed, setBuzzed] = useState(false);
  const seeKey = `${pub.qid}|${pub.see?.buzz ?? ""}|${(pub.see?.out || []).join("")}|${got ?? ""}`;
  useEffect(() => { setBuzzed(false); }, [seeKey]);
  /* ...and a teammate's buzz is felt on the captain's phone: it's the one that types the answer */
  const seeTeam = cap && mine != null && pub.see?.buzz === mine;
  useEffect(() => { if (seeTeam) { try { navigator.vibrate?.([60, 40, 60]); } catch { /* not supported */ } } }, [seeTeam]);
  const send = async (kind: string, payload: Record<string, unknown>) => {
    setBusy(true); setErr(null);
    try { setLastTap(await sendAction(code, kind, { ...payload, step: pub.step, on: pub.screen })); return true; } catch { setErr(noTv ? "That didn't go through. Try again." : "That didn't reach the TV. Try again."); return false; } finally { setBusy(false); }
  };
  /* players suggest, the captain sees their own team's suggestions (the 4 Nov audit, 3.13) */
  const [sug, setSug] = useState(""), [sugSent, setSugSent] = useState<string | null>(null);
  useEffect(() => { setSug(""); setSugSent(null); }, [pub.qid]);
  /* (Fool Me Twice: on the picks too, the teammates' taps beside each answer: 25 Nov) */
  const sugs = useSuggestions(code, pub.qid, members, mine ?? -1, cap && (sc === "q" || (g?.key === "fool" && sc === "pick")));
  const [foolTap, setFoolTap] = useState<{ q: string; k: number } | null>(null);
  const np = useNoPaste(code, pub.qid);   // (no pasting into an answer: refused, and flagged, as with two teams)
  /* Russian Roulette: the barrel spins first; the question (and the answer box) once it stops */
  const spinTap = useSpinTap(`${pub.screen}|${pub.roulette?.spinAt ?? ""}|${pub.game?.leg ?? ""}`);   // Spin, once tapped (lib in ../Roulette)
  const rr = pub.roulette, spun = useSpun(rr?.spinAt), rrT = pub.teams.map((t, i) => ({ name: t.name, color: t.color, letter: LETTERS[i] }));
  const spinning = pub.game?.key === "roulette" && pub.screen === "q" && !spun;
  const suggest = async () => { const t = sug.trim(); if (!t || mine == null) return; try { await sendAction(code, "suggest", { team: mine, qid: pub.qid, text: t.slice(0, 80) }); setSugSent(t); setSug(""); } catch { /* the phone says so */ } };
  /* the host's change of a call shows at once, until the TV's own update says the same */
  const [flips, setFlips] = useState<Record<string, boolean>>({});
  useEffect(() => { setFlips((f) => { const n = { ...f }; let ch = false; for (const k of Object.keys(n)) { const [q, t] = k.split("|"); if (q !== String(pub.qid) || pub.reveal?.ok?.[Number(t)] === n[k]) { delete n[k]; ch = true; } } return ch ? n : f; }); }, [pub.reveal, pub.qid]);
  const move = (type: string, extra: Record<string, unknown> = {}) => void send("judge", { move: { type, ...extra } });
  const sentMine = mine != null && pub.sent[mine];
  /* What Do You See?: a buzz in the hand when a new picture opens for buzzing, and on the captain's phone when a
     teammate buzzes (it's this phone that types the answer), as with 2 teams (23 Nov, the owner) */
  /* (the buzzer, up to 4 teams: What Do You See?, the Cocktail or Dish, the Airport, 29 Nov, the owner: pub.bz) */
  const BZ = sc === "q" ? pub.bz : undefined, bzOut = (t: number | null | undefined) => t != null && !!pub.out?.[t];
  /* (sudden death: only the teams tied at the top buzz, 2 Dec) */
  const notIn = mine != null && !!g?.only && !g.only.includes(mine);
  const seeOpen = !host && !!BZ && mine != null && !notIn && !bzOut(mine) && BZ.buzz == null && !pub.paused;
  useEffect(() => { if (seeOpen) buzzHand([60, 40, 60]); }, [seeOpen, pub.qid]);
  const seeMineBuzz = cap && !!BZ && mine != null && BZ.buzz === mine;
  useEffect(() => { if (seeMineBuzz) buzzHand([60, 40, 60]); }, [seeMineBuzz]);
  /* Closest To Wins: the number as the game reads it (units from the question: "in millions") */
  const guessN: number = g?.key === "closest" && text.trim() ? QMB.parseNumber(text, pub.question) as number : NaN;
  const perN = /\bin (thousand|million|billion)s\b/i.exec(pub.question || "")?.[1].toLowerCase();
  /* what the captain has typed (or the pin dropped) but not sent, quietly to the TV: if the clock runs out first, it
     counts, as with 2 teams (22 Nov, the owner) */
  const draftK = pub.qid ? `${pub.qid}|q` : null;
  useEffect(() => {
    if (!cap || sc !== "q" || !draftK || sentMine || (!text.trim() && !pin)) return;
    const t = setTimeout(() => sendDraft(code, { k: draftK, text: text.trim(), ...(pin ? { pin } : {}) }), 300);
    return () => clearTimeout(t);
  }, [text, pin, draftK, cap, sc, sentMine, code]);
  /* Secret Stakes: the captain's bet being made (a theme, a level), cleared each round */
  const sk = pub.stakes, [skTheme, setSkTheme] = useState<number | null>(null), [skLevel, setSkLevel] = useState<string | null>(null);
  const skRound = `${sk?.round}|${sk?.themes?.join()}`;
  /* Fool Me Twice: the captain's pick and the team it says will fall for its lie (changeable until Lock in), and its
     own lie (kept, so a reload still leaves it out of the picks) */
  const fool = g?.key === "fool" && (sc === "q" || sc === "pick" || sc === "reveal") && !!pub.fool;
  const [foolSel, setFoolSel] = useState<number | null>(null), [foolPred, setFoolPred] = useState<number | null>(null);
  useEffect(() => { setFoolSel(null); setFoolPred(null); }, [pub.qid, sc]);
  /* (the pick chosen, not yet locked in, quietly to the TV: if the clock runs out first it counts, with the team named
     if one is: 25 Nov, the owner) */
  useEffect(() => {
    if (!cap || sc !== "pick" || !fool || foolSel == null || (mine != null && pub.sent[mine])) return;
    const t = setTimeout(() => sendDraft(code, { k: `${pub.qid}|pick`, pick: foolSel, ...(foolPred != null ? { pred: foolPred } : {}) }), 200);
    return () => clearTimeout(t);
  }, [foolSel, foolPred]);   // eslint-disable-line react-hooks/exhaustive-deps
  const lieKey = "qmb.fool.lie." + code + "." + pub.qid;
  const myLie = (() => { if (!fool || sc !== "pick") return null; try { return localStorage.getItem(lieKey); } catch { return null; } })();
  const foolOwn = ownIndex(pub.fool?.opts, myLie), foolT = T.map((t) => ({ name: t.name, color: t.color }));
  useEffect(() => { setSkTheme(null); setSkLevel(null); }, [skRound]);
  const sideways = useSideways();
  const onList = !!pub.roster?.includes(me.name);
  /* Majority Rules during the game: the host's list, folded away (a change counts from the next question: 25 Nov) */
  const MrDuring = () => <WhoPlaysDuring teams={T.map((t) => ({ name: t.name, color: t.color }))} list={pub.mrList || []} me={{ name: "", team: null }} host busy={busy} onToggle={(name) => move("m/mrOut", { name })} />;
  /* the host's one main button, docked in thumb reach */
  /* (one of the night's moments playing on the TV: it waits for it, lib/showHold.ts, 2 Dec) */
  const Waits = () => <p className="text-center text-13 text-[var(--color-ink-3)] mt-auto" role="status">{SHOW_WAIT}</p>;
  const Main = ({ label, on, flat }: { label: string; on: () => void; flat?: boolean }) => { const spin = label === "Spin";
    if (pub.showing) return <Waits />;
    return <button className={"btn btn-gold btn-lg btn-block mt-auto" + (flat ? "" : " dock")} disabled={busy || (spin && spinTap.pending)} onClick={() => { if (spin) spinTap.press(); on(); }}>{spin && spinTap.pending ? SPINNING : label}</button>; };
  /* a big outcome headline, no box (boxes are for things you can tap) */
  const Big = ({ eyebrow, text, color, size = 32, sub }: { eyebrow?: string; text: React.ReactNode; color?: string; size?: number; sub?: React.ReactNode }) => (
    <div className="text-center flex flex-col gap-1" role="status" aria-live="polite">
      {eyebrow && <div className="eyebrow">{eyebrow}</div>}
      <div className="display leading-tight" style={{ fontSize: typeof text === "string" && text.length > 18 ? 28 : size, color: color ?? "var(--color-gold)" }}>{text}</div>
      {sub && <div className="text-13 font-bold">{sub}</div>}
    </div>);
  /* "That's your team!", under who takes it */
  const W = takes(pub);
  /* the comeback (17 Nov, the owner): the teams as its pieces take them; is my team in it, and is it out; and the line
     for everyone who watches it */
  const cb = g?.key === "comeback" ? pub.comeback : undefined, cbT = T.map((t) => ({ name: t.name, color: t.color }));
  const cbIn = !!cb && mine != null && cb.teams.includes(mine), cbOut = cbIn && !!cb?.out[mine!];
  const cbLine = cb ? cbTopWatch(listNames(cb.teams.filter((t) => !cb.out[t]).map((t) => T[t].name))) : "";
  /* a game's result waits on the phones while the TV reveals it, last place first (the owner, 31 Oct) */
  const held = useRevealHold(sc === "summary" && g && pub.summary ? `${g.key}:${g.index}` : null, pub.summary ? resultDone(pub) + 0.3 : 0);
  /* (the Cocktail or Dish's result: the host's Next waits a little longer, until the TV's cocktail bar has its points in
     the totals: components/DishBar.tsx, 2 Dec) */
  const dishD = g?.key === "dish" ? dishOfMany(pub) : null, dishOn = useDishNextHold(dishD && g ? `${g.key}:${g.index}` : null, dishD);
  /* (and Secret Stakes' casino table, until its points have landed: components/StakesTable.tsx, 3 Dec) */
  const skD = g?.key === "stakes" ? stakesOfMany(pub) : null, skOn = useStakesNextHold(skD && g ? `${g.key}:${g.index}` : null, skD);
  /* (and Guess the Flag's medal night, until its points have landed: components/FlagNight.tsx, 3 Dec) */
  const flD = g?.key === "flag" ? flagOfMany(pub) : null, flOn = useFlagNextHold(flD && g ? `${g.key}:${g.index}` : null, flD);
  /* (and Guess the Airport's departures hall: components/AirportNight.tsx, 3 Dec) */
  const apD = g?.key === "airport" ? airportOfMany(pub) : null, apOn = useAirportNextHold(apD && g ? `${g.key}:${g.index}` : null, apD);
  /* (and What Do You See?'s gallery: components/GalleryNight.tsx, 3 Dec) */
  const glD = g?.key === "see" ? galleryOfMany(pub) : null, glOn = useGalleryNextHold(glD && g ? `${g.key}:${g.index}` : null, glD);
  /* (and Drop the Pin's skydive: components/PinNight.tsx, 3 Dec) */
  const pnD = g?.key === "pin" ? pinOfMany(pub) : null, pnOn = usePinNextHold(pnD && g ? `${g.key}:${g.index}` : null, pnD);
  /* (and Guess the Map's expedition map: components/MapNight.tsx, 4 Dec) */
  const mxD = g?.key === "map" ? mapOfMany(pub) : null, mxOn = useMapNextHold(mxD && g ? `${g.key}:${g.index}` : null, mxD);
  /* (and Don't Say the Same as Me's fortune teller's tent: components/FortuneTent.tsx, 4 Dec) */
  const ftD = g?.key === "say" ? fortuneOfMany(pub) : null, ftOn = useFortuneNextHold(ftD && g ? `${g.key}:${g.index}` : null, ftD);
  /* (and Closest To Wins' darts pub: components/DartsPub.tsx, 3 Dec) */
  const dpD = g?.key === "closest" ? closestOfMany(pub) : null, dpOn = useDartsNextHold(dpD && g ? `${g.key}:${g.index}` : null, dpD);
  /* (and Fool Me Twice's interrogation room: components/Interrogation.tsx, 3 Dec) */
  const irD = g?.key === "fool" ? foolOfMany(pub) : null, irOn = useInterrogationNextHold(irD && g ? `${g.key}:${g.index}` : null, irD);
  /* (and Russian Roulette's High Noon, until its points have landed: components/HighNoon.tsx, 3 Dec) */
  const hnD = g?.key === "roulette" ? highNoonOfMany(pub) : null, hnOn = useHighNoonNextHold(hnD && g ? `${g.key}:${g.index}` : null, hnD);
  /* (and Standard Trivia's game-show studio: components/QuizShow.tsx, 3 Dec) */
  const qzD = g?.key === "quiz" ? quizOfMany(pub) : null, qzOn = useQuizNextHold(qzD && g ? `${g.key}:${g.index}` : null, qzD);
  /* (and Majority Rules' election night, until its points have landed: components/ElectionNight.tsx, 3 Dec) */
  const elD = g?.key === "majority" ? electionOfMany(pub) : null, elOn = useElectionNextHold(elD && g ? `${g.key}:${g.index}` : null, elD), dishHeld = dishOn || skOn || flOn || apOn || glOn || pnOn || mxOn || ftOn || dpOn || irOn || hnOn || qzOn || elOn;

  /* the Cocktail or Dish's card: the question's, and the reveal's in the same place, every ingredient now, the answer
     coming in under it (2 Dec, the owner) */
  const DishCard = () => !pub.dish ? null : (<div className="flex flex-col">
        <div className="card !py-2">
          <div className="eyebrow mb-1" style={{ color: "var(--color-gold)" }}>Which {pub.dish.kind.toLowerCase()}? {pub.dish.ings.length} of {pub.dish.n}</div>
          <ol className="flex flex-col gap-0.5 text-15">{pub.dish.ings.map((t, i) => { const [qty, name] = splitIng(t); return <li key={i} style={ING_ROW_PH}><b className="break-words">{name}</b><span className="text-13 text-[var(--color-ink-2)] break-words">{qty}</span></li>; })}</ol>
        </div></div>);
  /* what's on screen, close up: the flag, the photo, the question, and the clock. It can't be selected or copied */
  const OnScreen = ({ small }: { small?: boolean }) => sc !== "q" || !g ? null : (
    <div className="noselect contents" {...noCopy}>
      {/* (no TV: each team's mascot peeks up over the question once its answer is in: components/PhoneStage.tsx, 30 Nov) */}
      {/* (the buzzer games too, as on the TV: the team that buzzed pops up: 30 Nov, the owner, "across every game") */}
      <PhonePeeks teams={T.map((t) => ({ color: t.color }))} sent={T.map((_, i) => (pub.bz ? pub.bz.buzz === i : !!pub.sent?.[i]))} on={!pub.paused} />
      {/* the comeback: who is still in it, over the question */}
      {cb && <ComebackStatus teams={cbT} c={cb} />}
      {g.key === "flag" && <div className="flex justify-center"><FlagImg name={pub.flag} h={small ? 110 : 150} /></div>}
      {/* What Do You See?: the picture, clearing from the TV's clock */}
      {/* (stays in the right column sideways, sized to the screen: under the scores on the left it was cut off) */}
      {g.key === "see" && pub.see && <div className="flex flex-col items-center gap-1 noselect" {...noCopy}>
        {/* (the question, by kind: the owner, 12 Nov) */}
        <SeeAsk kind={pub.see.kind} />
        <SeePicture see={pub.see} deadline={pub.deadline} left={pub.left} w={small ? 220 : 340} hold={!!BZ && buzzed && BZ.buzz == null} /></div>}
      {/* (with no TV, what the TV shows beside the picture: who has buzzed, who is out of it) */}
      {BZ && noTv && (BZ.buzz != null || pub.out?.some(Boolean)) && <SeeTicks teams={T.map((t, i) => ({ name: t.name, color: t.color, letter: LETTERS[i] }))} out={pub.out} buzz={BZ.buzz} size={15} />}
      {g.key === "airport" && <Board air={pub.airport} size="phone" flip />}
      {/* (with its colour key, as with 2 teams: 24 Nov, the owner) */}
      {g.key === "map" && pub.map && <MapView id={pub.map.id} rev={pub.map.rev} reveal={false} hint={!!pub.map.hint} maxH={small ? 170 : 240} />}
      {g.key === "dish" && <DishCard />}
      {/* (with no TV, the question's level beside its theme, as the TV's poster rates it: 28 Nov) */}
      {g.key === "quiz" && pub.theme && <ToSide order={2}><div className="eyebrow text-center" style={{ color: "var(--color-gold)" }}>{noTv && pub.level && <Rating level={pub.level} sm />}{pub.theme}</div></ToSide>}
      {/* (the host: the clock in the barrel's empty top-right corner, as with 2 teams: 21 Nov, the owner; one look, 22 Nov) */}
      {g.key === "roulette" && rr && (host ? <div className="relative"><RrPhone rr={rr} me={null} teams={rrT} host />
        {!spinning && <div className="absolute right-0" style={{ top: 28 }}><Clock deadline={pub.deadline} left={pub.left} timeUp={pub.timeUp} size={60} /></div>}</div>
        : <RrPhone rr={rr} me={mine ?? null} teams={rrT} host={false} />)}
      {/* (no TV: how many teams have answered, as the 2-team phones say "Owls have answered." (22 Nov, the owner); the
         host's card has the full list) */}
      {g.key === "roulette" && rr && !host && noTv && sc === "q" && spun && !pub.paused && <p className="text-center text-13 text-[var(--color-ink-3)]" role="status">{(pub.sent || []).filter(Boolean).length} of {T.length} teams have answered.</p>}
      {/* (stays in the right column sideways: under the scores your question was cut off) */}
      {g.key === "stakes" && sk && <div className="noselect contents" {...noCopy}><StakesPhone sk={sk} screen="stakesQ" teams={rrT} me={host ? null : mine ?? null} /></div>}
      {/* (no TV: how many teams have answered, as Russian Roulette says it here: 26 Nov, the owner; the host's card has the list) */}
      {g.key === "stakes" && sk && !host && noTv && sc === "q" && !pub.paused && <p className="text-center text-13 text-[var(--color-ink-3)]" role="status">{(pub.sent || []).filter(Boolean).length} of {T.length} teams have answered.</p>}
      {g.key === "pin" && <PinBeside pin={pub.pin} deadline={pub.deadline} left={pub.left} timeUp={pub.timeUp} small={!!small} />}
      {pub.question && <p className={"font-bold leading-snug text-center " + (pub.question.length > 120 ? "text-16" : "text-20")}>{pub.question}</p>}
      {/* (What Do You See?, a buzz: one clock, the team's 10 seconds; the captain who buzzed has it on the answer card) */}
      {!(small && g.key === "pin") && !spinning && !(host && g.key === "roulette") && !(BZ?.typeBy && cap && BZ.buzz === mine) && <ToSide order={9} className="side-clock" when={g.key !== "closest"}><div className={"grid place-items-center main-clock" + (g.key === "closest" ? " clock-last" : "")}>
        <Clock deadline={BZ?.typeBy ? BZ.typeBy : pub.deadline} left={BZ?.typeBy ? undefined : pub.left} timeUp={pub.timeUp} size={small || sideways ? 70 : 90} /></div></ToSide>}
    </div>);
  /* the answer, on a reveal: big, in gold, with the fact behind it */
  /* (Guess the Flag, Closest To Wins, Drop the Pin: one copy for every setup, components/Flag.tsx, Closest.tsx, Pin.tsx) */
  const Answer = () => !R || !g ? null : g.key === "flag" ? <div className="noselect" {...noCopy}><FlagAnswer flag={pub.flag} answer={R.answer} notes={R.place || R.notes} /></div>
    : g.key === "closest" ? <div className="noselect" {...noCopy}><ClosestAnswer question={pub.question} answer={Number(R.answer)} notes={R.place || R.notes} /></div>
    : g.key === "map" && pub.map ? <div className="noselect" {...noCopy}><MapAnswer map={pub.map} answer={R.answer} notes={R.notes} /></div>
    : g.key === "pin" && R.at ? <div className="noselect" {...noCopy}><PinAnswer name={R.answer} place={R.place} marks={[{ at: R.at, kind: "truth", color: "#F5C518", label: R.answer },
      ...T.map((t, i) => (R.pins?.[i] ? { at: R.pins[i]!, kind: "pin" as const, color: t.color, ...(T.length > 4 ? { label: showKm(R.off?.[i] ?? 0), letter: LETTERS[i] } : { label: `${t.name.replace(/[⁨⁩]/g, "")} · ${showKm(R.off?.[i] ?? 0)}` }) } : null)).filter((x): x is NonNullable<typeof x> => !!x)]} /></div>
    /* (no TV, Majority Rules: the four answers, the wrong ones dropping away, then the right one: 30 Nov, the owner) */
    : g.key === "majority" && noTv && pub.options && (R.byTeam || R.counts) && !motionOff() ? <div className="noselect" {...noCopy}><MajorityRevealPhone question={pub.question} options={pub.options} answer={R.answer} notes={R.notes} counts={R.byTeam ?? R.counts ?? []} /></div>
    : (<div className="noselect" {...noCopy}>
      <AnswerLine question={["quiz", "say", "majority", "sudden", "comeback"].includes(g.key) ? pub.question : null}
        media={g.key === "see" && pub.see ? <div className="flex flex-col items-center gap-1"><SeePicture see={pub.see} clear w={240} alt={R.answer} /><SeeCredit see={pub.see} size={11} />
            {(() => { const w = seeWho(pub.see, T.map((t, i) => ({ name: t.name, color: t.color, letter: LETTERS[i] })), R.winners?.length); return <span className="display text-18" style={{ color: w.color }}>{w.text}</span>; })()}</div>
          : null}
        label={g.key === "say" ? SAY.secret : undefined}
        answer={R.answer} fact={g.key === "airport" ? <AirportFact air={pub.airport} notes={R.notes} /> : R.place || R.notes} />
    </div>);
  /* the result after a question (the owner's pick, 1 Nov): how your team did, in one pill */
  const youOf = (): { text: string; tone: Tone } | null => {
    if (mine == null || !R || !g) return null;
    if (g.key === "majority") return MAJ.pill(R.right?.[mine] ?? 0, R.of?.[mine] ?? 0);
    /* the comeback: still in it, or out (all three, or nothing) */
    if (cb) { if (!cbIn || cbOut) return null; const x = R.typed?.[mine];
      return cbYouPill(!!R.ok?.[mine], !!x, cb.i >= cb.of - 1, cb.of); }
    if (g.only && !g.only.includes(mine)) return null;
    /* Russian Roulette: right or wrong, and what the chamber paid (the bullet can cost 3) */
    if (g.key === "roulette" && rr?.rev) return rrPill(R.ok?.[mine], !!R.typed?.[mine], rr.rev.level[mine], rr.rev.got[mine] ?? 0);
    /* Secret Stakes: right or wrong, and what the bet came to */
    if (g.key === "stakes" && sk?.rev) { const d = sk.rev.delta[mine] ?? 0, lv = skLevelWord(sk.rev.level[mine]);
      return skRevealPill(!!R.ok?.[mine], !!R.typed?.[mine], lv, d); }
    const v = R.pts?.[mine] ?? 0, p = R.places?.[mine];
    if (v > 0) return { text: `Your team: ${p ? place(p) + " · " : ""}+${v}`, tone: "ok" };
    if (typedKey(g.key)) { const x = R.typed?.[mine]; if (!x) return pub.heard?.[mine] === false ? { text: "Your team: wrong", tone: "no" } : { text: "Your team: no answer", tone: "mid" };
      if (R.ok?.[mine] === false) return { text: g.key === "say" ? `Your team: ${sayWord(false, x, R.why?.[mine]).toLowerCase()}` : "Your team: wrong", tone: "no" }; }
    if (g.key === "pin" && !R.pins?.[mine]) return { text: "Your team: no pin", tone: "mid" };
    if (g.key === "closest" && R.nums?.[mine] == null) return { text: "Your team: no answer", tone: "mid" };
    return { text: "Your team: no points this time", tone: "mid" };
  };
  /* ...then one table, a row a team: its place, what it said (how far off, how many right), what it scored */
  const Table = () => { if (!R || !g) return null;
    const pl = (i: number) => R.places?.[i] ?? null, far = (i: number) => (g.key === "pin" || g.key === "closest" ? (R.off?.[i] ?? 1e15) : 0);
    const idx = T.map((_, i) => i).filter((i) => !(g.only && !g.only.includes(i)))
      .sort((a, b) => (pl(a) ?? 99) - (pl(b) ?? 99) || far(a) - far(b) || (R.ok?.[a] ? 0 : 1) - (R.ok?.[b] ? 0 : 1) || a - b);
    const rows: RRow[] = idx.map((i) => {
      const base = { team: i, name: T[i].name, color: T[i].color, letter: LETTERS[i], place: pl(i), me: i === mine, end: <Pts n={R.pts?.[i]} /> };
      if (typedKey(g.key)) { const x = R.typed?.[i], said = !x && pub.heard?.[i] === false; return { ...base, val: x ?? (said ? <WrongAloud /> : "No answer"), ok: x || said ? R.ok?.[i] ?? null : null,
        sub: g.key === "say" && x && R.ok?.[i] === false ? sayWord(false, x, R.why?.[i]) : g.key === "roulette" && rr?.rev ? rrRowSub(rr.draw[i]?.theme, rrLevelWord(rr.rev.level[i]), R.ok?.[i], rr.rev.answer[i]) : undefined }; }
      if (g.key === "closest") { const n = R.nums?.[i], off = R.off?.[i]; return { ...base, val: n == null ? "No answer" : showNum(n), sub: n == null ? undefined : off === 0 ? "Spot on!" : `Off by ${showNum(off ?? 0)}` }; }
      if (g.key === "pin") return { ...base, val: R.pins?.[i] ? showKm(R.off?.[i] ?? 0) : "No pin" };
      return { ...base, place: null, end: undefined, val: `${R.right?.[i] ?? 0} of ${R.of?.[i] ?? 0}` };
    });
    const head: [string, string?] = g.key === "majority" ? ["Right"] : [g.key === "closest" ? "Guess" : g.key === "pin" ? "Off by" : "Said", "Pts"];
    return <ResultTable rows={rows} head={head} places={g.key !== "majority" && idx.some((i) => pl(i) != null)} />; };
  /* a game's result and the night's end, the same on every phone */
  /* a game's result (the owner's pick, 1 Nov): your team in a pill, who won in one line, then the standings: place,
     team, the game's score, and what it adds to the night */
  const Summary = () => { if (!g || !pub.summary) return null; if (held) return <WatchTv />;
    /* the comeback: who made it, and where it took them */
    if (cb) { const P = paid(pub), Y = cbIn ? cbSumPill(cb, mine!) : null; return (<>
      {Y && <YouPill text={Y.text} tone={Y.tone} />}
      <TitleLine eyebrow={g.title} text={P.text} color={P.color} />
      <ComebackResult teams={cbT} c={cb} />
    </>); }
    /* Secret Stakes: no places and nothing more to the night, the bets were the points */
    if (g.key === "stakes" && sk?.sum) { const v = mine != null ? sk.sum.net[mine] ?? 0 : 0; return (<>
      {mine != null && (() => { const P = skSumPill(v); return <YouPill text={P.text} tone={P.tone} />; })()}
      <TitleLine eyebrow={g.title} text="The bets are settled" color="var(--color-gold)" />
      <StakesPhone sk={sk} screen="stakesSummary" teams={rrT} me={mine ?? null} /></>); }
    const S = pub.summary, P = paid(pub), mineAw = mine != null ? S.award[mine] : 0;
    const order = T.map((_, t) => t).sort((a, b) => S.places[a] - S.places[b] || a - b);
    const rows: RRow[] = order.map((t) => ({ team: t, name: T[t].name, color: T[t].color, letter: LETTERS[t], place: S.award[t] > 0 ? S.places[t] : null,
      val: S.shares ? pct(S.shares[t]) : String(S.pts[t]), end: <Pts n={S.award[t]} />, me: t === mine }));
    return (<>
      {mine != null && <YouPill text={mineAw > 0 ? `Your team: ${place(S.places[mine])} · +${mineAw} to the night` : "Your team: no points this game"} tone={mineAw > 0 ? "ok" : "mid"} />}
      <TitleLine eyebrow={g.title} text={P.text} color={P.color} />
      <ResultTable rows={rows} head={[S.shares ? "Right" : "This game", "Tonight"]} places big />
      {S.line && <p className="text-13 text-center" style={{ color: "var(--color-gold)" }}>{S.line}</p>}
      {/* Fool Me Twice: its four awards under the result (16 Nov, the owner) */}
      {g.key === "fool" && S.fool && <AwardList awards={foolAwardList(S.fool, foolT, false)} />}
    </>); };
  /* the night's end (the owner, 1 Nov): the winner clear at the top, how your team did, then the standings */
  const Final = () => { if (!pub.final) return null; const F = pub.final, tops = F.order.filter((x) => x.place === 1).map((x) => x.team), c = tops.length === 1 ? T[tops[0]].color : "var(--color-gold)";
    const my = mine != null ? F.order.find((x) => x.team === mine)?.place : undefined;
    const rows: RRow[] = F.order.map((o) => ({ team: o.team, name: T[o.team].name, color: T[o.team].color, letter: LETTERS[o.team], place: o.place, val: String(T[o.team].score), me: o.team === mine }));
    return (<>
      <WinnerCard eyebrow={tops.length > 1 ? "Tied at the top" : "The winner"} name={tops.map((t) => T[t].name).join(" & ")} color={c} sub={`${T[tops[0]].score} points`} />
      {/* (a tied team's phone: "Tied at the top", as the card above says, not "You won the night!": 26 Nov, the owner) */}
      {my != null && <YouPill text={my === 1 ? (tops.length > 1 ? "Tied at the top" : "You won the night!") : `Your team finished ${place(my)}`} tone={my === 1 ? "ok" : "mid"} />}
      <ResultTable rows={rows} head={["Points"]} places big />
      <AwardShelf awards={F.awards} color={(t) => T[t].color} phone />
    </>); };

  return (
    <div className={"flex flex-col gap-4 flex-1" + (sc === "final" ? " over-confetti" : "")} data-soft={busy && !busyLong ? "" : undefined}>
      {/* (the score bar: the room page draws it, with your name, so a phone held sideways can keep it on the left) */}

      {/* THE HOST: the answer on top, one main button */}
      {host && sc === "intro" && g && cb && (<>
        <h1 className="display text-center" style={{ fontSize: 44, color: "var(--color-gold)" }}>{g.title}</h1>
        <ComebackIntro teams={cbT} c={cb} />
        <Main label="Start" on={() => move("m/start")} />
        {!pub.showing && <button className="btn btn-sm btn-ghost self-center" disabled={busy} onClick={() => move("m/cbSkip")}>Skip the comeback</button>}
      </>)}
      {host && sc === "intro" && g && !cb && (<>
        <IntroMany pub={pub} size="phone" />
        {/* Majority Rules: someone who has left comes off their team's list before Start (8 Nov: as with two teams) */}
        {/* (one copy for every setup, components/MajorityGame.tsx: 25 Nov) */}
        {g.key === "majority" && <WhoPlaysPhone teams={T.map((t) => ({ name: t.name, color: t.color }))} list={pub.mrList || []} me={{ name: me.name, team: null }} host busy={busy} onToggle={(name) => move("m/mrOut", { name })} />}
        {/* (Majority Rules: anyone not on the game screen is said first: Start anyway, or Take them off and start: 25 Nov) */}
        {g.key === "majority" && pub.showing ? <Waits /> : g.key === "majority" ? <MajorityStart list={pub.mrList || []} busy={busy} start={(drop) => move("m/start", drop ? { drop: true } : {})} />
          : <Main label={g.key === "roulette" ? "Spin" : "Start"} on={() => move("m/start")} />}
      </>)}
      {/* Secret Stakes: the bets as they come in (the host sees every team's); Pause, Change question */}
      {host && sc === "pick" && g && sk && (<>
        {/* (one copy for every setup: components/Stakes.tsx; after the bets, not over them: a band docked at the bottom
           covered them, the owner, 12 Nov) */}
        <StakesHostBets sk={sk} teams={rrT} clock={<Clock deadline={pub.deadline} left={pub.left} timeUp={pub.timeUp} size={60} />}>
          <div className="flex flex-wrap justify-center gap-2 mt-auto pt-1">
            <button className="btn btn-sm btn-host" disabled={busy} onClick={() => move("m/pause")}>{pub.paused ? "Resume" : "Pause"}</button>
            <button className="btn btn-sm btn-host btn-ghost" disabled={busy} onClick={() => move("m/swap")}>Change the themes</button>
          </div>
        </StakesHostBets>
      </>)}
      {host && sc === "q" && g && !fool && (<>
        {/* (the host's picture small, as with two teams: the answer and who buzzed matter more on this phone) */}
        <OnScreen small={g.key === "see"} />
        {/* (one card for every setup: components/HostAnswer.tsx) */}
        {g.key === "stakes" && secret.answers && sk && <HostAnswersCard rows={secret.answers.map((a, i) => ({ key: i, name: T[i]?.name, color: T[i]?.color, answer: a }))} />}
        {g.key === "roulette" && !spinning && secret.answers && rr && <HostAnswersCard rows={secret.answers.map((a, i) => ({ key: i, name: T[i]?.name, color: T[i]?.color, theme: rr.draw[i]?.theme ?? "", answer: a }))} />}
        {g.key !== "roulette" && g.key !== "stakes" && secret.answer && (
          /* (one card for every setup and game: components/HostAnswer.tsx) */
          <HostAnswerCard answer={g.key === "closest" ? showNum(Number(secret.answer)) : secret.answer} notes={secret.notes} accept={secret.accept}
            eyebrow={g.key === "say" ? SAY.hostEyebrow : undefined} />)}
        {(g.key === "roulette" ? !spinning && !secret.answers : g.key === "stakes" ? !secret.answers : !secret.answer) && <p className="text-center text-13 text-[var(--color-ink-3)]" role="status">{g.key === "roulette" || g.key === "stakes" ? "Getting the answers…" : "Getting the answer…"}</p>}
        {/* who's in: every team, as the TV shows them */}
        {/* who has answered, live (the owner, 31 Oct): a count, then each team ticked green as it locks in */}
        {/* (Russian Roulette: once the barrel stops, as with 2 teams: nobody can answer while it spins, 25 Nov) */}
        {!(g.key === "roulette" && spinning) && (() => { const who = T.map((_, i) => i).filter((i) => (!g.only || g.only.includes(i)) && !cb?.out[i]), n = who.filter((i) => pub.sent[i]).length; return (
          <WhoAnswered oneCol={T.some((t) => t.name.length > 8)} head={g.key === "majority" ? `${pub.voted?.length ?? 0} of ${pub.roster?.length ?? 0} players answered`
              /* (What Do You See?: the buzzer: who buzzed and is saying it and typing it, or nobody yet) */
              : BZ ? (BZ.buzz != null ? <><bdi>{T[BZ.buzz]?.name}</bdi> buzzed: saying it out loud, and typing it</> : "Waiting for a buzz…") : `${n} of ${who.length} teams answered`}
            rows={who.map((i) => { const out = (secret.out ?? pub.out)?.[i], t = T[i], bz = !!BZ && BZ.buzz === i, on = bz || (pub.sent[i] && !out);
              /* (what each team sent, under its name, the moment it's in, as with 2 teams: 23 Nov, the owner) */
              const x = typedKey(g.key) ? secret.typed?.[i] : g.key === "closest" && secret.nums?.[i] != null ? showNum(secret.nums[i]!) : null;
              return { key: i, name: t.name, color: t.color, dot: <Dot t={i} color={t.color} size={14} />, lit: !!(pub.sent[i] || bz),
                typed: x ? <div className="text-14 font-bold leading-snug pl-[22px] break-words"><bdi>{x}</bdi></div>
                  : pub.heard?.[i] === false ? <div className="text-14 leading-snug pl-[22px]"><WrongAloud /></div> : null,
                statusColor: out ? "var(--color-no)" : on ? "var(--color-ok)" : "var(--color-ink-3)", status: g.key === "majority" ? MAJ.count(pub.mrAnswered?.[i]?.[0] ?? 0, pub.mrAnswered?.[i]?.[1] ?? 0) : out ? "✗ out" : bz ? "buzzed!" : BZ ? "can buzz" : on ? "✓ in" : "waiting" }; })} />); })()}
        {/* (said out loud: the host's Right or Wrong from the buzz, no need to type; once it's typed, the game checks it,
           as with 2 teams: 2 Dec, the owner) */}
        {BZ && BZ.buzz != null && !secret.typed?.[BZ.buzz] && !pub.sent[BZ.buzz] && (() => { const b = BZ.buzz; return (<>
          <p className="text-center text-13 text-[var(--color-ink-2)]">{HEARD_HOST}</p>
          <RulingPicker value={null} busy={busy} label={`Rule on ${poss(T[b]?.name ?? "")} answer`} onPick={(v) => move("m/heard", { t: b, v })} /></>); })()}
        {/* the same controls as with two teams: Pause, Change question, Reveal now (the 4 Nov audit, 3.11) */}
        {/* (after the answer and the list, not docked over them: the band covered the answer card and the list of who's
           in, the owner, 12 Nov; as with two teams, where these were never docked) */}
        <div className="flex flex-wrap justify-center gap-2 mt-auto pt-1">
          {/* (What Do You See?: a team that buzzed is answering: the clock is stopped for it already) */}
          {!(BZ && BZ.buzz != null) && <button className="btn btn-sm btn-host" disabled={busy} onClick={() => move("m/pause")}>{pub.paused ? "Resume" : "Pause"}</button>}
          {/* (shown even once answers are in: the new question clears them, every game: 23 Nov, the owner) */}
          {g.key !== "sudden" && !(BZ && BZ.buzz != null) && <button className="btn btn-sm btn-host btn-ghost" disabled={busy} onClick={() => move("m/swap")}>{g.key === "stakes" ? "Change the themes" : g.key === "flag" ? FLAG.change : g.key === "see" ? "Change picture" : g.key === "pin" ? PIN.change : g.key === "airport" ? AIRPORT.change : g.key === "map" ? MAP.change : g.key === "dish" ? DISH.change : "Change question"}</button>}
          {/* Guess the Map: one hint a map, as with two teams (8 Nov) */}
          {g.key === "map" && !pub.map?.hint && <button className="btn btn-sm btn-host" disabled={busy} onClick={() => move("m/hint")}>Show hint</button>}
          <button className="btn btn-sm btn-host" disabled={busy} onClick={() => move("m/reveal")}>Reveal now</button>
        </div>
        {g.key === "majority" && <MrDuring />}
      </>)}
      {host && sc === "reveal" && g && R && !fool && (<>
        {g.key === "dish" && <DishCard />}
        {g.key === "roulette" && rr ? <RrPhoneReveal rr={rr} me={null} teams={rrT} /> : g.key === "stakes" && sk ? <StakesPhone sk={sk} screen="stakesReveal" teams={rrT} me={null} /> : <Answer />}
        {typedKey(g.key) ? (<>
          {/* the host's calls, which the host can always flip (the TV confirms it a beat later): one copy for every setup
              (components/HostCalls.tsx) */}
          <HostCalls say={g.key === "say"} calls={T.map((t, i) => ({ i, t })).filter(({ i }) => !(g.only && !g.only.includes(i)) && !cb?.out[i]).map(({ i, t }) => {
            const v = flips[`${pub.qid}|${i}`] ?? R.ok?.[i];
            return { t: i, name: t.name, color: t.color, typed: R.typed?.[i], value: v, app: R.app?.[i], aloud: pub.heard?.[i] === false, neg: g.key === "say" ? SAY.why[R.why?.[i] || ""] : undefined,
              sub: g.key === "roulette" && rr?.rev ? <div className="text-13 text-[var(--color-ink-2)] leading-snug">{rr.draw[i]?.theme} · {rrLevelWord(rr.rev.level[i])} · Answer: <b><bdi>{rr.rev.answer[i]}</bdi></b></div>
                : g.key === "stakes" && sk?.rev ? <SkSub rev={sk.rev} t={i} /> : undefined,
              onPick: (nv: boolean) => { setFlips((f) => ({ ...f, [`${pub.qid}|${i}`]: nv })); move("m/flip", { t: i, v: nv }); } }; })} /></>
        ) : <Table />}
        {/* (the picture says who got it first, under the picture: not twice) */}
        {g.key !== "majority" && g.key !== "stakes" && g.key !== "see" && <Big text={W.text} color={W.color} />}
        <ContestMany pub={pub} mine={null} host busy={busy} act={(mv) => { const { type, ...x } = mv; move(String(type), x); }} />
        {g.key === "majority" && <MrDuring />}
        {/* (who said what: the host's small table, 30 Nov) */}
        {g.key === "majority" && <WhoSaidWhat log={pub.mrLog} teams={T} />}
        {/* (Next waits for the ruling, as with two teams) */}
        {pub.contest ? <p className="text-center text-13 text-[var(--color-ink-3)] mt-auto" role="status">Next comes back once you&rsquo;ve ruled on the contest.</p>
          : <Main label={g.key === "roulette" && g.leg < g.of ? "Spin" : "Next"} on={() => move("m/next")} flat={g.key === "stakes"} />}
      </>)}
      {host && sc === "summary" && (<><Summary />{g?.key === "majority" && <WhoSaidWhat log={pub.mrLog} teams={T} />}{/* the host's Next waits with the result, so a tap can't skip the TV's reveal (the owner, 1 Nov) */}{!held && (dishHeld ? <p className="text-center text-13 text-[var(--color-ink-3)]" role="status">Next comes up once the TV has shown it.</p> : <Main label="Next" on={() => move("m/next")} />)}</>)}
      {host && sc === "final" && (<>
        <Final />
        {pub.showing ? <Waits /> : <div className="mt-auto flex flex-col gap-2">
          {/* (short, small and gold, side by side: the owner, 11 Nov) */}
          <div className="grid grid-cols-2 gap-2">
            <button className="btn btn-gold" disabled={busy} onClick={() => move("m/again")}>Play again</button>
            <button className="btn btn-gold-line" disabled={busy} onClick={() => { move("m/exit"); setTimeout(() => location.assign("/"), 2500); }}>Exit</button>
          </div>
          <p className="text-center text-13 text-[var(--color-ink-3)]">Play again: same teams. Exit takes every phone{noTv ? "" : " and the TV"} back to the home screen.</p>
        </div>}
      </>)}

      {/* EVERYONE ELSE */}
      {!host && sc === "intro" && g && (<>
        {cb ? <><h1 className="display text-center" style={{ fontSize: 44, color: "var(--color-gold)" }}>{g.title}</h1><ComebackIntro teams={cbT} c={cb} /></> : <IntroMany pub={pub} size="phone" />}
        {/* Majority Rules: every phone its team's list, as with 2 teams (25 Nov) */}
        {g.key === "majority" && <WhoPlaysPhone teams={T.map((t) => ({ name: t.name, color: t.color }))} list={pub.mrList || []} me={{ name: me.name, team: mine ?? null }} />}
        <Line className="mt-auto">{noTv ? "The host starts it." : "Eyes on the TV. The host starts it."}</Line>
      </>)}

      {/* MAJORITY RULES: everyone on the list answers, on their own phone */}
      {!host && (sc === "q" || sc === "pick") && pub.paused && (
        <div className="text-center py-8" role="status"><div className="display text-40" style={{ color: "var(--color-gold)" }}>Paused</div>
          <p className="text-14 text-[var(--color-ink-2)] mt-1">{pub.pausedAway ? null : "The host paused it. "}The question comes back when the clock restarts.</p></div>)}
      {!host && sc === "q" && !pub.paused && g?.key === "majority" && (<>
        <p className="text-center text-14 font-bold text-[var(--color-ink-2)]">{MAJ.top}</p>
        <OnScreen />
        {/* (one copy for every setup, components/MajorityGame.tsx: a tap the TV turns down lets go of "Locked in", 25 Nov) */}
        <MajorityPadAll code={code} me={me} qid={String(pub.qid)} k={`${pub.qid}|q`} options={pub.options || []} onList={onList} why={pub.mrNot?.find((x) => x.name === me.name)?.why ?? null} up="q" paused={pub.paused} disabled={busy} ack={pub.ack} noTv={noTv} />
      </>)}

      {/* (no TV: the peeks while the teams pick too, Secret Stakes' bets and Fool Me Twice's answers, as on the TV: 30 Nov) */}
      {sc === "pick" && !pub.paused && g && (g.key === "stakes" || g.key === "fool") && <PhonePeeks teams={T.map((t) => ({ color: t.color }))} sent={T.map((_, i) => !!pub.sent?.[i])} on />}
      {/* Secret Stakes: the captain bets (a theme, a level, Lock in); everyone else sees the themes, and their captain's bet once it's in */}
      {!host && sc === "pick" && !pub.paused && g && sk && (<>
        <p className="text-center font-bold text-18" role="status" style={{ color: cap && mine != null && !sk.locked[mine] ? "var(--color-gold)" : undefined }}>
          {skBetLine(cap, mine != null && !!sk.locked[mine])}</p>
        <div className="grid place-items-center main-clock"><Clock deadline={pub.deadline} left={pub.left} timeUp={pub.timeUp} size={70} /></div>
        {cap && mine != null && !sk.locked[mine] ? <StakesBet sk={sk} theme={skTheme} level={skLevel} setTheme={setSkTheme} setLevel={setSkLevel} busy={busy} n={T.length}
            onLock={() => { if (skTheme != null && skLevel) void send("next", { move: { type: "m/bet", k: skTheme, level: skLevel, theme: sk.themes[skTheme] } }); }} />
          : <StakesPhone sk={sk} screen="stakesPick" teams={rrT} me={mine ?? null} cap={false} />}
      </>)}
      {/* sudden death: a captain whose team isn't tied at the top watches */}
      {cap && sc === "q" && g?.only && mine != null && !g.only.includes(mine) && (<><OnScreen /><Line>{cb ? cbLine : "Sudden death: only the teams tied at the top answer this one."}</Line></>)}
      {/* the comeback: a captain whose team has missed one watches the rest */}
      {cap && sc === "q" && cbOut && (<><OnScreen /><Line>{CB_OUT}</Line></>)}
      {/* THE CAPTAIN answers the rest */}
      {cap && sc === "q" && !pub.paused && g && g.key !== "majority" && !fool && !(g.only && mine != null && !g.only.includes(mine)) && !cbOut && (<>
        {/* the captain's line at the top, as with 2 teams (Russian Roulette 22 Nov, Guess the Flag 23 Nov, the owner) */}
        {(TOP_CAP[g.key] || cb) && <p className="text-center text-balance leading-snug text-14 font-semibold text-[var(--color-ink-3)]" role="status">{cb ? CB_TOP_CAP : (BZ && TOP_CAP_BZ[g.key]) || TOP_CAP[g.key]}</p>}
        <OnScreen small={g.key === "pin" && !sentMine} />
        {/* What Do You See? (12 Nov, the owner: a buzzer): BUZZ, then 10 seconds to say it out loud and type it; a wrong
            answer (or none in time) and the team is out of this picture, and another team can buzz */}
        {BZ ? (() => { const S = BZ, out = bzOut(mine), bz = S.buzz ?? null, me2 = bz != null && bz === mine, col = mine != null ? T[mine].color : undefined, oo = outOf(g.key);
          /* typing starts the moment this captain taps BUZZ, before the TV's word comes back (the owner, 15 Nov: the
             buzzer felt slow); Send waits for the TV to give the buzz, and if another team was first the box closes */
          const typing = !out && (me2 || (buzzed && bz == null && !pub.paused)) && !sentMine && !sentTxt, early = !me2;
          const go = () => { const t = text.trim(); if (!t || early) return; void send("answer", { text: t, k: `${pub.qid}|q` }).then((ok) => { if (ok) setSentTxt(t); }); };
          return (<>
          <p className="text-center font-bold text-18 text-balance" role="status" style={{ color: out ? "var(--color-no)" : me2 ? "var(--color-gold)" : bz != null ? "var(--color-ink-3)" : undefined }}>
            {out ? (sentMine || (mine != null && pub.heard?.[mine] === false) ? `Wrong. You’re ${oo}.` : `Time’s up. You’re ${oo}.`) : me2 ? (sentMine || sentTxt ? "Answer sent. The game checks it." : <>{S.by && S.by !== me.name ? "Your team" : "You"} buzzed! Say it out loud and type it.</>)
              : bz != null ? <><bdi>{T[bz]?.name}</bdi> buzzed</> : "Know it? BUZZ!"}</p>
          {!out && bz == null && !typing && <BuzzPad color={col} buzzed={buzzed} disabled={busy} buzz={() => { setBuzzed(true); void send("buzz", {}).then((ok) => { if (!ok) setBuzzed(false); }); }} />}
          {typing && (
            <div className="card flex flex-col gap-2">
              <div className="flex items-center justify-between gap-3">
                <label className="field-label !mb-0" htmlFor="mans">Your answer</label>
                {S.typeBy && <div className="flex items-center gap-2 text-13 font-bold" role="timer"><Clock deadline={S.typeBy} size={52} />to say it and type it</div>}
              </div>
              <input id="mans" {...np.props} className="input" autoComplete="off" autoCorrect="off" spellCheck={false} maxLength={80} value={text} onChange={(e) => setText(e.target.value)} placeholder="Type it"
                onKeyDown={(e) => { if (e.key === "Enter" && !busy && text.trim()) { e.preventDefault(); go(); } }} />
              {np.hint}
              <button className="btn btn-gold btn-lg" disabled={busy || early || !text.trim()} onPointerDown={(e) => e.preventDefault()} onClick={go}>Send</button>
              <div className="text-13 text-[var(--color-ink-3)]">Say it out loud too! Wrong, and you&rsquo;re {oo}.</div>
            </div>)}
        </>); })()
        : sentMine ? <><WaitMascot seed={pub.qid ?? ""} /><p className="text-center font-bold text-16" role="status">
            {`Locked in${sentTxt && g.key !== "pin" ? `: ${sentTxt}` : ""}.`}</p></>
          : g.key === "pin" ? (
            <div className="flex flex-col gap-2">
              <p className="text-center text-13 text-[var(--color-ink-3)]">{pin ? "Tap anywhere to move your pin, or drag it. Zoom in (pinch, or +) to place it exactly, then Lock in." : "Tap the map to drop your pin. You can move it until you lock in."}</p>
              <PinMap value={pin} onChange={setPin} color={mine != null ? T[mine].color : undefined} height="min(520px, max(300px, calc(100dvh - 460px)))" />
              <button className="btn btn-gold btn-lg btn-block dock" disabled={busy || !pin} onClick={() => void send("answer", { pin, k: `${pub.qid}|q` })}>Lock in</button>
            </div>
          ) : spinning ? null : (
            <div className="card flex flex-col gap-2">
              <label className="field-label !mb-0" htmlFor="mans">{g.key === "closest" ? "Your number" : "Your answer"}</label>
              <input id="mans" {...np.props} className="input" autoComplete="off" autoCorrect="off" spellCheck={false} maxLength={80} inputMode={g.key === "closest" ? "decimal" : "text"} value={text} onChange={(e) => setText(e.target.value)} placeholder={g.key === "closest" ? "e.g. 236" : "Type it"} />
              {/* (Closest To Wins: what the number counts as, or that it isn't one, before it's sent, as with 2 teams: 23 Nov) */}
              {g.key === "closest" && text.trim() && (Number.isFinite(guessN)
                ? ![String(guessN), guessN.toLocaleString("en-GB")].includes(text.trim()) && <div className="text-13 text-[var(--color-ink-2)]">Counts as <b>{guessN.toLocaleString("en-GB")}{perN ? ` ${perN}` : ""}</b></div>
                : <p className="text-13 text-[var(--color-no)]" role="alert">That isn&rsquo;t a number.</p>)}
              {np.hint}
              <button className="btn btn-gold btn-lg" disabled={busy || !text.trim() || (g.key === "closest" && !Number.isFinite(guessN))} onPointerDown={(e) => e.preventDefault()} onClick={() => { const t = text.trim(); void send("answer", g.key === "closest" ? { n: t, k: `${pub.qid}|q` } : { text: t, k: `${pub.qid}|q` }).then((ok) => { if (ok) setSentTxt(t); }); }}>{g.key === "closest" ? "Lock in" : "Send"}</button>
              {/* (no "Once you send it, it's locked." in Russian Roulette: 22 Nov, the owner) */}
              {g.key !== "roulette" && g.key !== "closest" && <div className="text-13 text-[var(--color-ink-3)]">{g.key === "dish" ? DISH.boxLine(true) : g.key === "see" ? DISH.boxLine(true).replace("recipe", "picture") : g.key === "say" ? SAY.boxLine(true) : "Once you send it, it’s locked."}</div>}
            </div>)}
        {sentMine && g.key === "pin" && pin && <PinMap value={pin} color={mine != null ? T[mine].color : undefined} height="min(40vh, 340px)" label="Your pin" />}
        {/* (Drop the Pin too: a teammate can say "near Rome?", as with 2 teams: 23 Nov, the owner) */}
        {!sentMine && sugs.length > 0 && (
          <div className="card">
            <div className="eyebrow mb-2">Your team suggests. Tap one to use it.</div>
            <div className="flex flex-col gap-1">
              {sugs.map((x) => (
                <button key={x.id} type="button" className="text-left text-15 min-h-[44px] px-2 -mx-2 rounded-[12px] active:bg-white/10" onClick={() => setText(x.text)}>
                  <b style={{ color: mine != null ? T[mine].color : undefined }}><bdi>{members.find((m) => m.user_id === x.user_id)?.name}</bdi>:</b> {x.text}</button>))}
            </div>
          </div>)}
      </>)}
      {!host && !cap && sc === "q" && !pub.paused && g && g.key !== "majority" && !fool && (<>
        {/* the players' line at the top, as with 2 teams */}
        {/* (the comeback: only on a team playing for it, still in it; the others' line is under the question: 25 Nov) */}
        {(TOP_CAP[g.key] || (cb && cbIn && !cbOut)) && <p className="text-center text-balance leading-snug text-14 font-semibold text-[var(--color-ink-3)]" role="status">{cb ? CB_TOP_PLAYER : g.key === "stakes" ? SK_TOP_PLAYER : `${g.title}: help your captain`}</p>}
        <OnScreen />
        {/* What Do You See? (12 Nov, the owner): any player can buzz for the team (the captain types the answer); who
            buzzed, and whether your team is out of this picture */}
        {BZ && mine != null && !notIn && (() => { const S = BZ, out = bzOut(mine), bz = S.buzz ?? null, col = T[mine]?.color, oo = outOf(g.key); return (<>
          <p className="text-center font-bold text-18 text-balance" role="status" style={{ color: out ? "var(--color-no)" : bz === mine ? "var(--color-gold)" : bz != null ? "var(--color-ink-3)" : undefined }}>
            {/* (the 2-team words: 23 Nov, the owner) */}
            {out ? (sentMine || pub.heard?.[mine] === false ? `Your team guessed wrong: ${oo}.` : `Time’s up. You’re ${oo}.`) : bz === mine ? <>{S.by && S.by !== me.name ? "Your team" : "You"} buzzed! Say it out loud: your captain types it.</>
              : bz != null ? <><bdi>{T[bz]?.name}</bdi> buzzed</> : "Know it? BUZZ!"}</p>
          {!out && bz == null && <BuzzPad color={col} buzzed={buzzed} disabled={busy} buzz={() => { setBuzzed(true); void send("buzz", {}).then((ok) => { if (!ok) setBuzzed(false); }); }} />}
        </>); })()}
        {/* a box to suggest an answer to the captain, as with two teams (the 4 Nov audit, 3.13); not on a map pin */}
        {spinning || (BZ && bzOut(mine)) ? null : mine != null && !pub.sent[mine] && !(g.only && !g.only.includes(mine)) && !cbOut ? (
          <SuggestBox id="msug" label={<>Suggest to {T[mine]?.captain || "your captain"}</>} value={sug} set={setSug} send={() => void suggest()} max={80} number={g.key === "closest"}
            placeholder={g.key === "closest" ? "A number" : "Your answer"} np={np} sent={sugSent} noFill />)
          /* (once the captain has sent it, say so: 12 Nov) */
          : BZ ? null : <>{!(cb && (cbOut || !cbIn)) && mine != null && pub.sent[mine] && <WaitMascot seed={pub.qid ?? ""} />}<Line>{cb && cbOut ? CB_OUT : cb && !cbIn ? cbLine : mine != null && pub.sent[mine] ? <>Locked in. The answer comes up when the time&rsquo;s up.</> : "Your captain answers this one."}</Line></>}
      </>)}

      {/* the result, on every phone that isn't the host's: who takes it, the answer, then the rows */}
      {!host && sc === "reveal" && g && R && !fool && (<>
        {/* sudden death keeps its headline: it's the night's winner */}
        {g.key === "sudden" && <Big text={W.text} color={W.color} />}
        {g.key === "stakes" && <p className="text-center text-balance leading-snug text-14 font-semibold text-[var(--color-ink-3)]" role="status">{SK_TOP_REVEAL}</p>}
        {(() => { const y = youOf(); return y && <YouPill text={y.text} tone={y.tone} />; })()}
        {/* Majority Rules: this phone's own line, as with 2 teams (25 Nov) */}
        {g.key === "majority" && <MajorityPadAll code={code} me={me} qid={String(pub.qid)} k={`${pub.qid}|q`} options={pub.options || []} onList={onList} up="reveal" answer={R.answer} ack={pub.ack} noTv={noTv} />}
        {g.key === "dish" && <DishCard />}
        {g.key === "roulette" && rr ? <RrPhoneReveal rr={rr} me={mine ?? null} teams={rrT} /> : g.key === "stakes" && sk ? <StakesPhone sk={sk} screen="stakesReveal" teams={rrT} me={mine ?? null} /> : <Answer />}
        {g.key !== "stakes" && <Table />}
        {/* (nobody got it: a line under the table that says so, every game: 30 Nov, the owner) */}
        {R.winners && R.winners.length === 0 && !["majority", "fool", "stakes", "sudden"].includes(g.key) && <p className="text-center font-bold text-15 text-[var(--color-ink-2)]" role="status">Nobody got it.</p>}
        {/* Majority Rules: a player right every question so far, as with 2 teams (25 Nov) */}
        {g.key === "majority" && pub.mrFire && <p className="text-center text-15 font-bold">{pub.mrFire.map((f) => <span key={f.name} className="mx-2 inline-block"><span className="flame">🔥</span><bdi>{f.name}</bdi> · {f.n} in a row</span>)}</p>}
        <ContestMany pub={pub} mine={cap ? mine : null} host={false} busy={busy} act={(mv) => void send("next", { move: mv })} />
      </>)}
      {/* FOOL ME TWICE (16 Nov, the owner): the fact, the lie (captains), the answers to pick from and who'll fall for your
          lie (captains), the reveal; the host sees the truth and every lie as it comes in, and runs it */}
      {fool && pub.fool && !(sc !== "reveal" && pub.paused && !host) && (() => { const F = pub.fool, picking = sc === "pick", done = mine != null && !!pub.sent[mine];
        /* (many teams, many answers: compact, so every answer and the teams to predict fit in one screen, the owner, 16 Nov:
           from 4 teams smaller rows, from 5 two columns and the teams as one row of letters) */
        const cmp: 0 | 1 | 2 = picking ? (T.length >= 5 ? 2 : 1) : 0, seed = me.user_id + "|" + pub.qid;
        /* (the clock only: no "Fact 6 of 6" line, the tracker at the top says it, the owner, 16 Nov) */
        const head = sc !== "reveal" ? <div className="grid place-items-center"><Clock deadline={pub.deadline} left={pub.left} timeUp={pub.timeUp} size={cmp ? 48 : 60} /></div> : null;
        const sendLie = () => { const t = text.trim(); if (!t || busy) return;
          void send("answer", { text: t, k: `${pub.qid}|q` }).then((ok) => { if (ok) { setSentTxt(t); try { localStorage.setItem(lieKey, t); } catch { /* in memory only */ } } }); };
        const status = <FoolStatus teams={foolT} done={(picking ? F.picked : F.wrote) || T.map(() => false)} doing={T.length > 4 ? "…" : ": " + (picking ? FOOL.picking : FOOL.writing)} finished={T.length > 4 ? "✓" : ": " + (picking ? FOOL.picked : FOOL.lieInShort)} />;
        if (sc === "reveal" && F.rev) { const my = mine != null && !host ? F.rev.pts[mine] ?? 0 : null; return (<>
          {my != null && <YouPill {...FOOL.pill(my)} />}
          <FoolRevealAll fool={F} teams={foolT} factSize={19} id={"ph|" + F.fact + "|" + F.rev.answer} />
          {host && <Main label="Next" on={() => move("m/next")} />}
        </>); }
        if (host) return (<>
          {head}
          <FoolFact fool={F} size={18} />
          {picking && F.opts && <FoolOptions opts={F.opts} seed={seed} compact={cmp} />}
          {/* (the truth, each lie as it comes in, who's still to go: one card for every setup, components/Fool.tsx) */}
          <FoolHostCard answer={secret.answer} teams={T.map((t) => ({ name: t.name, color: t.color }))} sent={pub.sent} lies={secret.typed} picking={picking} dot={(i) => <Dot t={i} color={T[i].color} size={14} />} />
          <div className="flex flex-wrap justify-center gap-2 mt-auto pt-1">
            <button className="btn btn-sm btn-host" disabled={busy} onClick={() => move("m/pause")}>{pub.paused ? "Resume" : "Pause"}</button>
            {!picking && <button className="btn btn-sm btn-host btn-ghost" disabled={busy} onClick={() => move("m/swap")}>Change fact</button>}
            <button className="btn btn-sm btn-host" disabled={busy} onClick={() => move("m/reveal")}>Reveal now</button>
          </div>
        </>);
        /* a captain writes the lie */
        if (cap && !picking) return (<>
          {head}
          <FoolFact fool={F} size={19} />
          {done ? <p className="text-center font-bold text-16" role="status">{FOOL.lieSent(sentTxt)}</p> : (
            <div className="card flex flex-col gap-2">
              <label className="field-label !mb-0" htmlFor="mlie">{FOOL.lieLabel}</label>
              <input id="mlie" {...np.props} className="input" autoComplete="off" autoCorrect="off" spellCheck={false} maxLength={FOOL_MAX} enterKeyHint="send" value={text} onChange={(e) => setText(e.target.value)} placeholder={FOOL.suggestHint}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); sendLie(); } }} />
              {text.length >= FOOL_MAX && <div className="text-13 font-bold" style={{ color: "var(--color-gold)" }} role="status">{FOOL.limit}</div>}
              <button className="btn btn-gold btn-lg" disabled={busy || !text.trim()} onPointerDown={(e) => e.preventDefault()} onClick={sendLie}>Send</button>
              {np.hint}
              <div className="text-13 text-[var(--color-ink-3)]">{FOOL.boxLine}</div>
            </div>)}
          {!done && sugs.length > 0 && (
            <div className="card">
              <div className="eyebrow mb-2">Your team suggests. Tap one to use it.</div>
              <div className="flex flex-col gap-1">
                {sugs.map((x) => (
                  <button key={x.id} type="button" className="text-left text-15 min-h-[44px] px-2 -mx-2 rounded-[12px] active:bg-white/10" onClick={() => setText(x.text.slice(0, FOOL_MAX))}>
                    <b style={{ color: mine != null ? T[mine].color : undefined }}><bdi>{members.find((m) => m.user_id === x.user_id)?.name}</bdi>:</b> {x.text}</button>))}
              </div>
            </div>)}
          {status}
        </>);
        /* a captain picks the truth, and the team that will fall for its lie */
        if (cap && picking && F.opts && mine != null) { const needPred = foolOwn >= 0; return (
          <div className={"flex flex-col " + (cmp ? "gap-2" : "gap-4")}>
          {head}
          <FoolFact fool={F} size={cmp ? 15 : 17} />
          <FoolOptions opts={F.opts} hide={foolOwn >= 0 ? [foolOwn] : []} mine={foolSel} busy={busy} locked={done} onPick={(k) => setFoolSel(k)} seed={seed} compact={cmp}
            who={foolVotes(sugs, (u) => members.find((m) => m.user_id === u)?.name)} />
          {/* (under the answers, as with 2 teams: 21 Nov, the owner) */}
          {/* (the 2-team phone's look: small, grey, not bold, 21 Nov, the owner) */}
          <p className="text-13 text-center text-[var(--color-ink-3)]" role="status">{done ? "Picked. Wait for the reveal." : "Which one is the truth?"}</p>
          {needPred && (<>
            {/* (the team picked, or what it costs them, on the same line: one line less) */}
            <p className="text-center font-bold text-14 mt-1 truncate">Who will fall for your lie? {foolPred != null && cmp === 2 ? <bdi style={{ color: T[foolPred]?.color }}>{T[foolPred]?.name}</bdi> : <span className="font-normal text-[var(--color-ink-3)]">They lose 1.</span>}</p>
            <FoolPredict teams={foolT} me={mine} value={foolPred} busy={busy} locked={done} onPick={setFoolPred} compact={cmp === 2} />
          </>)}
          {/* (after the answers and the teams, not docked over them: a docked bar covered an answer, as the owner found on 12 Nov) */}
          {!done && <button className={"btn btn-gold btn-block " + (cmp ? "" : "btn-lg")} disabled={busy || foolSel == null || (needPred && foolPred == null)}
            onClick={() => void send("answer", { pick: foolSel, ...(needPred ? { pred: foolPred } : {}), k: `${pub.qid}|pick` })}>Lock in</button>}
          </div>); }
        /* everyone else: the fact, a lie to suggest to the captain, the answers (the captain picks) */
        return (<>
          {head}
          <FoolFact fool={F} size={cmp ? 15 : 19} />
          {/* (a player while the captain picks: a tap tells the captain which one you think is true, 25 Nov, the owner) */}
          {picking && F.opts && (mine != null && !done && !pub.paused
            ? <FoolOptions opts={F.opts} seed={seed} compact={cmp} mine={foolTap?.q === String(pub.qid) ? foolTap.k : null} locked={false}
                onPick={(k) => { setFoolTap({ q: String(pub.qid), k }); void sendAction(code, "suggest", { team: mine, qid: pub.qid, text: F.opts![k].slice(0, 80), pick: k }).catch(() => setFoolTap(null)); }} />
            : <FoolOptions opts={F.opts} seed={seed} compact={cmp} />)}
          {!picking && mine != null && !done ? (
            <SuggestBox id="msug" label={FOOL.suggest(T[mine]?.captain || "your captain")} value={sug} set={setSug} send={() => void suggest()} max={FOOL_MAX}
              placeholder={FOOL.suggestHint} np={np} limit={FOOL.limit} sent={sugSent} noFill />)
            : <Line>{mine == null ? "Eyes on the TV." : picking ? (done ? "Picked. Wait for the reveal." : foolTap?.q === String(pub.qid) ? FOOL.helpPicked(T[mine]?.captain || "Your captain") : FOOL.helpPick(T[mine]?.captain || "Your captain")) : FOOL.lieSent(null)}</Line>}
          {status}
        </>); })()}
      {!host && sc === "summary" && <Summary />}
      {!host && sc === "final" && <Final />}
      {err && <p className="field-error text-center" role="alert">{err}</p>}
    </div>);
}
