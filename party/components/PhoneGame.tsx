"use client";
import { motionOff } from "./Marquee";
import { twoDone } from "./TwoResults";
import { DishBarPhone, dishOfTwo, useDishBarShow, useDishNextHold } from "./DishBar";
import { dishPlan } from "@/lib/dishBar";
import { sktPlan } from "@/lib/stakesTable";
import { StakesTablePhone, stakesOfTwo, useStakesNextHold, useStakesTableShow } from "./StakesTable";
import { FlagNightPhone, flagOfTwo, useFlagNextHold, useFlagNightShow } from "./FlagNight";
import { fgsPlan } from "@/lib/flagNight";
import { AirportNightPhone, airportOfTwo, useAirportNextHold, useAirportNightShow } from "./AirportNight";
import { apPlan } from "@/lib/airportNight";
import { GalleryNightPhone, galleryOfTwo, useGalleryNextHold, useGalleryNightShow } from "./GalleryNight";
import { glPlan } from "@/lib/galleryNight";
import { PinNightPhone, pinOfTwo, usePinNextHold, usePinNightShow } from "./PinNight";
import { MapNightPhone, mapOfTwo, useMapNextHold, useMapNightShow } from "./MapNight";
import { mxPlan } from "@/lib/mapNight";
import { FortuneTentPhone, fortuneOfTwo, useFortuneNextHold, useFortuneShow } from "./FortuneTent";
import { ftPlan } from "@/lib/fortuneTent";
import { pnPlan } from "@/lib/pinNight";
import { DartsPubPhone, closestOfTwo, useDartsNextHold, useDartsPubShow } from "./DartsPub";
import { dpPlan } from "@/lib/dartsPub";
import { InterrogationPhone, foolOfTwo, useInterrogationNextHold, useInterrogationShow } from "./Interrogation";
import { irPlan } from "@/lib/interrogation";
import { AuctionHousePhone, auctionOfTwo, useAuctionHouseShow, useAuctionNextHold } from "./AuctionHouse";
import { PirateShipPhone, battleOfTwo, usePirateShipShow, usePirateNextHold } from "./PirateShip";
import { psPlan } from "@/lib/pirateShip";
import { ahPlan } from "@/lib/auctionHouse";
import { HighNoonPhone, highNoonOfTwo, useHighNoonNextHold, useHighNoonShow } from "./HighNoon";
import { hnPlan, hnShotsOf } from "@/lib/highNoon";
import { QuizShowPhone, quizOfTwo, useQuizNextHold, useQuizShow } from "./QuizShow";
import { qzsPlan } from "@/lib/quizShow";
import { ElectionPhone, electionOfTwo, useElectionNextHold, useElectionShow } from "./ElectionNight";
import { elPlan } from "@/lib/electionNight";
import { useRevealHold, WatchTv } from "./WatchTv";
import { movesOn, SHOW_WAIT } from "@/lib/showHold";
import { useNoTv } from "./NoTv";
import { MajorityPad as MajorityPadAll, MajorityRevealPhone, MajorityStart, WhoPlaysDuring, WhoPlaysPhone, WhoSaidWhat } from "./MajorityGame";
import { NEXT_MOVES, WAITS_FOR_NEXT } from "@/lib/tv/rules";
import { AnswerLine, AwardList, Pts, ResultTable, TitleLine, WinnerCard, YouPill, type RRow, type Tone } from "./ResultTable";
import { AirportFact } from "./Airport";
import { ClosestAnswer } from "./Closest";
import { FlagAnswer } from "./Flag";
import { PinAnswer } from "./Pin";
import { HostAnswerCard, HostAnswersCard } from "./HostAnswer";
import { AIRPORT } from "@/lib/minis/airport";
import { MAJ } from "@/lib/minis/majority";
import { RR_TOP_CAP, RR_TOP_PLAYER, rrRowSub } from "@/lib/roulette";
import { FOOL } from "@/lib/minis/fool";
import { MAP } from "@/lib/minis/map";
import { MapAnswer } from "./MapGame";
import { HostCalls } from "./HostCalls";
import { WrongAloud } from "./TeamCalls";
import { HEARD_HOST, SAID_WRONG } from "@/lib/see";
import { SAY } from "@/lib/minis/say";
import { DISH } from "@/lib/minis/dish";
import { CLOSEST } from "@/lib/minis/closest";
import { FLAG } from "@/lib/minis/flag";
import { PIN } from "@/lib/minis/pin";
import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { DECIDED, iso, MAX_BID, offBy, SD_MISS, showKm, showNum, T_AGREE, TIE_SCREENS, type LatLon, type Pub, type Secret, type Two, poss, possEnd } from "@/lib/game";
import type { Member } from "@/lib/room";
import { QMB } from "@/lib/engine";
import { joinLive, newTap, note, rpc, sb, sendAction, sendDraft } from "@/lib/supabase";
import { friendly } from "@/lib/errors";
import { Clock, useAfter, useSecondsLeft } from "./Clock";
import { RrPhone, RrPhoneReveal, rrLevelWord, rrPill, SPINNING, useSpinTap, useSpun, type RrTeam } from "./Roulette";
import { SkSub, StakesBet, StakesHostBets, StakesPhone } from "./Stakes";
import { SeeCredit, SeePicture, seeWho } from "./See";
import { FoolFact, FoolHostCard, FoolOptions, FoolRevealAll, FoolStatus, foolAwardList, foolVotes, ownIndex } from "./Fool";
import { FOOL_MAX, foolDone } from "@/lib/fool";
import { BuzzPad, buzzHand, Line, noCopy, PinBeside, ScoreSheet, SeeAsk, SuggestBox } from "./PhoneBits";
import { ING_ROW_PH, splitIng } from "./DishGame";
import { SK_TOP_CAP, SK_TOP_PLAYER, SK_TOP_REVEAL, skBetCount, skBetLine, skLevelWord, skRevealPill, skSumPill } from "@/lib/stakes";
import { MapView } from "./MapView";
import { PinMap } from "./PinMap";
import { ToSide, useSideways } from "./Side";
import { WhoAnswered } from "./WhoAnswered";
import { Dot, takeText } from "./many/PartsMany";
import { sayCount, useLiveCount } from "@/lib/liveCount";
import { FitLine } from "./Fit";
import { ComebackIntro, ComebackResult, ComebackStatus } from "./Comeback";
import { CB_TOP_CAP, CB_TOP_PLAYER, cbResultHead, cbRevealHead, cbSumPill, cbTopWatch, cbYouPill, COMEBACK_TITLE } from "@/lib/comeback";
import { AskHead, missWords, battleNeeds, Board, comebackTeams, decidedCall, decidedHead, decidedSub, FlagImg, PinPhoto, pinMarks, LifelineStrip, MiniIntro, RoundIntro, RulingPicker, ScoreBoard, silent, SuddenRules, TEAM_HEX, tieCall, tieHead, Verdict } from "./GameParts";
import { WaitMascot } from "./PhoneMascot";
import { PhoneMoments2, PhonePeeks } from "./PhoneStage";
import { BUZZ_TV, PEEK_TV } from "./TvGame";
import { GameEndReact } from "./Reactions";
import { LOSERS_SCREENS, LosersPhone } from "./LosersPick";
import { FinalShowPhone, useFinalShow } from "./FinalShow";
import { AwardShelf } from "./AwardShelf";
import { LeaderboardPhone, isResult2, useLeaderboard } from "./Leaderboard";
import { LastRoundPhoneShow, useLastRound } from "./LastRound";
import { OpeningHold } from "./Opening";
import { lastGame2, lastId } from "@/lib/lastRound";
import { MANY_COLORS } from "@/lib/many/logic";
import { reactScreen2 } from "@/lib/react";
/* (which result a tap is for: the screen and its step, the same on every phone) */
const rxKey2Pub = (pub: Pub) => pub.screen + ":" + pub.step;

const tc = (t?: 0 | 1 | null) => (t === 0 ? "var(--color-a)" : t === 1 ? "var(--color-b)" : "var(--color-gold)");
export const ANSWERING = ["ask", "steal", "miniQ", "flagQ", "seeQ", "dishQ", "mapQ", "sayQ", "pinQ", "airportQ", "majorityQ", "rouletteQ", "stakesQ", "foolWrite", "foolPick", "sudden", "battleQ", "battleTie", "comebackQ"];
/* (Russian Roulette joined on 22 Nov, the owner: players suggest, leaving the screen is flagged, as with 3 to 8 teams) */
/* captains only: the players keep quiet (and in Majority Rules everyone answers for themselves: nothing to suggest) */
/* (The Comeback: 15 seconds, the captain answers; no time for ideas to come in) */
const CAPTAINS_ONLY = ["sudden", "battleQ", "battleTie", "majorityQ", "comebackQ"];

/* The answer for the current question. Only the host's phone can read it —
   the database refuses everyone else, so a player can't peek even with the
   browser's developer tools. */
export function useSecret(code: string, on: boolean) {
  const [s, setS] = useState<Secret>({});
  useEffect(() => {
    if (!on) return;
    const pull = async () => { const { data } = await sb().from("secrets").select("data").eq("room", code).maybeSingle(); if (data) setS((data.data || {}) as Secret); };
    void pull();
    /* the push carries the answer: use it (no second trip); a 25 s read underneath as a safety net */
    const close = joinLive(() => sb().channel("secret:" + code).on("postgres_changes", { event: "*", schema: "public", table: "secrets", filter: "room=eq." + code },
      (e) => { const d = (e.new as { data?: Secret } | undefined)?.data; if (d) setS(d); else void pull(); }).subscribe());
    const t = setInterval(() => { if (document.visibilityState === "visible") void pull(); }, 25000);
    return () => { clearInterval(t); close(); };
  }, [code, on]);
  return s;
}

/* where a captain buzzes, then types (sudden death and the Battle's tie-breaker have no buzzer since 7 Nov: both type) */
/* (What Do You See? too, 12 Nov, the owner: buzz, say it out loud and type it) */
const BUZZ_SCREENS = ["dishQ", "seeQ", "airportQ"];   // (the Airport too: 29 Nov, the owner)
/* (sudden death with a host: a buzzer again, as the Cocktail or Dish, 2 Dec, the owner; with no host, still typed) */
const SD_BUZZ = (pub: Pub) => pub.screen === "sudden" && !!pub.sudden?.ready && !!pub.sudden?.buzz;
const isBuzz = (pub: Pub) => BUZZ_SCREENS.includes(pub.screen) || SD_BUZZ(pub);
const RACE = (pub: Pub) => (pub.screen === "sudden" && !!pub.sudden?.ready && !pub.sudden?.buzz) || pub.screen === "battleTie";
/* A captain's inbox: what their own players suggest for the question on
   screen, newest first, with who said it. */
type Sug = { id: number; user_id: string; text: string; pick?: number };   // (pick: Fool Me Twice, the answer a player tapped)
export function useSuggestions(code: string, qid: string | undefined, members: Member[], team: number, on: boolean) {
  const [list, setList] = useState<Sug[]>([]);
  useEffect(() => {
    setList([]);
    if (!on || !qid) return;
    const pull = async () => {
      const { data } = await sb().from("actions").select("id,user_id,payload").eq("room", code).eq("kind", "suggest").eq("payload->>qid", qid).order("id", { ascending: false }).limit(30);
      setList(((data || []) as { id: number; user_id: string; payload: { text?: string; pick?: unknown } }[]).map((a) => ({ id: a.id, user_id: a.user_id, text: String(a.payload.text || ""), ...(Number.isInteger(a.payload.pick) ? { pick: Number(a.payload.pick) } : {}) })));
    };
    void pull();
    /* a new suggestion arrives with the push: add it straight in; a 25 s read underneath as a safety net */
    const close = joinLive(() => sb().channel("sug:" + code + ":" + qid).on("postgres_changes", { event: "INSERT", schema: "public", table: "actions", filter: "room=eq." + code },
      (e) => {
        const a = e.new as { id?: number; user_id?: string; kind?: string; payload?: { qid?: string; text?: string; pick?: unknown } };
        if (a?.kind !== "suggest" || a.payload?.qid !== qid || a.id == null || !a.user_id) return;
        setList((cur) => (cur.some((x) => x.id === a.id) ? cur : [{ id: a.id!, user_id: a.user_id!, text: String(a.payload?.text || ""), ...(Number.isInteger(a.payload?.pick) ? { pick: Number(a.payload!.pick) } : {}) }, ...cur].slice(0, 30)));
      }).subscribe());
    const t = setInterval(() => { if (document.visibilityState === "visible") void pull(); }, 25000);
    return () => { clearInterval(t); close(); };
  }, [code, qid, on]);
  return list.filter((s) => members.find((m) => m.user_id === s.user_id)?.team === team);
}

function Ings({ ings, small }: { ings: string[]; small?: boolean }) {
  return (
    <ol className="grid gap-1" style={{ fontSize: small || ings.length > 7 ? 14 : 16 }}>
      {ings.map((t, i) => { const [q, n] = splitIng(t); return <li key={i} style={ING_ROW_PH}><b className="break-words">{n}</b><span className="text-[var(--color-ink-3)] text-[0.85em] break-words">{q}</span></li>; })}
    </ol>);
}
/* No pasting into an answer: typed by hand or not at all. A paste (or a
   dropped text) is refused, and the TV flags it, like leaving the screen. */
export function useNoPaste(code: string, qid?: string) {
  const noTv = useNoTv();
  const [said, setSaid] = useState(false);
  useEffect(() => { if (!said) return; const t = setTimeout(() => setSaid(false), 3500); return () => clearTimeout(t); }, [said]);
  const block = (e: { preventDefault: () => void }) => { e.preventDefault(); setSaid(true); note(code, { paste: { qid } }); };
  const props = {
    onPaste: block, onDrop: block,
    onBeforeInput: (e: React.FormEvent<HTMLInputElement>) => { const t = (e.nativeEvent as InputEvent).inputType || ""; if (/^insertFrom(Paste|Drop)/.test(t)) block(e); },
  };
  const hint = said ? <p className="text-13 font-bold text-[var(--color-no)]" role="alert">No pasting: type it yourself. {noTv ? "It's been flagged." : "The TV has been told."}</p> : null;
  return { props, hint };
}

type Send = (move: Record<string, unknown>) => void;

/* The Auction's +1: the number moves the moment you tap (the TV catches up a
   beat later), and no tap is lost while the last one is still on its way. */
function Counter({ A, fire, h, fs, children }: { A: NonNullable<Pub["auction"]>; fire: Send; h: number; fs: number; children?: React.ReactNode }) {
  const leg = `${A.leg}:${A.cat}`;
  const [opt, setOpt] = useState<{ leg: string; n: number } | null>(null);
  /* the TV has caught up: its count is the count again (and if a tap never arrives, after a while the TV's count wins) */
  useEffect(() => { if (opt && opt.leg === leg && A.count === opt.n) setOpt(null); }, [A.count, opt, leg]);
  useEffect(() => { if (!opt) return; const t = setTimeout(() => setOpt(null), 6000); return () => clearTimeout(t); }, [opt]);
  const shown = opt && opt.leg === leg ? opt.n : A.count;
  /* (and says its number on the room's live channel: the other phones and the TV show it at once, lib/liveCount) */
  const tap = (d: 1 | -1) => { const n = Math.max(0, shown + d); setOpt({ leg, n }); sayCount(leg, n); fire({ type: d > 0 ? "auction/tick" : "auction/untick" }); buzzHand(15); };
  /* Every touch counts, however fast. An iPhone can take two quick taps on the same spot for one double
     tap and never send the second "click" (GRF2: the host had to tap +1 twice, again and again), so this
     counts when the finger lifts, which comes for every touch; a click counts only from the keyboard. */
  const press = (d: 1 | -1) => ({
    onPointerUp: (e: React.PointerEvent) => { if (e.pointerType === "mouse" && e.button !== 0) return; tap(d); },
    onClick: (e: React.MouseEvent) => { if (e.detail === 0) tap(d); },
  });
  return (<>
    <div className="display text-center" style={{ fontSize: 84 }} aria-live="polite">{shown}<span className="text-[var(--color-ink-3)] text-40"> / {A.bid}</span></div>
    <button className="btn btn-gold btn-block display select-none" style={{ minHeight: h, fontSize: fs, touchAction: "manipulation" }} {...press(1)}>+1</button>
    <div className="flex gap-2 justify-center"><button className="btn btn-sm" {...press(-1)}>Undo</button>{children}</div>
  </>);
}

/* the Auction's count on a phone that isn't counting: the counting phone's number, live (lib/liveCount) */
function LiveN({ A }: { A: NonNullable<Pub["auction"]> }) { return <>{useLiveCount(`${A.leg}:${A.cat}`, A.count)}</>; }

/* ---- Majority Rules ---- */
const onList = (pub: Pub, me: Member) => !!pub.majority?.on?.some((n) => n.toLowerCase() === me.name.toLowerCase());
/* every player's (and captain's) four buttons, and at the reveal this phone's own line: one copy for every setup
   (components/MajorityGame.tsx: 25 Nov) */
function MajorityPad({ pub, me, code }: { pub: Pub; me: Member; code: string }) {
  const noTv = useNoTv(), M = pub.majority;
  if (!M) return null;
  const why = M.off?.find((x) => x.name.toLowerCase() === me.name.toLowerCase())?.why ?? null;
  return <MajorityPadAll code={code} me={me} qid={String(pub.qid)} k={`${pub.qid}|majorityQ`} options={M.options || []} onList={onList(pub, me)} why={why}
    up={pub.screen === "majorityQ" ? "q" : pub.screen === "majorityReveal" ? "reveal" : null} answer={M.reveal?.answer} paused={pub.paused} disabled={pub.tvAway} ack={pub.ack} noTv={noTv} />;
}
/* the join screen's lists, on a phone: who's here; the host takes someone off (or puts them back); with
   no host a captain asks to take an absent teammate off, and the other captain agrees, or not */
function MajorityList({ pub, me, act, during }: { pub: Pub; me: Member; act?: (move: Record<string, unknown>) => void; during?: boolean }) {
  const L = pub.majority?.list || [], A = pub.majority?.ask, T = pub.teams, host = me.role === "host", cap = me.role === "captain";
  const left = useSecondsLeft(A?.until);
  /* (during the game, no host: only the captains, their own team's list folded away, the other captain's request in sight) */
  if (during && !cap) return null;
  const Each = during ? WhoPlaysDuring : WhoPlaysPhone;
  return (
    <div className="flex flex-col gap-3">
      {A && cap && me.team !== A.team && act && (
        <div className="card flex flex-col gap-2" style={{ borderColor: "var(--color-gold)" }}>
          <p className="text-15"><b>{T[A.team].name}</b> ask to take <b>{A.name}</b> off their list: they&rsquo;re not on the game screen. Agree? ({left} s)</p>
          <div className="grid grid-cols-2 gap-2"><button className="btn btn-gold" onClick={() => act({ type: "ui/mrOutOk", v: true })}>Agree</button><button className="btn" onClick={() => act({ type: "ui/mrOutOk", v: false })}>No, keep them</button></div>
        </div>)}
      {A && !(cap && me.team !== A.team) && <p className="text-center text-13 text-[var(--color-ink-2)]">Asking to take {A.name} off {poss(T[A.team].name)} list…</p>}
      {/* (every phone its own team's list, the host every team's: one copy for every setup, components/MajorityGame.tsx: 25 Nov) */}
      <Each teams={[0, 1].map((t) => ({ name: T[t].name, color: tc(t as 0 | 1) }))} list={L} me={{ name: me.name, team: me.team ?? null }} host={host}
        onToggle={act ? (name) => act({ type: "ui/mrOut", name }) : undefined}
        ask={(x) => (cap && me.team === x.team && !x.here && !x.out && !A && act ? () => act({ type: "ui/mrOut", name: x.name }) : null)} />
    </div>);
}

/* THE HOST'S PHONE: the answer always on top, one main button, judging only
   when there's something to judge. */
/* the leaderboard on a phone (components/Leaderboard.tsx): "Look at the TV", or with no TV the board itself */
/* (at the losers' pick too, as on the TV: it used to wait for the next game's opening, and say "Look at the TV" there
   for 8 seconds after the TV had moved on: 4 Dec, the owner) */
/* (and with no TV, the last round after it, as the night's last game opens; the game's opening waits for it:
   components/LastRound.tsx, 2 Dec) */
function Lb2({ pub, code, children }: { pub: Pub; code?: string; children?: ReactNode }) {
  const rows = useLeaderboard(code, pub.screen, isResult2(pub.screen), /Intro$/.test(pub.screen) || pub.screen === "losersPick", pub.teams.map((t, i) => ({ name: t.name, score: t.score, color: MANY_COLORS[i] })));
  const noTv = useNoTv(), lr = useLastRound(lastId(code, pub.screen + pub.r, pub.teams.map((t) => t.score)), noTv && lastGame2(pub), false, !!rows);
  return <OpeningHold.Provider value={lr.hold}><LeaderboardPhone rows={rows} />{lr.show && <LastRoundPhoneShow teams={pub.teams.map((t, i) => ({ name: t.name, score: t.score, color: MANY_COLORS[i] }))} />}{children}</OpeningHold.Provider>;
}
/* the losers pick (30 Nov, the owner): the picking captain's menu; everyone else the line (components/LosersPick.tsx) */
const losersOn = (pub: Pub) => !!pub.losers && !pub.intro && LOSERS_SCREENS.includes(pub.screen);
/* the winner's moment, with no TV, on every phone (components/FinalShow.tsx) */
function Final2({ pub, code }: { pub: Pub; code?: string }) {
  const noTv = useNoTv(), w = pub.winner;
  const on = useFinalShow(code ? `${code}:${pub.step}` : null, noTv && pub.screen === "final" && (w === 0 || w === 1));
  if (!on) return null;
  return <FinalShowPhone teams={pub.teams.map((t, i) => ({ name: t.name, score: t.score, color: MANY_COLORS[i] }))} order={w === 1 ? [{ team: 1, place: 1 }, { team: 0, place: 2 }] : [{ team: 0, place: 1 }, { team: 1, place: 2 }]} />;
}
/* the Cocktail or Dish's result, with no TV, on every phone, the whole screen (components/DishBar.tsx, 2 Dec) */
function Dish2({ pub, code, me }: { pub: Pub; code?: string; me?: number | null }) {
  const noTv = useNoTv(), d = noTv ? dishOfTwo(pub) : null;
  const s = useDishBarShow(code ? `${code}:${pub.step}` : null, !!d && !pub.paused, d);
  return s.show && d ? <DishBarPhone d={d} me={me} hold={s.again} /> : null;
}
/* Secret Stakes' result, with no TV, on every phone, under the phone's header (components/StakesTable.tsx, 3 Dec) */
function Stakes2({ pub, code }: { pub: Pub; code?: string }) {
  const noTv = useNoTv(), d = noTv ? stakesOfTwo(pub) : null;
  const s = useStakesTableShow(code ? `${code}:${pub.step}` : null, !!d && !pub.paused, d);
  return s.show && d ? <StakesTablePhone d={d} hold={s.again} /> : null;
}
/* Guess the Flag's result, medal night, with no TV, on every phone, under the phone's header (components/FlagNight.tsx, 3 Dec) */
function Flag2({ pub, code }: { pub: Pub; code?: string }) {
  const noTv = useNoTv(), d = noTv ? flagOfTwo(pub) : null;
  const s = useFlagNightShow(code ? `${code}:${pub.step}` : null, !!d && !pub.paused, d);
  return s.show && d ? <FlagNightPhone d={d} hold={s.again} /> : null;
}
/* Guess the Airport's result, the departures hall, with no TV, on every phone, under the phone's header (components/AirportNight.tsx, 3 Dec) */
/* What Do You See?'s result, opening night at the gallery, with no TV, on every phone, under the phone's header (components/GalleryNight.tsx, 3 Dec) */
/* Closest To Wins' result, the darts pub, with no TV, on every phone, under the phone's header (components/DartsPub.tsx, 3 Dec) */
function Closest2({ pub, code }: { pub: Pub; code?: string }) {
  const noTv = useNoTv(), d = noTv ? closestOfTwo(pub) : null;
  const s = useDartsPubShow(code ? `${code}:${pub.step}` : null, !!d && !pub.paused, d);
  return s.show && d ? <DartsPubPhone d={d} hold={s.again} /> : null;
}
/* Fool Me Twice's result, the interrogation room, with no TV, on every phone, under the phone's header (components/Interrogation.tsx, 3 Dec) */
function Fool2({ pub, code }: { pub: Pub; code?: string }) {
  const noTv = useNoTv(), d = noTv ? foolOfTwo(pub) : null;
  const s = useInterrogationShow(code ? `${code}:${pub.step}` : null, !!d && !pub.paused, d);
  return s.show && d ? <InterrogationPhone d={d} hold={s.again} /> : null;
}
/* The Auction's result, the auction house, with no TV, on every phone, under the phone's header (components/AuctionHouse.tsx, 3 Dec) */
function Auction2({ pub, code }: { pub: Pub; code?: string }) {
  const noTv = useNoTv(), d = noTv ? auctionOfTwo(pub) : null;
  const s = useAuctionHouseShow(code ? `${code}:${pub.step}` : null, !!d && !pub.paused, d);
  return s.show && d ? <AuctionHousePhone d={d} hold={s.again} /> : null;
}
/* Battle of the Captains' result, the pirate ship, with no TV, on every phone, under the phone's header (components/PirateShip.tsx, 4 Dec) */
function Battle2({ pub, code }: { pub: Pub; code?: string }) {
  const noTv = useNoTv(), d = noTv ? battleOfTwo(pub) : null;
  const s = usePirateShipShow(code ? `${code}:${pub.step}` : null, !!d && !pub.paused, d);
  return s.show && d ? <PirateShipPhone d={d} hold={s.again} /> : null;
}
/* Drop the Pin's result, the skydive, with no TV, on every phone, under the phone's header (components/PinNight.tsx, 3 Dec) */
function Pin2({ pub, code }: { pub: Pub; code?: string }) {
  const noTv = useNoTv(), d = noTv ? pinOfTwo(pub) : null;
  const s = usePinNightShow(code ? `${code}:${pub.step}` : null, !!d && !pub.paused, d);
  return s.show && d ? <PinNightPhone d={d} hold={s.again} /> : null;
}
/* Guess the Map's result, the expedition map, with no TV, on every phone, under the phone's header (components/MapNight.tsx, 4 Dec) */
function Map2({ pub, code }: { pub: Pub; code?: string }) {
  const noTv = useNoTv(), d = noTv ? mapOfTwo(pub) : null;
  const s = useMapNightShow(code ? `${code}:${pub.step}` : null, !!d && !pub.paused, d);
  return s.show && d ? <MapNightPhone d={d} hold={s.again} /> : null;
}
/* Don't Say the Same as Me's result, the fortune teller's tent, with no TV, on every phone, under the phone's header (components/FortuneTent.tsx, 4 Dec) */
function Say2({ pub, code }: { pub: Pub; code?: string }) {
  const noTv = useNoTv(), d = noTv ? fortuneOfTwo(pub) : null;
  const s = useFortuneShow(code ? `${code}:${pub.step}` : null, !!d && !pub.paused, d);
  return s.show && d ? <FortuneTentPhone d={d} hold={s.again} /> : null;
}
function See2({ pub, code }: { pub: Pub; code?: string }) {
  const noTv = useNoTv(), d = noTv ? galleryOfTwo(pub) : null;
  const s = useGalleryNightShow(code ? `${code}:${pub.step}` : null, !!d && !pub.paused, d);
  return s.show && d ? <GalleryNightPhone d={d} hold={s.again} /> : null;
}
function Airport2({ pub, code }: { pub: Pub; code?: string }) {
  const noTv = useNoTv(), d = noTv ? airportOfTwo(pub) : null;
  const s = useAirportNightShow(code ? `${code}:${pub.step}` : null, !!d && !pub.paused, d);
  return s.show && d ? <AirportNightPhone d={d} hold={s.again} /> : null;
}
/* Russian Roulette's result, High Noon, with no TV, on every phone, under the phone's header (components/HighNoon.tsx, 3 Dec) */
function Roulette2({ pub, code }: { pub: Pub; code?: string }) {
  const noTv = useNoTv(), d = noTv ? highNoonOfTwo(pub) : null;
  const s = useHighNoonShow(code ? `${code}:${pub.step}` : null, !!d && !pub.paused, d);
  return s.show && d ? <HighNoonPhone d={d} hold={s.again} /> : null;
}
/* the end of a round of Standard Trivia, with no TV, on every phone, under the phone's header (components/QuizShow.tsx, 3 Dec) */
function Quiz2({ pub, code }: { pub: Pub; code?: string }) {
  const noTv = useNoTv(), d = noTv ? quizOfTwo(pub) : null;
  const s = useQuizShow(code ? `${code}:${pub.step}` : null, !!d && !pub.paused, d);
  return s.show && d ? <QuizShowPhone d={d} hold={s.again} /> : null;
}
/* Majority Rules' result, election night, with no TV, on every phone, under the phone's header (components/ElectionNight.tsx, 3 Dec) */
function Election2({ pub, code }: { pub: Pub; code?: string }) {
  const noTv = useNoTv(), d = noTv ? electionOfTwo(pub) : null;
  const s = useElectionShow(code ? `${code}:${pub.step}:${d?.pending ? "p" : "d"}` : null, !!d && !pub.paused, d);
  return s.show && d ? <ElectionPhone key={d.pending ? "p" : "d"} d={d} hold={s.again} /> : null;
}
function Losers2({ pub, me, code }: { pub: Pub; me?: Member; code?: string }) {
  return <LosersPhone L={pub.losers!} teams={pub.teams} mine={me?.team ?? null} captain={me?.role === "captain"} deadline={pub.deadline} left={pub.left} timeUp={pub.timeUp} held={!!pub.showing}
    send={(move) => (code ? sendAction(code, "next", { move, step: pub.step, on: pub.screen, tap: newTap() }) : undefined)} />;
}
export function HostGame(p: { pub: Pub; secret: Secret; send: Send; busy: boolean; fire?: Send }) {
  return <>{losersOn(p.pub) ? <Losers2 pub={p.pub} /> : <HostGameBody {...p} />}<Lb2 pub={p.pub}><Final2 pub={p.pub} /><Dish2 pub={p.pub} /><Stakes2 pub={p.pub} /><Flag2 pub={p.pub} /><Airport2 pub={p.pub} /><See2 pub={p.pub} /><Pin2 pub={p.pub} /><Map2 pub={p.pub} /><Say2 pub={p.pub} /><Closest2 pub={p.pub} /><Fool2 pub={p.pub} /><Auction2 pub={p.pub} /><Battle2 pub={p.pub} /><Roulette2 pub={p.pub} /><Quiz2 pub={p.pub} /><Election2 pub={p.pub} /><PhoneMoments2 pub={p.pub} /></Lb2></>;
}
function HostGameBody({ pub, secret: raw, send, busy, fire = send }: { pub: Pub; secret: Secret; send: Send; busy: boolean; fire?: Send }) {
  const noTv = useNoTv(), sideways = useSideways();
  const T = pub.teams, turn = pub.turn ?? 0;
  /* only trust the secret when it belongs to this very screen: the question
     and the answer travel separately, and the answer must never be the last one */
  const fresh = !pub.qid || (raw.qid === pub.qid && (raw.step ?? 0) >= pub.step);
  const secret: Secret = fresh ? raw : {};
  const loading = !!pub.qid && !fresh;
  const rrSpun = useSpun(pub.roulette?.spinAt);   // Russian Roulette: the answers once the barrel stops
  const spinTap = useSpinTap(`${pub.screen}|${pub.roulette?.spinAt ?? ""}|${pub.mini?.leg ?? ""}`);   // Spin, once tapped
  /* A ruling on a reveal is a switch, and it shows the moment it's tapped (the TV confirms a beat later):
     on a slow server a tap looked like it did nothing (20 Oct). Unconfirmed after 8 s, the TV's call shows again. */
  const [picked, setPicked] = useState<Record<string, boolean>>({});
  const pickKey = (t: 0 | 1) => `${pub.qid}|${pub.screen}|${t}`;
  const okNow = `${pub.reveal?.ok?.[0]}|${pub.reveal?.ok?.[1]}`;
  useEffect(() => { setPicked({}); }, [pub.qid, pub.screen, okNow]);
  /* (Next waits while a captain's contest waits for the host's ruling: the 4 Nov audit, 3.11) */
  /* Majority Rules during the game: the host's list, folded away (a change counts from the next question: 25 Nov) */
  /* (who said what: the host's small table, at each reveal and the result, 30 Nov) */
  const MrTable = () => <WhoSaidWhat log={pub.mrLog} teams={[0, 1].map((t) => ({ name: T[t].name, color: tc(t as 0 | 1) }))} />;
  const MrDuring = () => <WhoPlaysDuring teams={[0, 1].map((t) => ({ name: T[t].name, color: tc(t as 0 | 1) }))} list={pub.majority?.list || []} me={{ name: "", team: null }} host busy={busy}
    onToggle={(name) => fire({ type: "ui/mrOut", name })} />;
  const Main = ({ label, move, off, flat }: { label: string; move: Record<string, unknown>; off?: boolean; flat?: boolean }) => {
    /* (one of the night's moments playing on the TV: it waits for it, lib/showHold.ts, 2 Dec) */
    if (pub.showing && movesOn(move.type)) return NEXT_WAITS;
    const wait = !!pub.contest && NEXT_MOVES.has(String(move.type));
    /* (not docked meanwhile: sideways, the docked button sat over the contest's two buttons: the 4 Nov audit, 1.20) */
    if (wait) return <p className="text-center text-13 text-[var(--color-ink-3)] mt-auto" role="status">{label} comes back once you&rsquo;ve ruled on the contest.</p>;
    const spin = label === "Spin";
    return <button className={"btn btn-gold btn-lg btn-block mt-auto" + (flat ? "" : " dock")} disabled={busy || off || (spin && spinTap.pending)} onClick={() => { if (spin) spinTap.press(); send(move); }}>{spin && spinTap.pending ? SPINNING : label}</button>; };
  /* the host's private answer: the one box on this phone that isn't a button, so it can't be missed */
  const AnswerCard = () => loading ? <Line>Getting the answer…</Line> : secret.you ? (
    <div className="card cue-card" style={{ borderColor: "rgba(245,197,24,.5)", background: "rgba(245,197,24,.08)" }}>
      <div className="eyebrow" style={{ color: "var(--color-gold)" }}>This one&rsquo;s about you</div>
      <div className="display text-32 mt-1" style={{ color: "var(--color-gold)" }}>You know the answer</div>
      <div className="text-13 text-[var(--color-ink-2)] mt-1">Tap Right or Wrong for what they say.</div>
    </div>) : secret.answer ? (
    /* (one card for every setup and game: components/HostAnswer.tsx) */
    <HostAnswerCard answer={pub.screen === "miniQ" && Number.isFinite(Number(secret.answer)) ? showNum(Number(secret.answer)) : secret.answer} notes={pub.screen === "sayQ" ? SAY.hostNote(false) : secret.notes} accept={secret.accept}
      eyebrow={pub.screen === "sayQ" ? SAY.hostEyebrow : undefined} />) : null;
  /* a big outcome headline, no box */
  const Big = ({ eyebrow, text, color, size = 36, sub }: { eyebrow?: string; text: React.ReactNode; color?: string; size?: number; sub?: React.ReactNode }) => (
    <div className="text-center flex flex-col gap-1" role="status">
      {eyebrow && <div className="eyebrow">{eyebrow}</div>}
      <div className="display leading-tight" style={{ fontSize: size, color: color ?? "var(--color-gold)" }}>{text}</div>
      {sub && <div className="text-14 text-[var(--color-ink-2)]">{sub}</div>}
    </div>);
  /* what a team's captain typed */
  const Said = ({ t, text, empty, label }: { t: 0 | 1; text?: string | null; empty: string; label?: string }) => (
    <div className="text-center">
      <div className="eyebrow" style={{ color: tc(t) }}>{label ?? T[t].name}</div>
      {text ? <div className="font-bold text-22 leading-snug">{text}</div> : <div className="text-14 text-[var(--color-ink-3)] mt-0.5">{empty}</div>}
    </div>);
  /* the host's reveal: who takes it, big, as with 3 to 8 teams (23 Nov) */
  const HostHead = () => { const w = pub.reveal?.w; const h = takeText(w === "tie" ? [0, 1] : w === 0 || w === 1 ? [w] : [], ([0, 1] as const).map((t) => ({ name: T[t].name, color: tc(t) }))); return <Big text={h.text} color={h.color} size={32} />; };
  /* who has answered, ticked as each team sends, and what it sent under its name (one card, every setup: 23 Nov) */
  /* (only: the teams that answer this one, the Comeback's: 25 Nov) */
  const Who = ({ nums, only }: { nums?: boolean; only?: number[] }) => { const ts = ([0, 1] as const).filter((t) => !only || only.includes(t)); const typed = (t: 0 | 1) => nums ? (secret.guesses?.[t] != null ? [showNum(secret.guesses[t]!)] : null) : (loading ? null : secret.typed?.[t]) ?? pub.said?.[t];
    return <WhoAnswered head={`${ts.filter((t) => pub.sent?.[t]).length} of ${ts.length} teams answered`} oneCol
      rows={ts.map((t) => { const x = typed(t), on = !!pub.sent?.[t]; return { key: t, name: T[t].name, color: tc(t), dot: <Dot t={t} color={tc(t)} size={14} />, lit: on,
        status: on ? "✓ in" : "waiting", statusColor: on ? "var(--color-ok)" : "var(--color-ink-3)",
        typed: x?.length ? <div className="text-14 font-bold leading-snug pl-[22px] break-words"><bdi>{x.join("  /  ")}</bdi>{pub.saidLate === t && <span className="text-13 font-semibold text-[var(--color-ink-3)]"> (after time&rsquo;s up)</span>}</div>
          : !nums && pub.heard?.[t] === false ? <div className="text-14 leading-snug pl-[22px]"><WrongAloud /></div> : null }; })} />; };
  const Typed = ({ t }: { t: 0 | 1 }) => {
    /* what they typed comes with the screen itself, so it shows before the secret (the answer, the app's call) lands */
    const x = (loading ? null : secret.typed?.[t]) ?? pub.said?.[t];
    return <Said t={t} text={x?.join("  /  ")} label={x ? `${T[t].name} typed${pub.saidLate === t ? " after time’s up" : ""}` : T[t].name} empty={pub.timeUp ? "No answer" : `Waiting for ${poss(T[t].name)} captain to type…`} />;
  };
  /* RIGHT / WRONG under the answer, once there IS an answer (or the clock ran out with none: then the
     app suggests WRONG). The app's call is pre-selected; either button rules. `aloud`: the Battle with a
     host is answered out loud, so the buttons are there from the start, with no suggestion. */
  /* `heard`: the buzzer (2 Dec, the owner): the team that buzzed can say it out loud instead of typing it, so the buttons
     are there from the buzz, with no suggestion, and rule on what was said (ui/heard); once something's typed, on that */
  const Judge = ({ t, right, wrong, aloud, heard }: { t: 0 | 1; right: Record<string, unknown>; wrong: Record<string, unknown>; aloud?: boolean; heard?: boolean }) => {
    const x = !loading && !!secret.typed?.[t], late = !x && !!pub.timeUp;
    if (heard && !x && !(pub.said?.[t]?.length)) return (<><p className="text-center text-13 text-[var(--color-ink-2)]">{HEARD_HOST}</p>
      <RulingPicker value={null} app={null} busy={busy || loading} label={`Rule on ${poss(T[t].name)} answer`} onPick={(v) => send({ type: "ui/heard", t, v })} /></>);
    if (!x && !late && !aloud) return null;
    const app = x ? secret.match?.[t] ?? null : late ? false : null;
    return (<>{app != null && <p className="text-center text-13 text-[var(--color-ink-2)]">The game&rsquo;s call is filled in. Tap one to rule.</p>}
      <RulingPicker value={app} app={app} busy={busy || loading} label={`Rule on ${poss(T[t].name)} answer`} onPick={(v) => send(v ? right : wrong)} /></>);
  };
  /* the reveal screens: each team's answer, and its ruling beside it, which the host can always flip */
  /* the host's calls at a reveal: one copy for every setup (components/HostCalls.tsx) */
  /* (only: the teams with a call, the Comeback's; its type "ui/flip" turns its call over, by the call's id: 25 Nov) */
  const Rulings = ({ type, say, sub, neg, only }: { type: string; say?: boolean; empty?: string; sub?: (t: 0 | 1) => React.ReactNode; neg?: (t: 0 | 1) => string | undefined; only?: number[] }) =>
    <HostCalls say={say} busy={busy} calls={([0, 1] as const).filter((t) => !only || only.includes(t)).map((t) => { const k = pickKey(t), v = k in picked ? picked[k] : pub.reveal?.ok?.[t];
      return { t, name: T[t].name, color: tc(t), typed: pub.reveal?.typed?.[t]?.[0], value: v, app: pub.reveal?.app?.[t], sub: sub?.(t), neg: neg?.(t), aloud: pub.heard?.[t] === false,
        onPick: (nv: boolean) => { const id = type === "ui/flip" ? (pub.calls || []).find((c) => c.team === t)?.id : null; if (type === "ui/flip" && id == null) return;
          setPicked((c) => ({ ...c, [k]: nv })); setTimeout(() => setPicked((c) => { if (!(k in c)) return c; const n = { ...c }; delete n[k]; return n; }), 8000); fire(type === "ui/flip" ? { type, id, v: nv } : { type, t, v: nv }); } }; })} />;
  /* a results screen: exactly what the players see, and the host's button */
  const resultHeld = useTwoHold(pub), dishHeld = useDishNext2(pub);
  const Results = ({ children, act }: { children: React.ReactNode; act?: Send }) => (
    <div className="flex flex-col gap-4 flex-1">
      <OnScreen pub={pub} />
      <Result pub={pub} host act={act} />
      {/* (the host sees the result at once; Next waits until the TV has shown it, so it can't be skipped by mistake) */}
      {resultHeld ? NEXT_WAITS : children}
    </div>);
  /* (short, small and gold, side by side: the owner, 11 Nov) */
  const Exit = () => pub.showing ? NEXT_WAITS : (
    <div className="mt-auto flex flex-col gap-2">
      <div className="grid grid-cols-2 gap-2">
        <button className="btn btn-gold" onClick={() => send({ type: "ui/again" })}>Play again</button>
        {/* home on this phone too, even if the TV is slow to answer */}
        <button className="btn btn-gold-line" onClick={() => { send({ type: "ui/exit" }); setTimeout(() => location.assign("/"), 2500); }}>Exit</button>
      </div>
      <p className="text-center text-13 text-[var(--color-ink-3)]">Play again: same teams. Exit takes every phone{noTv ? "" : " and the TV"} back to the home screen.</p>
    </div>);
  const Small = ({ label, move, ghost }: { label: string; move: Record<string, unknown>; ghost?: boolean }) =>
    <button className={"btn btn-sm btn-host " + (ghost ? "btn-ghost" : "")} disabled={busy} onClick={() => send(move)}>{label}</button>;
  const Pause = () => (!pub.tvAway && (pub.deadline || pub.left) ? <Small label={pub.deadline ? "Pause" : "Resume"} move={{ type: "ui/pause", on: pub.deadline ? "pause" : "resume" }} /> : null);
  const Waiting = ({ children }: { children: React.ReactNode }) => <Line className="mt-auto">{children}</Line>;

  if (pub.lifeline) return (
    <div className="flex flex-col gap-4 flex-1">
      <Big eyebrow={`Lifeline · ${T[pub.lifeline.team].name}`} text={pub.lifeline.key === "friend" ? "Call a Friend" : "Double Dip"}
        sub={pub.lifeline.key === "friend"
          ? <>Before the captain says a word, read this to the friend: &ldquo;Hi, quick quiz question. No ChatGPT, no Google, no asking anyone else. Straight off the top of your head. Ready?&rdquo;{pub.lifeline.wait && <> Then tap Start the call: the {pub.timers?.friend ?? 30} seconds start.</>}</>
          : "The captain gets two answers on this one. Either one right counts."} />
      {pub.lifeline.key === "friend" && <div className="flex flex-col items-center gap-2"><Clock deadline={pub.lifeline.deadline} left={pub.lifeline.left} size={90} timeUp={!pub.lifeline.deadline && !pub.lifeline.left} />
        {pub.lifeline.wait ? <button className="btn btn-gold btn-lg" onClick={() => fire({ type: "ui/startCall" })}>Start the call</button>
          : (pub.lifeline.deadline || pub.lifeline.left) && <button className="btn btn-sm" onClick={() => fire({ type: "ui/pauseFriend" })}>{pub.lifeline.deadline ? "Pause the call" : "Resume the call"}</button>}</div>}
      <p className={qCls(pub.question)}>{pub.question}</p>
      <AnswerCard />
      <Main label="Back to the question" move={{ type: "ui/closeLifeline" }} />
    </div>);

  const mk = pub.mini?.key ? ({ saysame: "say" } as Record<string, string>)[pub.mini.key] || pub.mini.key : undefined, S = pub.summary;
  const screen = HostScreen();
  return <>{<AwayCard pub={pub} />}{screen}</>;
  function HostScreen() {
  switch (pub.screen) {
    case "roundIntro": return (
      <div className="flex flex-col gap-4 flex-1">
        <RoundIntro pub={pub} size="phone" />
        {/* whether the captains have armed Double Points yet, before the host starts (the 4 Nov audit, 3.11) */}
        {!pub.noLl && <p className="text-center text-13 text-[var(--color-ink-2)]" role="status">Double Points: {([0, 1] as const).map((t) => <span key={t}>{t ? " · " : ""}<b style={{ color: tc(t) }}>{T[t].name}</b> {pub.dbl?.[t] ? "armed" : T[t].ll?.dbl === false ? "used" : "not armed"}</span>)}</p>}
        <Main label={`Start: question for ${T[pub.first ?? 0].name}`} move={{ type: "round/begin" }} />
      </div>);
    case "ask": case "steal": return (
      <div className="flex flex-col gap-3 flex-1">
        {/* (sideways, the top line and the clock go to the left column; the question stays on the right, under the scores
           it was cut off: the owner, 13 Nov) */}
        <ToSide order={2}><AskHead pub={pub} size="phone" /></ToSide>
        <div className="flex items-start gap-3">
          <p className={qCls(pub.question) + " leading-snug flex-1"}>{pub.question}</p>
          <ToSide order={9} className="side-clock"><Clock deadline={pub.deadline} left={pub.left} timeUp={pub.timeUp} size={60} /></ToSide>
        </div>
        <AnswerCard />
        <div className="flex flex-col gap-2 mt-auto">
          <Typed t={turn} />
          <Judge t={turn} right={{ type: pub.screen === "steal" ? "round/judgeSteal" : "round/judge", v: true }} wrong={{ type: pub.screen === "steal" ? "round/judgeSteal" : "round/judge", v: false }} />
        </div>
        <div className="flex flex-wrap gap-2 justify-center">
          {/* (once the answer is in, its clock has stopped for your call: nothing to pause) */}
          {!pub.sent?.[turn] && <Pause />}
          {pub.screen === "ask" && <Small ghost label="Change question" move={{ type: "round/swap" }} />}
        </div>
      </div>);
    /* one table, with Change in each row (the owner's pick on the 4 Nov audit, 3.5: the calls were listed twice) */
    case "answer": return <Results act={send}><Calls pub={pub} host cardOnly busy={busy} act={send} /><Main label="Next" move={{ type: "round/afterAnswer" }} /></Results>;
    /* sudden death, a question nobody got: the answer's screen as it is, Next the next question (2 Dec, the owner) */
    case "suddenMiss": return <Results act={send}><Calls pub={pub} host cardOnly busy={busy} act={send} /><Main label="Next" move={{ type: "sudden/next" }} /></Results>;
    /* (Next waits until the TV's game-show studio has shown it: components/QuizShow.tsx, 3 Dec) */
    case "roundScore": return <Results>{dishHeld ? NEXT_WAITS : <Main label="Next" move={{ type: "round/next" }} />}</Results>;
    case "sudden": return !pub.sudden?.ready ? (
      <div className="flex flex-col gap-4 flex-1">
        <Big size={40} text="Sudden death" />
        <SuddenRules pub={pub} size="phone" />
        <Main label="Start" move={{ type: "sudden/go" }} />
      </div>) : (
      <div className="flex flex-col gap-3 flex-1">
        {/* (with a host, the buzzer: the question and the clock, the answer, then who buzzed, what they typed, Right or
           Wrong; Pause, Neither and Change question while nobody has: as the Cocktail or Dish, 2 Dec, the owner) */}
        <div className="flex items-start gap-3">
          <p className={qCls(pub.question) + " leading-snug flex-1"}>{pub.question}</p>
          {pub.sudden.buzz && <ToSide order={9} className="side-clock"><Clock deadline={pub.deadline} left={pub.left} timeUp={pub.timeUp} size={60} /></ToSide>}
        </div>
        <AnswerCard />
        <Calls pub={pub} host busy={busy} act={send} />
        {pub.sudden.buzz ? (pub.buzz != null ? (<div className="flex flex-col gap-2 mt-auto">
          <div className="display text-26 text-center" style={{ color: tc(pub.buzz) }}>{T[pub.buzz].name} buzzed</div>
          <Typed t={pub.buzz} />
          <Judge t={pub.buzz} right={{ type: "ui/sdRight" }} wrong={{ type: "ui/sdWrong" }} heard />
          {!secret.typed?.[pub.buzz] && pub.sudden.typeBy && <div className="flex items-center justify-center gap-3 text-14 text-[var(--color-ink-2)]"><Clock deadline={pub.sudden.typeBy} size={48} />to type it</div>}
        </div>) : (<>
          <Line>Waiting for a buzz…{[0, 1].filter((t) => pub.out?.[t]).map((t) => ` ${T[t].name} are out.`).join("")}</Line>
          <div className="flex flex-wrap gap-2 justify-center mt-auto"><Pause /><Small label="Neither, next question" move={{ type: "sudden/win", w: "none" }} /><Small ghost label="Change question" move={{ type: "sudden/swap" }} /></div>
        </>)) : pub.buzz != null ? (<div className="flex flex-col gap-2 mt-auto">
          <div className="display text-26 text-center" style={{ color: tc(pub.buzz) }}>{T[pub.buzz].name} answered first</div>
          <Typed t={pub.buzz} />
          <Judge t={pub.buzz} right={{ type: "ui/sdRight" }} wrong={{ type: "ui/sdWrong" }} />
        </div>) : (<>
          <Waiting>Waiting for the captains&rsquo; answers…{pub.out?.some(Boolean) ? ` (${T[pub.out[0] ? 0 : 1].name} are out)` : ""}</Waiting>
          <div className="flex gap-2 justify-center">
            <Small label="Neither, next question" move={{ type: "sudden/win", w: "none" }} />
            <Small ghost label="Change question" move={{ type: "sudden/swap" }} />
          </div>
        </>)}
      </div>);
    /* (no list of calls here: sudden death's last one showed as a stray row under the awards: the 4 Nov audit, 1.17) */
    case "final": return <Results><Exit /></Results>;

    /* ---- The Comeback: Start, or (quieter) skip it; the question and its answer; the call, which the host can change; the result ---- */
    case "comebackIntro": return (
      <div className="flex flex-col gap-4 flex-1">
        <ComebackTop pub={pub} />
        <div className="flex flex-col gap-2 mt-auto">
          {pub.showing ? NEXT_WAITS : <><button className="btn btn-gold btn-lg btn-block" disabled={busy} onClick={() => send({ type: "comeback/start" })}>Start</button>
          <div className="flex justify-center"><Small ghost label="Skip the comeback" move={{ type: "comeback/skip" }} /></div></>}
        </div>
      </div>);
    /* (the question, the reveal and the result: the same screens as with 3 to 8 teams, 25 Nov, the owner) */
    case "comebackQ": return (
      <div className="flex flex-col gap-3 flex-1">
        <ComebackTop pub={pub} />
        <p className={qCls(pub.question, 20) + " leading-snug text-center"}>{pub.question}</p>
        <div className="grid place-items-center main-clock"><Clock deadline={pub.deadline} left={pub.left} timeUp={pub.timeUp} size={90} /></div>
        <AnswerCard />
        <Who only={pub.comeback?.teams} />
        <div className="flex flex-wrap gap-2 justify-center mt-auto"><Pause /><Small ghost label="Change question" move={{ type: "comeback/swap" }} /><Small label="Reveal now" move={{ type: "ui/reveal" }} /></div>
      </div>);
    case "comebackReveal": return (
      <div className="flex flex-col gap-3 flex-1">
        {pub.reveal && <AnswerLine question={pub.question} answer={pub.reveal.answer} fact={pub.reveal.notes} />}
        <Rulings type="ui/flip" only={pub.comeback?.teams} />
        {pub.comeback && pub.reveal && (() => { const c = pub.comeback, h = cbRevealHead(c.teams.filter((t) => pub.reveal?.ok?.[t]), c.i >= c.of, comebackTeams(pub)); return <Big text={h.text} color={h.color} size={32} />; })()}
        <Calls pub={pub} host cardOnly busy={busy} act={send} />
        <Main label="Next" move={{ type: "ui/next" }} />
      </div>);
    case "comebackSummary": return (
      <div className="flex flex-col gap-4 flex-1">
        {pub.comeback && (() => { const h = cbResultHead(pub.comeback, comebackTeams(pub)); return <TitleLine eyebrow={COMEBACK_TITLE} text={h.text} color={h.color} />; })()}
        <ComebackTop pub={pub} />
        <Main label="Next" move={{ type: "comeback/done" }} />
      </div>);

    /* ---- the mini-games ---- */
    case "miniIntro": case "flagIntro": case "dishIntro": case "mapIntro": case "auctionIntro": case "sayIntro": case "pinIntro": case "airportIntro": case "majorityIntro": case "rouletteIntro": case "stakesIntro": case "seeIntro": case "foolIntro": case "battleIntro": return (
      <div className="flex flex-col gap-4 flex-1">
        <MiniIntro pub={pub} size="phone" />
        {/* (the rules, then who plays, then Start: the 3-to-8 order, every setup: 25 Nov) */}
        {pub.screen === "majorityIntro" && <MajorityList pub={pub} me={{ role: "host" } as Member} act={fire} />}
        {/* (Majority Rules: anyone not on the game screen is said first: Start anyway, or Take them off and start: 25 Nov) */}
        {mk === "majority" && pub.showing ? NEXT_WAITS : mk === "majority" ? <MajorityStart list={pub.majority?.list || []} busy={busy} start={(drop) => send({ type: "majority/start", ...(drop ? { drop: true } : {}) })} />
          : <Main label={mk === "roulette" ? "Spin" : "Start"} move={{ type: mk === "auction" ? "auction/begin" : mk + "/start" }} />}
      </div>);
    case "miniQ": return (
      <div className="flex flex-col gap-3 flex-1">
        {/* (as with 3 to 8 teams: the question, the clock under it, the answer, who has answered and each team's number:
           23 Nov, the owner) */}
        <p className={(((pub.question || "").length > 120) ? "text-16" : "text-20") + " font-bold leading-snug text-center"}>{pub.question}</p>
        <div className="grid place-items-center main-clock"><Clock deadline={pub.deadline} left={pub.left} timeUp={pub.timeUp} size={sideways ? 70 : 90} /></div>
        <AnswerCard />
        <Who nums />
        <div className="flex flex-wrap gap-2 justify-center mt-auto"><Pause /><Small ghost label="Change question" move={{ type: "closest/swap" }} /><Small label="Reveal now" move={{ type: "ui/reveal" }} /></div>
      </div>);
    case "closestReveal": return <Results><HostHead /><Main label="Next" move={{ type: "ui/next" }} /></Results>;
    case "flagQ": return (
      <div className="flex flex-col gap-3 flex-1">
        {/* (sideways, the picture and the clock go to the left column, so the host's calls fit on the right: the 4 Nov audit, 3.7) */}
        {/* (as with 3 to 8 teams: the flag at 150, the clock under it, the answer, then who has answered and what they
           sent: 23 Nov, the owner) */}
        {/* (held sideways, the flag and the clock side by side, smaller: stacked they ran off the left column) */}
        <ToSide order={2}><div className={sideways ? "flex items-center justify-center gap-3" : "flex flex-col items-center gap-2"}><FlagImg name={pub.flag} h={sideways ? 96 : 150} /><div className="grid place-items-center main-clock"><Clock deadline={pub.deadline} left={pub.left} timeUp={pub.timeUp} size={sideways ? 64 : 90} /></div></div></ToSide>
        <AnswerCard />
        <Who />
        <div className="flex flex-wrap gap-2 justify-center mt-auto"><Pause /><Small ghost label={FLAG.change} move={{ type: "flag/swap" }} /><Small label="Reveal now" move={{ type: "ui/reveal" }} /></div>
      </div>);
    case "flagReveal": return (
      <div className="flex flex-col gap-3 flex-1">
        <OnScreen pub={pub} small />
        <Result pub={pub} host headOnly />
        <Rulings type="ui/flagOk" empty="No answer" />
        {/* (who takes it, as with 3 to 8 teams: 23 Nov, the owner) */}
        {(() => { const w = takeText([0, 1].filter((t) => pub.reveal?.ok?.[t]), ([0, 1] as const).map((t) => ({ name: T[t].name, color: tc(t) }))); return <Big text={w.text} color={w.color} size={32} />; })()}
        <Calls pub={pub} host cardOnly busy={busy} act={send} />
        <Main label="Next" move={{ type: "ui/next" }} />
      </div>);
    /* What Do You See?: the picture as it clears, who buzzed, what they typed (a wrong one: that team is out) */
    case "seeQ": return (
      <div className="flex flex-col gap-3 flex-1">
        {/* (as with 3 to 8 teams: the question by kind over the picture, the clock, the answer, then one card: who buzzed and
           their 10 seconds, who is out, who can still buzz, what was typed: 23 Nov, the owner) */}
        {pub.see && <ToSide order={2}><div className="flex flex-col items-center gap-1">
          <SeeAsk kind={pub.see.kind} />
          {/* (held sideways: the picture smaller, the clock beside it, so the left column fits) */}
          <div className={sideways ? "flex items-center gap-3" : "flex flex-col items-center gap-1"}>
            <SeePicture see={pub.see} deadline={pub.deadline} left={pub.left} w={sideways ? 96 : 220} />
            <div className="grid place-items-center main-clock"><Clock deadline={pub.see.typeBy ?? pub.deadline} left={pub.see.typeBy ? undefined : pub.left} timeUp={pub.timeUp} size={sideways ? 56 : 70} /></div></div></div></ToSide>}
        <AnswerCard />
        {(() => { const bz = pub.buzz ?? null; return <WhoAnswered oneCol head={bz != null ? <><bdi>{T[bz].name}</bdi> buzzed: saying it out loud, and typing it</> : "Waiting for a buzz…"}
          rows={([0, 1] as const).map((t) => { const x = (loading ? null : secret.typed?.[t]) ?? pub.said?.[t], out = !!pub.see?.out?.[t], on = bz === t;
            return { key: t, name: T[t].name, color: tc(t), dot: <Dot t={t} color={tc(t)} size={14} />, lit: on, statusColor: out ? "var(--color-no)" : on ? "var(--color-ok)" : "var(--color-ink-3)",
              status: out ? "✗ out" : on ? "buzzed!" : "can buzz", typed: x?.length ? <div className="text-14 font-bold leading-snug pl-[22px] break-words"><bdi>{x.join("  /  ")}</bdi></div>
                : pub.heard?.[t] === false ? <div className="text-14 leading-snug pl-[22px]"><WrongAloud /></div> : null }; })} />; })()}
        {/* (said out loud: the host's Right or Wrong from the buzz, no need to type: 2 Dec, the owner) */}
        {pub.buzz != null && <Judge t={pub.buzz} heard right={{ type: "ui/heard", t: pub.buzz, v: true }} wrong={{ type: "ui/heard", t: pub.buzz, v: false }} />}
        {/* (no Pause or Change picture while a team that buzzed is answering: the clock is stopped for it already) */}
        <div className="flex gap-2 justify-center mt-auto">{pub.buzz == null && <Pause />}{pub.buzz == null && <Small ghost label="Change picture" move={{ type: "see/swap" }} />}<Small label="Reveal now" move={{ type: "ui/reveal" }} /></div>
      </div>);
    /* Fool Me Twice: the fact and the truth (the host's to know), who has written, then who has picked; the reveal */
    case "foolWrite": case "foolPick": return (
      <div className="flex flex-col gap-3 flex-1">
        {/* (no "Fact 6 of 6" line: the tracker at the top says it, the owner, 16 Nov) */}
        <ToSide order={2}><div className="flex items-center justify-end"><Clock deadline={pub.deadline} left={pub.left} timeUp={pub.timeUp} size={60} /></div></ToSide>
        {pub.fool && <FoolFact fool={pub.fool} size={17} />}
        {pub.screen === "foolPick" && pub.fool?.opts && <FoolOptions opts={pub.fool.opts} seed={"host|" + pub.qid} />}
        {/* (the truth, each lie as it comes in, who's still to go: one card for every setup, components/Fool.tsx; the
           buttons in the 3-to-8 order, Change fact always there while lies are written: 25 Nov) */}
        {pub.fool && <FoolHostCard answer={secret.answer} teams={foolTeams(pub)} sent={(pub.screen === "foolPick" ? pub.fool.picked : pub.fool.wrote) || [false, false]} lies={secret.lies} picking={pub.screen === "foolPick"}
          dot={(i) => <span className="inline-block w-3.5 h-3.5 rounded-full shrink-0" style={{ background: tc(i as 0 | 1) }} aria-hidden />} />}
        <div className="flex flex-wrap gap-2 justify-center mt-auto"><Pause />{pub.screen === "foolWrite" && <Small ghost label={FOOL.change} move={{ type: "fool/swap" }} />}<Small label="Reveal now" move={{ type: "ui/reveal" }} /></div>
      </div>);
    case "foolReveal": return (
      <div className="flex flex-col gap-3 flex-1">
        <OnScreen pub={pub} small />
        <Main label="Next" move={{ type: "ui/next" }} />
      </div>);
    case "seeReveal": return (
      <div className="flex flex-col gap-3 flex-1">
        <OnScreen pub={pub} small />
        <Result pub={pub} host headOnly />
        <Rulings type="ui/seeOk" empty="No answer" />
        <Calls pub={pub} host cardOnly busy={busy} act={send} />
        <Main label="Next" move={{ type: "ui/next" }} />
      </div>);
    case "pinQ": return (
      <div className="flex flex-col gap-3 flex-1">
        {/* (as with 3 to 8 teams: the photo, the clock under it (beside it, held sideways), the answer, who has answered:
           23 Nov, the owner) */}
        <ToSide order={2}><div className={sideways ? "flex items-center justify-center gap-3" : "flex flex-col items-center gap-2"}>
          <PinPhoto pin={pub.pin} h={sideways ? 110 : 230} small zoom />
          <div className="grid place-items-center main-clock"><Clock deadline={pub.deadline} left={pub.left} timeUp={pub.timeUp} size={sideways ? 64 : 90} /></div></div></ToSide>
        <AnswerCard />
        <Who />
        <div className="flex flex-wrap gap-2 justify-center mt-auto"><Pause /><Small ghost label={PIN.change} move={{ type: "pin/swap" }} /><Small label="Reveal now" move={{ type: "ui/reveal" }} /></div>
      </div>);
    case "pinReveal": return <Results><HostHead /><Main label="Next" move={{ type: "ui/next" }} /></Results>;
    /* (the 3-to-8 layout in every setup: the question, the clock under it, the answer, who has answered team by team,
       then Pause, Change question, Reveal now: 25 Nov, the owner) */
    case "majorityQ": { const M = pub.majority, v = (M?.answered?.[0] ?? 0) + (M?.answered?.[1] ?? 0), of = (M?.n?.[0] ?? 0) + (M?.n?.[1] ?? 0); return (
      <div className="flex flex-col gap-3 flex-1">
        <p className={"font-bold leading-snug text-center " + ((pub.question || "").length > 120 ? "text-16" : "text-20")}>{pub.question}</p>
        <ToSide order={9} className="side-clock"><div className="grid place-items-center main-clock"><Clock deadline={pub.deadline} left={pub.left} timeUp={pub.timeUp} size={sideways ? 70 : 90} /></div></ToSide>
        <AnswerCard />
        <WhoAnswered oneCol head={`${v} of ${of} players answered`} rows={([0, 1] as const).map((t) => { const a = M?.answered?.[t] ?? 0, n = M?.n?.[t] ?? 0, done = n > 0 && a >= n;
          return { key: t, name: T[t].name, color: tc(t), dot: <span className="inline-block w-3.5 h-3.5 rounded-full shrink-0" style={{ background: tc(t) }} aria-hidden />, lit: a > 0,
            statusColor: done ? "var(--color-ok)" : "var(--color-ink-3)", status: MAJ.count(a, n) }; })} />
        <div className="flex flex-wrap gap-2 justify-center mt-auto"><Pause /><Small ghost label="Change question" move={{ type: "majority/swap" }} /><Small label="Reveal now" move={{ type: "ui/reveal" }} /></div>
        <MrDuring />
      </div>); }
    case "majorityReveal": return <Results><MrDuring /><MrTable /><Main label="Next" move={{ type: "ui/next" }} /></Results>;
    case "airportQ": return (
      <div className="flex flex-col gap-3 flex-1">
        {/* (as with 3 to 8 teams: the board flipping in, the clock under it, the answer, who has answered and what they
           sent; Pause, Change board, Reveal now: 23 Nov, the owner) */}
        {/* (held sideways, as with 3 to 8 teams: the board on the right, the clock on the left) */}
        <Board air={pub.airport} size="phone" flip />
        <ToSide order={2}><div className="grid place-items-center main-clock"><Clock deadline={pub.deadline} left={pub.left} timeUp={pub.timeUp} size={sideways ? 64 : 90} /></div></ToSide>
        <AnswerCard />
        <Who />
        {/* (said out loud: who buzzed, and the host's Right or Wrong from the buzz, no need to type: 2 Dec, the owner) */}
        {pub.buzz != null && <div className="flex flex-col gap-2">
          <div className="display text-26 text-center" style={{ color: tc(pub.buzz) }}>{T[pub.buzz].name} buzzed</div>
          <Judge t={pub.buzz} heard right={{ type: "ui/heard", t: pub.buzz, v: true }} wrong={{ type: "ui/heard", t: pub.buzz, v: false }} /></div>}
        {/* (no Pause or Change board while a team that buzzed is answering, as What Do You See?: 29 Nov) */}
        <div className="flex flex-wrap gap-2 justify-center mt-auto">{pub.buzz == null && <Pause />}{pub.buzz == null && <Small ghost label={AIRPORT.change} move={{ type: "airport/swap" }} />}<Small label="Reveal now" move={{ type: "ui/reveal" }} /></div>
      </div>);
    /* (as with 3 to 8 teams: the answer, the fact, the calls, who takes it: 23 Nov, the owner) */
    case "airportReveal": return (
      <div className="flex flex-col gap-3 flex-1">
        <OnScreen pub={pub} small />
        <Result pub={pub} host headOnly />
        <Rulings type="ui/airportOk" empty="No answer" />
        {(() => { const w = takeText([0, 1].filter((t) => pub.reveal?.ok?.[t]), ([0, 1] as const).map((t) => ({ name: T[t].name, color: tc(t) }))); return <Big text={w.text} color={w.color} size={32} />; })()}
        <Calls pub={pub} host cardOnly busy={busy} act={send} />
        <Main label="Next" move={{ type: "ui/next" }} />
      </div>);
    /* Russian Roulette: the barrel spins; then each team's chamber, its question and (only here) its answer */
    case "rouletteQ": return (
      <div className="flex flex-col gap-3 flex-1">
        {/* (its clock once the barrel stops, as Secret Stakes shows it: 19 Nov review, the only game without one here; in
            the empty corner at the barrel's top right, no title beside it: the bar at the top already says Russian
            Roulette, 21 Nov, the owner) */}
        {pub.roulette && <div className="relative">
          <RrPhone rr={pub.roulette} me={null} teams={rr2(pub)} host />
          {rrSpun && <div className="absolute right-0" style={{ top: 28 }}><Clock deadline={pub.deadline} left={pub.left} timeUp={pub.timeUp} size={60} /></div>}
        </div>}
        {rrSpun && (loading ? <Line>Getting the answers…</Line> : secret.answers && pub.roulette ? (
          <HostAnswersCard rows={([0, 1] as const).map((t) => ({ key: t, name: T[t].name, color: tc(t), theme: pub.roulette!.draw[t]?.theme ?? "", answer: secret.answers![t] }))} />) : null)}
        {/* who has answered, as with 3 to 8 teams, and under each team what its captain has typed (22 Nov, the owner) */}
        {rrSpun && <Who />}
        {/* (Pause, Change question until a team has sent, Reveal now: as with 3 to 8 teams) */}
        <div className="flex flex-wrap gap-2 justify-center mt-auto"><Pause /><Small ghost label="Change question" move={{ type: "roulette/swap" }} /><Small label="Reveal now" move={{ type: "ui/reveal" }} /></div>
      </div>);
    case "rouletteReveal": return (
      <div className="flex flex-col gap-3 flex-1">
        {pub.roulette && <RrPhoneReveal rr={pub.roulette} me={null} teams={rr2(pub)} />}
        {/* (each team's theme, level and answer under what it said, and the headline: as with 3 to 8 teams, 22 Nov, the owner) */}
        <Rulings type="ui/rouletteOk" empty="No answer" sub={(t) => pub.roulette?.rev && <div className="text-13 text-[var(--color-ink-2)] leading-snug">{pub.roulette.draw[t]?.theme} · {rrLevelWord(pub.roulette.rev.level[t])} · Answer: <b><bdi>{pub.roulette.rev.answer[t]}</bdi></b></div>} />
        {(() => { const w = takeText([0, 1].filter((t) => pub.reveal?.ok?.[t]), ([0, 1] as const).map((t) => ({ name: T[t].name, color: tc(t) }))); return <Big text={w.text} color={w.color} size={32} />; })()}
        <Calls pub={pub} host cardOnly busy={busy} act={send} />
        <Main label={(pub.mini?.leg ?? 0) < (pub.mini?.of ?? 0) ? "Spin" : "Next"} move={{ type: "ui/next" }} />
      </div>);
    /* Secret Stakes: the bets as they come in (the host sees every team's), then each team's own question and its answer */
    case "stakesPick": return (
      <div className="flex flex-col gap-3 flex-1">
        {/* (one copy for every setup: components/Stakes.tsx) */}
        {pub.stakes && <StakesHostBets sk={pub.stakes} teams={rr2(pub)} clock={<Clock deadline={pub.deadline} left={pub.left} timeUp={pub.timeUp} size={60} />}>
          <div className="flex flex-wrap gap-2 justify-center mt-auto"><Pause /><Small ghost label="Change the themes" move={{ type: "stakes/swap" }} /></div>
        </StakesHostBets>}
      </div>);
    case "stakesQ": return (
      <div className="flex flex-col gap-3 flex-1">
        {/* (the same screen as with 3 to 8 teams, 25 Nov, the owner: every team's question, the clock, the answers, who
            has answered with what each captain typed; Pause, Change the themes, Reveal now) */}
        {pub.stakes && <StakesPhone sk={pub.stakes} screen="stakesQ" teams={rr2(pub)} me={null} />}
        <div className="grid place-items-center main-clock"><Clock deadline={pub.deadline} left={pub.left} timeUp={pub.timeUp} size={90} /></div>
        {loading ? <Line>Getting the answers…</Line> : secret.answers && pub.stakes ? (
          <HostAnswersCard rows={([0, 1] as const).map((t) => ({ key: t, name: T[t].name, color: tc(t), answer: secret.answers![t] }))} />) : null}
        <Who />
        <div className="flex flex-wrap gap-2 justify-center mt-auto"><Pause /><Small ghost label="Change the themes" move={{ type: "stakes/swap" }} /><Small label="Reveal now" move={{ type: "ui/reveal" }} /></div>
      </div>);
    case "stakesReveal": return (
      <div className="flex flex-col gap-3 flex-1">
        {pub.stakes && <StakesPhone sk={pub.stakes} screen="stakesReveal" teams={rr2(pub)} me={null} />}
        {/* (each team's theme, level and answer under what it said: as with 3 to 8 teams, 25 Nov, the owner) */}
        <Rulings type="ui/stakesOk" empty="No answer" sub={(t) => pub.stakes?.rev && <SkSub rev={pub.stakes.rev} t={t} />} />
        <Calls pub={pub} host cardOnly busy={busy} act={send} />
        {/* (under the calls, not docked over the last one: every setup, 25 Nov) */}
        <Main label="Next" move={{ type: "ui/next" }} flat />
      </div>);
    case "stakesSummary": return (
      <div className="flex flex-col gap-4 flex-1">
        <Result pub={pub} host />
        {/* (Next waits until the TV's casino table has shown it: components/StakesTable.tsx, 3 Dec) */}
        {dishHeld ? NEXT_WAITS : <Main label="Next" move={{ type: "stakes/done" }} />}
      </div>);
    /* (as with 3 to 8 teams: the ingredients and the clock, the answer card; then the buzzer: who buzzed, what they
       typed, Right or Wrong; Pause, Change recipe, Reveal now while nobody has buzzed: 24 Nov, the owner) */
    case "dishQ": return (
      <div className="flex flex-col gap-3 flex-1">
        {pub.dish && <div className="card !py-2"><div className="eyebrow mb-1" style={{ color: "var(--color-gold)" }}>Which {pub.dish.kind.toLowerCase()}? {pub.dish.ings.length} of {pub.dish.n}</div><Ings ings={pub.dish.ings} small /></div>}
        <ToSide order={2}><div className="grid place-items-center main-clock"><Clock deadline={pub.deadline} left={pub.left} timeUp={pub.timeUp} size={sideways ? 64 : 90} /></div></ToSide>
        <AnswerCard />
        {pub.buzz != null ? (<div className="flex flex-col gap-2 mt-auto">
          <div className="display text-26 text-center" style={{ color: tc(pub.buzz) }}>{T[pub.buzz].name} buzzed</div>
          <Typed t={pub.buzz} />
          <Judge t={pub.buzz} right={{ type: "dish/right" }} wrong={{ type: "dish/wrong" }} heard />
          {!secret.typed?.[pub.buzz] && pub.dish?.typeBy && <div className="flex items-center justify-center gap-3 text-14 text-[var(--color-ink-2)]"><Clock deadline={pub.dish.typeBy} size={48} />to type it</div>}
        </div>) : (<>
          <Line>{pub.dish?.late != null ? `Time's up for ${T[pub.dish.late].name}. ` : ""}Waiting for a buzz…{[0, 1].filter((t) => pub.out?.[t]).map((t) => ` ${T[t].name} are out.`).join("")}</Line>
          <div className="flex flex-wrap gap-2 justify-center mt-auto"><Pause /><Small ghost label={DISH.change} move={{ type: "dish/swap" }} /><Small label="Reveal now" move={{ type: "ui/reveal" }} /></div>
        </>)}
      </div>);
    /* (as with 3 to 8 teams: the answer on its tile, each team's call, who takes it: 24 Nov, the owner) */
    case "dishReveal": { const C = pub.calls || []; return (
      <div className="flex flex-col gap-3 flex-1">
        <OnScreen pub={pub} small />
        <Result pub={pub} host headOnly />
        <HostCalls intro="Tap a call to change it." busy={busy} calls={([0, 1] as const).map((t) => { const c = C.find((x) => x.team === t);
          return { t, name: T[t].name, color: tc(t), typed: c?.text, value: c?.ok, aloud: !!c?.aloud && !c.text, onPick: (v: boolean) => { if (c && v !== c.ok) send({ type: "ui/flip", id: c.id }); } }; })} />
        {(() => { const w = pub.reveal?.w; const h = takeText(w === 0 || w === 1 ? [w] : [], ([0, 1] as const).map((t) => ({ name: T[t].name, color: tc(t) }))); return <Big text={h.text} color={h.color} size={32} />; })()}
        <Calls pub={pub} host cardOnly busy={busy} act={send} />
        <Main label="Next" move={{ type: "dish/next" }} />
      </div>); }
    /* the Battle's review (if the host came back during it): every call, then settle it */
    case "battleReview": return (
      <div className="flex flex-col gap-4 flex-1">
        <Big eyebrow="Battle of the Captains" size={30} text="Review the calls" sub="Change any call that's wrong, then settle the Battle." />
        <Calls pub={pub} host busy={busy} act={send} />
        <Main label="Settle the Battle" move={{ type: "battle/reviewDone" }} />
      </div>);
    /* won with legs to spare: keep playing for fun, or stop here */
    case DECIDED: return (
      <div className="flex flex-col gap-4 flex-1">
        <Big eyebrow={pub.mini?.title} size={34} text={decidedHead(pub)} sub={decidedSub(pub)} />
        <div className="flex flex-col gap-3 mt-auto">
          <button className="btn btn-gold btn-lg" disabled={busy} onClick={() => send({ type: "decided/stop" })}>Stop here</button>
          <button className="btn btn-lg" disabled={busy} onClick={() => send({ type: "decided/more" })}>Keep playing for fun</button>
        </div>
      </div>);
    /* tied at the end of a mini-game: one more, or a point each */
    case "miniTie": case "sayTie": case "flagTie": case "dishTie": case "mapTie": case "pinTie": case "airportTie": case "majorityTie": case "rouletteTie": case "seeTie": case "foolTie": case "battleLevel": return (
      <div className="flex flex-col gap-4 flex-1">
        <Big eyebrow={pub.mini?.title} size={34} text={tieHead(pub)} sub={tieCall(pub)} />
        <div className="flex flex-col gap-3 mt-auto">
          <button className="btn btn-gold btn-lg" disabled={busy} onClick={() => send({ type: "tie/more" })}>One more</button>
          <button className="btn btn-lg" disabled={busy} onClick={() => send({ type: "tie/stop" })}>{pub.screen === "battleLevel" ? "Share the points" : "A point each"}</button>
        </div>
      </div>);
    case "miniSummary": case "flagSummary": case "dishSummary": case "mapSummary": case "saySummary": case "pinSummary": case "airportSummary": case "majoritySummary": case "rouletteSummary": case "seeSummary": case "foolSummary": return (
      <div className="flex flex-col gap-4 flex-1">
        <Result pub={pub} host />
        {pub.screen === "majoritySummary" && <MrTable />}
        {S?.note && <Line className="!text-13">{S.note}</Line>}
        {S?.needsHost ? (<>
          <div className="eyebrow text-center">Still tied. Who gets the {pub.mini?.pts} points?</div>
          {/* (the two teams side by side, "A point each" under them: in the middle of three it broke onto three lines on a
              narrow phone, where "Split" had fitted: 26 Nov, the owner's "tied" words) */}
          <div className="flex flex-col gap-2 mt-auto">
            <div className="grid grid-cols-2 gap-2">
              <button className="btn btn-a min-w-0" disabled={busy} onClick={() => send({ type: mk + "/award", w: 0 })}><FitLine>{T[0].name}</FitLine></button>
              <button className="btn btn-b min-w-0" disabled={busy} onClick={() => send({ type: mk + "/award", w: 1 })}><FitLine>{T[1].name}</FitLine></button>
            </div>
            <button className="btn" disabled={busy} onClick={() => send({ type: mk + "/award", w: "split" })}>A point each</button>
          </div>
        </>) : dishHeld ? NEXT_WAITS : <Main label="Next" move={{ type: mk + "/done" }} />}
      </div>);
    /* (as with 3 to 8 teams: the map with its key, the clock under it, the answer card with what's accepted, who has
       answered and what they sent; Pause, Change map, Show hint, Reveal now: 24 Nov, the owner. Held sideways: the
       clock on the left) */
    case "mapQ": return (
      <div className="flex flex-col gap-3 flex-1">
        {pub.map && <MapView id={pub.map.id} rev={pub.map.rev} reveal={false} hint={!!pub.map.hint} maxH={240} />}
        <ToSide order={2}><div className="grid place-items-center main-clock"><Clock deadline={pub.deadline} left={pub.left} timeUp={pub.timeUp} size={sideways ? 64 : 90} /></div></ToSide>
        <AnswerCard />
        <Who />
        <div className="flex flex-wrap gap-2 justify-center mt-auto"><Pause /><Small ghost label={MAP.change} move={{ type: "map/swap" }} />{!pub.map?.hint && <Small label="Show hint" move={{ type: "map/hint" }} />}<Small label="Reveal now" move={{ type: "ui/reveal" }} /></div>
      </div>);
    /* (as with 3 to 8 teams: the answer, the fact, the calls, who takes it: 24 Nov, the owner) */
    case "mapReveal": return (
      <div className="flex flex-col gap-3 flex-1">
        <OnScreen pub={pub} small />
        <Result pub={pub} host headOnly />
        <Rulings type="ui/mapOk" empty="No answer" />
        {(() => { const w = takeText([0, 1].filter((t) => pub.reveal?.ok?.[t]), ([0, 1] as const).map((t) => ({ name: T[t].name, color: tc(t) }))); return <Big text={w.text} color={w.color} size={32} />; })()}
        <Calls pub={pub} host cardOnly busy={busy} act={send} />
        <Main label="Next" move={{ type: "ui/next" }} />
      </div>);
    case "auctionBid": { const A = pub.auction!; return (
      <div className="flex flex-col gap-4 flex-1">
        <Big eyebrow={`Auction · leg ${A.leg + 1} of ${A.n}`} size={30} text={A.cat} sub={A.notes} />
        <Line className="!text-16 !text-[var(--color-ink)]">{A.bid ? <>Bid: <b>{A.bid}</b> by <b style={{ color: tc(A.by) }}>{A.by != null ? T[A.by].name : ""}</b></> : "No bid yet"}<br />
          <span className="text-[var(--color-ink-2)]">The captains bid on their phones. <b style={{ color: tc(A.turn) }}>{T[A.turn].name}</b> to bid. Whoever wins it has {pub.timers?.auction ?? 30} seconds to name them.</span></Line>
        <div className="flex justify-center mt-auto">{!A.bid && <Small ghost label="Change the category" move={{ type: "auction/skip" }} />}</div>
      </div>); }
    case "auctionRun": { const A = pub.auction!; return (
      <div className="flex flex-col gap-3 flex-1">
        <div className="flex items-center justify-between"><div className="display text-22" style={{ color: tc(A.by) }}>{A.by != null ? T[A.by].name : ""}: name {A.bid}</div><Clock deadline={pub.deadline} left={pub.left} timeUp={pub.timeUp} size={60} /></div>
        <div className="text-15 text-[var(--color-ink-2)]">{A.cat}{A.notes ? `. ${A.notes}` : ""}</div>
        <Counter A={A} fire={fire} h={96} fs={46}><Pause /><Small ghost label="Time's up" move={{ type: "auction/resolve" }} /></Counter>
      </div>); }
    case "auctionLeg": return <Results><Main label="Next" move={{ type: "auction/nextLeg" }} /></Results>;
    case "auctionResult": return <Results><Main label="Next" move={{ type: "auction/done" }} /></Results>;
    /* (as with 3 to 8 teams: the question, the clock, the answer card, who has answered and what they sent; Pause,
       Change question, Reveal now: 24 Nov, the owner. Held sideways: the clock on the left) */
    case "sayQ": return (
      <div className="flex flex-col gap-3 flex-1">
        <p className={qCls(pub.question)}>{pub.question}</p>
        <ToSide order={2}><div className="grid place-items-center main-clock"><Clock deadline={pub.deadline} left={pub.left} timeUp={pub.timeUp} size={sideways ? 64 : 90} /></div></ToSide>
        <AnswerCard />
        <Who />
        <div className="flex flex-wrap gap-2 justify-center mt-auto"><Pause /><Small ghost label={SAY.change} move={{ type: "say/swap" }} /><Small label="Reveal now" move={{ type: "ui/reveal" }} /></div>
      </div>);
    /* (as with 3 to 8 teams: the answer, each call's button naming why it scores nothing, who takes it: 24 Nov) */
    case "sayReveal": return (
      <div className="flex flex-col gap-3 flex-1">
        <OnScreen pub={pub} small />
        <Result pub={pub} host headOnly />
        <Rulings type="ui/sayOk" say empty="No answer" neg={(t) => (pub.reveal?.offList?.[t] ? SAY.why.off : undefined)} />
        {(() => { const w = pub.reveal?.w; const h = w === "tie" ? { text: "A point each", color: "var(--color-gold)" } : takeText([0, 1].filter((t) => pub.reveal?.ok?.[t]), ([0, 1] as const).map((t) => ({ name: T[t].name, color: tc(t) }))); return <Big text={h.text} color={h.color} size={32} />; })()}
        <Calls pub={pub} host cardOnly busy={busy} act={send} />
        <Main label="Next" move={{ type: "ui/next" }} />
      </div>);
    case "battleQ": { const B = pub.battle!; return (
      <div className="flex flex-col gap-3 flex-1">
        <div className="flex items-center justify-between"><div className="display text-22" style={{ color: tc(B.cap) }}>{T[B.cap].name} · {B.i + 1}/{B.n}</div><Clock deadline={pub.deadline} left={pub.left} timeUp={pub.timeUp} size={60} /></div>
        <p className={qCls(pub.question)}>{pub.question}</p>
        <AnswerCard />
        <div className="flex flex-col gap-2 mt-auto">
          {secret.typed?.[B.cap] && <Typed t={B.cap} />}
          <Judge t={B.cap} aloud={pub.mode === "host"} right={{ type: "battle/mark", got: true }} wrong={{ type: "battle/mark", got: false }} />
        </div>
        <div className="flex gap-2 justify-center"><Pause /><Small ghost label="Change question" move={{ type: "battle/swap" }} /></div>
      </div>); }
    case "battleHandoff": return (
      <div className="flex flex-col gap-4 flex-1">
        <Big eyebrow="Halfway" size={30} color="var(--color-ink)" text={`${T[0].name} scored ${pub.battle?.score[0]}`} sub={`Now ${poss(T[1].name)} captain. ${battleNeeds(pub)}`} />
        <Main label={`Start ${poss(T[1].name)} questions`} move={{ type: "battle/start" }} />
      </div>);
    case "battleTie": return (
      <div className="flex flex-col gap-3 flex-1">
        <div className="eyebrow">Battle tie-breaker: the first right answer takes it</div>
        <p className={qCls(pub.question)}>{pub.question}</p>
        <AnswerCard />
        <Calls pub={pub} host busy={busy} act={send} />
        {pub.buzz != null ? (<div className="flex flex-col gap-2 mt-auto">
          <div className="display text-26 text-center" style={{ color: tc(pub.buzz) }}>{T[pub.buzz].name} answered first</div>
          <Typed t={pub.buzz} />
          <Judge t={pub.buzz} right={{ type: "ui/sdRight" }} wrong={{ type: "ui/sdWrong" }} />
        </div>) : (<>
          <Waiting>Waiting for the captains&rsquo; answers…{pub.out?.some(Boolean) ? ` (${T[pub.out[0] ? 0 : 1].name} are out)` : ""}</Waiting>
          <div className="flex gap-2 justify-center">
            <Small label="Neither, another one" move={{ type: "battle/tbWin", w: "none" }} />
            <Small ghost label="Change question" move={{ type: "battle/tbSwap" }} />
          </div>
        </>)}
      </div>);
    case "battleSummary": return <Results><Calls pub={pub} host busy={busy} act={send} /><Main label="Next" move={{ type: "battle/done" }} /></Results>;
    default: return <div className="eyebrow text-center">{noTv ? "Get ready" : "Eyes on the TV"}</div>;
  }
  }
}

export const flagText = (f: NonNullable<Pub["flags"]>[number]) => `${iso(f.name)} ${f.kind === "paste" ? "(tried to paste)" : f.ms != null ? `(left the screen ${Math.round(f.ms / 1000)}s)` : "(left the screen, still away)"}`;
/* the host's warning: who left the game screen during this question (another app, a search) */
function AwayCard({ pub }: { pub: Pub }) {
  const now = (pub.flags || []).filter((f) => f.qid && f.qid === pub.qid);
  if (!now.length) return null;
  return (
    <p className="text-center text-14 font-bold" role="alert" style={{ color: "var(--color-no)" }}>
      Flagged during this question: {now.map(flagText).join(", ")}
    </p>);
}
/* the host's full list, in the Players panel */
/* the flagged list: the host's, and with no host both captains' (8 Nov, the owner); color: a team's colour (3-8 teams) */
export function AwayLog({ flags, color = (t) => tc(t === 0 || t === 1 ? t : null) }: { flags?: { id: number; name: string; team: number | null; label: string; ms: number | null; kind?: string }[] | null; color?: (t: number | null) => string }) {
  const all = flags || [];
  const noTv = useNoTv();
  return (
    <div className="card flex flex-col gap-2">
      <div className="eyebrow" style={{ color: "var(--color-no)" }}>Flagged: left the screen or pasted</div>
      {all.length ? [...all].reverse().map((f) => (
        <div key={f.id} className="text-14"><b style={{ color: color(f.team) }}>{f.name}</b> · {f.label} · {f.kind === "paste" ? "tried to paste an answer" : f.ms != null ? `left the screen ${Math.round(f.ms / 1000)}s` : "left the screen, still away"}</div>))
        : <p className="text-14 text-[var(--color-ink-2)]">Nobody so far. A phone that switches app or tab during a question shows up here{noTv ? "" : " and on the TV"}.</p>}
    </div>);
}

/* The host, if something went wrong (a call that couldn't be put right, a bug): set the total scores
   by hand. Out of the way at the bottom of the Players panel, and it asks first.
   ask: a captain with no host, who asks for it instead: the other captain has to agree. */
/* The host (with no host, either captain: 8 Nov): the TV laptop died? A 6-digit code for a new one (29 Oct, B9). The new laptop opens the site,
   taps "Take over as the TV", types the room and this code, and the night carries on from its last save. */
export function TvTakeover({ code, trigger }: { code: string; trigger?: (open: () => void) => ReactNode }) {
  const [open, setOpen] = useState(false), [got, setGot] = useState<{ code: string; saved: number } | null>(null), [err, setErr] = useState<string | null>(null), [busy, setBusy] = useState(false);
  if (!open) return trigger ? <>{trigger(() => setOpen(true))}</> : <button className="btn btn-sm btn-ghost self-center" onClick={() => setOpen(true)}>The TV died?</button>;
  const ask = async () => {
    setBusy(true); setErr(null);
    try { const r = await rpc<{ ok?: boolean; code?: string; saved?: number; error?: string }>("qmb_tv_code", { r: code }); if (r?.error) setErr(r.error === "not_host" ? "Only the host can get a code. With no host, either captain can." : friendly(new Error(r.error))); else if (r?.code) setGot({ code: r.code, saved: r.saved ?? 0 }); }
    catch (e) { setErr(friendly(e)); }
    setBusy(false);
  };
  return (
    <div className="card flex flex-col gap-2">
      <div className="eyebrow">Move the TV to another laptop</div>
      <p className="text-13 text-[var(--color-ink-2)]">Only if the TV laptop is really dead. On the new one, open the site, tap <b>Join a game</b>, then <b>The TV died?</b> at the very bottom, then type the room code and this code. The night carries on from the TV&rsquo;s last save; the old laptop stops being the TV.</p>
      {got ? (<>
        <div className="display text-52 text-center tracking-[.2em]" style={{ color: "var(--color-gold)" }}>{got.code}</div>
        <p className="text-12 text-[var(--color-ink-3)] text-center">Room {code} · good for 10 minutes · last saved {got.saved < 60 ? `${got.saved} s` : `${Math.round(got.saved / 60)} min`} ago</p>
      </>) : <button className="btn btn-gold" disabled={busy} onClick={() => void ask()}>{busy ? "Getting a code…" : "Get a code"}</button>}
      {err && <p className="text-13" style={{ color: "var(--color-bad)" }} role="alert">{err}</p>}
      <button className="btn btn-sm btn-ghost self-center" onClick={() => { setOpen(false); setGot(null); setErr(null); }}>Close</button>
    </div>);
}

export function ScoreFix({ pub, send, busy, ask, trigger }: { pub: Pub; send: Send; busy: boolean; ask?: boolean; trigger?: (open: () => void) => ReactNode }) {
  const noTv = useNoTv();
  const T = pub.teams;
  /* (the sheet: components/PhoneBits.tsx, every setup; with no host, the other captain has to agree) */
  return <ScoreSheet trigger={trigger} teams={([0, 1] as const).map((t) => ({ name: T[t].name, score: T[t].score, color: tc(t) }))} busy={busy} locked={ask && !!pub.agree} saveLabel={ask ? "Ask the other captain" : undefined}
    about={ask ? <>Only if something went wrong. The other captain has to agree within {T_AGREE} seconds; if not, the scores stay as they are.</>
      : "Only if something went wrong. " + (noTv ? "Every phone shows" : "The TV and every phone show") + " the new scores at once."}
    note={ask && pub.agree ? <p className="text-13 font-bold" role="status" style={{ color: "var(--color-gold)" }}>One request at a time: wait for the open one first.</p> : undefined}
    save={(v, close) => {
      if (ask) { send({ type: "ui/askScore", a: v[0], b: v[1] }); close(); return; }
      if (!window.confirm(`Are you sure? ${T[0].name}: ${T[0].score} → ${v[0]}. ${T[1].name}: ${T[1].score} → ${v[1]}.`)) return;
      send({ type: "ui/setScore", a: v[0], b: v[1] }); close();
    }} />;
}

/* the Auction while it's bid: each captain's latest bid, the one to beat lit up */
function BidBoard({ pub }: { pub: Pub }) {
  const A = pub.auction!, T = pub.teams;
  return (
    <div className="grid grid-cols-2 gap-2 mt-3">
      {([0, 1] as const).map((t) => { const b = A.bids?.[t], top = A.by === t && A.bid > 0; return (
        <div key={t} className="rounded-[14px] py-2.5 px-2 flex flex-col items-center min-w-0" style={{ background: top ? "rgba(245,197,24,.12)" : "rgba(255,255,255,.04)", border: `1px solid ${top ? "rgba(245,197,24,.55)" : "transparent"}` }}>
          <FitLine className="eyebrow" style={{ color: tc(t) }}>{T[t].name}</FitLine>
          <div className="display text-40 leading-none mt-1">{b ?? "–"}</div>
          <div className="text-11 font-bold mt-1" style={{ color: top ? "var(--color-gold)" : "var(--color-ink-3)" }}>{top ? "Highest bid" : A.turn === t ? "To bid" : b == null ? "No bid yet" : "Outbid"}</div>
        </div>); })}
    </div>);
}

/* who won what, on every phone (the TV isn't the only one that gets to know) */
/* headOnly: just the headline (the host's reveal screens show the rulings themselves) */
/* The app's calls on this screen (the answer card, a reveal, the Battle review), each with a small
   Contest for a captain. With no host the other captain agrees or not (after a while the app's call
   stands); with a host, the host decides, and can change any call. */
function Calls({ pub, mine, host, busy, act, cardOnly, card }: { pub: Pub; mine?: 0 | 1; host?: boolean; busy?: boolean; act: (move: Record<string, unknown>) => void; cardOnly?: boolean; card?: boolean }) {
  const C = pub.calls || [], K = pub.contest, T = pub.teams, say = pub.screen === "sayReveal", left = useSecondsLeft(K?.until);
  if (!C.length) return null;
  /* (Don't Say the Same: "scores" / "doesn't score", "should score", as with 3 to 8 teams: 24 Nov, the owner) */
  const word = (ok: boolean) => (say ? (ok ? "scores" : "doesn't score") : ok ? "RIGHT" : "WRONG");
  const nohost = pub.mode === "nohost";
  /* sudden death's "last question" said once, above it */
  const lastQ = C.every((c) => c.note === "last question");
  const decider = K ? (nohost ? pub.captains?.[K.by === 0 ? 1 : 0] || "The other captain" : "The host") : "";
  return (
    <div className="flex flex-col gap-2">
      {/* one grid for every call, so the names, the answers, the RIGHT/WRONG and the Contest each line up in a column */}
      {/* in the results table's frame (the owner's pick, 1 Nov), with the Contest beside each call */}
      {/* (3 Nov, the owner: no RIGHT/WRONG word, which crowded the row: what was typed in green or red, with a tick or a
          cross for anyone who can't tell the two apart, and the right answer after a wrong one, in grey. A long list (the
          Battle's twenty) puts each team's name once, as a heading, and numbers its rows) */}
      {/* (card: the calls a captain can contest, in the 3-8 card, the table above saying the rest: 23 Nov, the owner) */}
      {card && !K && mine != null && (() => { const can = C.filter((c) => !c.skipped && !c.done && (c.team === mine ? !c.ok : c.ok));
        return can.length > 0 && (
          <div className="card flex flex-col gap-2 !p-3">
            <div className="eyebrow">Think a call is wrong? {nohost ? "The other captain decides" : "The host decides"}</div>
            {can.map((c) => (
              <div key={c.id} className="flex items-center gap-3">
                <div className="flex-1 min-w-0 text-15 leading-snug break-words"><b style={{ color: tc(c.team) }}><bdi>{T[c.team].name}</bdi></b>: &ldquo;<bdi>{c.text || "No answer"}</bdi>&rdquo; <span className="text-[var(--color-ink-3)]">{word(!!c.ok)}</span></div>
                <button className="btn btn-sm shrink-0" disabled={busy} onClick={() => act({ type: "ui/contest", id: c.id })}>Contest</button>
              </div>))}
          </div>); })()}
      {!cardOnly && !card && <div className={"rtable-box grid items-center gap-x-3 gap-y-1.5 text-14" + (C.length > 6 ? " max-h-[52vh] overflow-y-auto pr-1" : "")}
        style={{ gridTemplateColumns: "auto minmax(0, 1fr) auto" }}>
        {lastQ && <div className="eyebrow text-center col-span-3">The last question</div>}
        {C.map((c, i) => { const dim = { opacity: K && K.id !== c.id ? 0.6 : 1 }, grouped = C.length > 4, head = grouped && (i === 0 || C[i - 1].team !== c.team);
          const col = c.skipped ? "var(--color-ink-2)" : c.ok ? "var(--color-ok)" : "var(--color-no)", said = c.text || (c.ok && c.answer) || (c.aloud ? SAID_WRONG : say ? "" : "No answer"); return (
          <Fragment key={c.id}>
            {head && <div className={"col-span-3 font-bold text-13 eyebrow" + (i ? " mt-2" : "")} style={{ color: tc(c.team) }}>{T[c.team].name}</div>}
            {/* the name cut short, the answer whole: this list is the only place a captain sees what was typed (29 Oct) */}
            {/* (its note, "steal" or "a new question", on its own line under the name: beside it, it was cut to "s…", 3 Nov) */}
            <span className="max-w-[96px] min-w-0 flex flex-col leading-tight" style={dim}>
              {!grouped && <span className="font-bold truncate" style={{ color: tc(c.team) }} title={T[c.team].name}>{T[c.team].name}</span>}
              {c.note && !lastQ && <span className={grouped ? "text-13 tabular-nums text-[var(--color-ink-3)]" : "text-12 text-[var(--color-ink-3)]"}>{c.note}</span>}
              {c.changed && <span className="text-12 text-[var(--color-gold)]">{nohost ? "changed" : "host’s call"}</span>}
              {/* Don't Say the Same: why, in the game's own words (the owner's pick on the 4 Nov audit, 1.21: a red cross under
                  "A point each" read as a loss) */}
              {say && c.text && <span className="text-12 text-[var(--color-ink-3)]">{c.ok ? SAY.dodged : pub.reveal?.offList?.[c.team] ? SAY.why.off : "Said it"}</span>}</span>
            <span className="min-w-0 break-words leading-snug" style={dim}>
              <span className="font-bold" style={{ color: col }}><span aria-label={say ? (c.ok ? "dodged it:" : "said it:") : c.ok ? "right:" : "wrong:"} className="mr-1">{c.skipped ? "–" : c.ok ? "\u2713" : "\u2717"}</span>{said}</span>
              {c.answer && !c.ok && <span className="text-[var(--color-ink-3)]">{said ? " · " : ""}{c.answer}</span>}</span>
            <span className="justify-self-end min-h-[44px] flex items-center" style={dim}>
              {c.skipped ? null : host ? <button className="text-13 font-bold underline underline-offset-4 min-h-[44px] min-w-[44px] px-2" disabled={busy} onClick={() => act({ type: "ui/flip", id: c.id })}>Change</button>
                : !c.done && !K && mine != null && (c.team === mine ? !c.ok : c.ok) ? <button className="text-13 font-bold underline underline-offset-4 text-[var(--color-ink-2)] min-h-[44px] min-w-[44px] px-1" disabled={busy}
                  onClick={() => act({ type: "ui/contest", id: c.id })}>Contest</button> : null}</span>
          </Fragment>); })}
      </div>}
      {K && (host || (nohost && mine != null && mine !== K.by) ? (
        <div className="card flex flex-col gap-2 text-center" role="alert">
          <div className="text-14"><b style={{ color: tc(K.by) }}>{T[K.by].name}</b> say {K.team !== K.by ? <><b style={{ color: tc(K.team) }}>{T[K.team].name}</b>{possEnd(T[K.team].name)} </> : null}&ldquo;{K.text}&rdquo; {say ? <b>{K.ok ? "shouldn't score" : "should score"}</b> : <>was <b>{word(!K.ok)}</b></>}.{host ? " Your call." : " Agree?"}</div>
          <div className="flex gap-2 justify-center">
            <button className="btn btn-sm" disabled={busy} onClick={() => act({ type: "ui/contestOk", v: true })}>{host ? (say ? (K.ok ? "Make it not score" : "Make it score") : `Make it ${word(!K.ok)}`) : "Agree"}</button>
            <button className="btn btn-sm btn-ghost" disabled={busy} onClick={() => act({ type: "ui/contestOk", v: false })}>{host ? (say ? "Keep the call" : `Keep ${word(K.ok)}`) : "No"}</button>
          </div>
          {nohost && <div className="text-12 text-[var(--color-ink-3)]">No answer in {left} s and the game&rsquo;s call stands.</div>}
        </div>
      ) : (
        <p className="text-center text-13 text-[var(--color-ink-2)]" role="status">
          <b style={{ color: tc(K.by) }}>{T[K.by].name}</b> contest &ldquo;{K.text}&rdquo;. {decider} decides{nohost ? ` (${left} s)` : ""}.</p>))}
    </div>);
}

/* The Comeback on a phone, every role, with a TV and with none: the announcement (the owner's words), who is still
   in it under the question and the answer, the result. (Its name and "Question 1 of 3" are in the tracker at the top) */
function ComebackTop({ pub }: { pub: Pub }) {
  const c = pub.comeback, sc = pub.screen;
  if (!c) return null;
  const teams = comebackTeams(pub);
  if (sc === "comebackIntro") return (
    <div className="flex flex-col items-center text-center gap-4 w-full">
      <h1 className="display leading-none" style={{ fontSize: 44, color: "var(--color-gold)" }}>{COMEBACK_TITLE}</h1>
      <ComebackIntro teams={teams} c={c} />
    </div>);
  if (sc === "comebackSummary") return <ComebackResult teams={teams} c={c} />;
  return <ComebackStatus teams={teams} c={c} />;
}

/* a game's or a round's result waits on the phones while the TV reveals it (the winner comes in last): true while it
   waits. The host's buttons wait with it, so Next can't skip the reveal by mistake (the owner, 1 Nov) */
function useTwoHold(pub: Pub) {
  /* (Fool Me Twice's lie detector draws its pens first: its result is in later) */
  /* (now the interrogation room, components/Interrogation.tsx, 3 Dec: once its first points are in) */
  const ir = pub.screen === "foolSummary" ? foolOfTwo(pub) : null;
  const foolAt = ir ? irPlan(ir).first - 1.5 : pub.screen === "foolSummary" && pub.summary ? foolDone(pub.summary.winner == null ? [1, 1] : pub.summary.winner === 0 ? [1, 2] : [2, 1], 2) : null;
  const sc = pub.screen, m = pub.mini;
  const won = sc === "auctionResult" ? pub.auction?.winner : sc === "battleSummary" ? pub.battle?.winner
    : sc === "roundScore" ? (pub.roundPts && pub.roundPts[0] !== pub.roundPts[1] ? (pub.roundPts[0] > pub.roundPts[1] ? 0 : 1) : null) : pub.summary?.winner;
  /* (not The Comeback's result: the reveal before it has already said how it went) */
  const holdKey = /Summary$|^auctionResult$|^roundScore$/.test(sc) && sc !== "comebackSummary" ? `${sc}:${m?.key ?? ""}:${pub.r}` : null;
  /* (the Cocktail or Dish's cocktail bar on the TV: once its winner's points have flown, components/DishBar.tsx) */
  const dish = sc === "dishSummary" ? dishOfTwo(pub) : null, dishAt = dish ? dishPlan(dish).winLand - 1.5 : null;
  /* (Secret Stakes' casino table on the TV: once its last points are on their way in, components/StakesTable.tsx) */
  const skAt = sc === "stakesSummary" && pub.stakes?.sum ? sktPlan(2).landed - 1.5 : null;
  /* (Guess the Flag's medal night: once its first points are in, components/FlagNight.tsx, 3 Dec) */
  const fl = sc === "flagSummary" ? flagOfTwo(pub) : null, flAt = fl ? fgsPlan(fl).first - 1.5 : null;
  /* (and Guess the Airport's departures hall: components/AirportNight.tsx, 3 Dec) */
  const ap = sc === "airportSummary" ? airportOfTwo(pub) : null, apAt = ap ? apPlan(ap).first - 1.5 : null;
  /* (and What Do You See?'s gallery: components/GalleryNight.tsx, 3 Dec) */
  const gl = sc === "seeSummary" ? galleryOfTwo(pub) : null, glAt = gl ? glPlan(gl).first - 1.5 : null;
  /* (and Drop the Pin's skydive: components/PinNight.tsx, 3 Dec) */
  const pn = sc === "pinSummary" ? pinOfTwo(pub) : null, pnAt = pn ? pnPlan(pn).first - 1.5 : null;
  /* (and Guess the Map's expedition map: components/MapNight.tsx, 4 Dec) */
  const mx = sc === "mapSummary" ? mapOfTwo(pub) : null, mxAt = mx ? mxPlan(mx).first - 1.5 : null;
  /* (and Don't Say the Same as Me's fortune teller's tent: components/FortuneTent.tsx, 4 Dec) */
  const ft = sc === "saySummary" ? fortuneOfTwo(pub) : null, ftAt = ft ? ftPlan(ft).first - 1.5 : null;
  /* (and Closest To Wins' darts pub: components/DartsPub.tsx, 3 Dec) */
  const dp = sc === "miniSummary" ? closestOfTwo(pub) : null, dpAt = dp ? dpPlan(dp).first - 1.5 : null;
  /* (Russian Roulette's High Noon on the TV: once its last points are on their way in, components/HighNoon.tsx, 3 Dec) */
  const hn = sc === "rouletteSummary" ? highNoonOfTwo(pub) : null, rrAt = hn ? hnPlan(2, hnShotsOf(hn)).landed - 1.5 : null;
  /* (and Standard Trivia's game-show studio at the end of a round, components/QuizShow.tsx, 3 Dec) */
  const qzAt = sc === "roundScore" ? qzsPlan(2).landed - 1.5 : null;
  /* (Majority Rules' election night on the TV: once its last points are on their way in, components/ElectionNight.tsx) */
  const el = sc === "majoritySummary" ? electionOfTwo(pub) : null, elAt = el ? Math.max(0, elPlan(el).landed - 1.5) : null;
  /* (and The Auction's auction house: components/AuctionHouse.tsx, 3 Dec) */
  const ah = sc === "auctionResult" ? auctionOfTwo(pub) : null, ahAt = ah ? ahPlan(ah).first - 1.5 : null;
  /* (and Battle of the Captains' pirate ship: components/PirateShip.tsx, 4 Dec) */
  const ps = sc === "battleSummary" ? battleOfTwo(pub) : null, psAt = ps ? psPlan(ps).first - 1.5 : null;
  return useRevealHold(holdKey, (foolAt ?? dishAt ?? skAt ?? flAt ?? apAt ?? glAt ?? pnAt ?? mxAt ?? ftAt ?? dpAt ?? ahAt ?? psAt ?? rrAt ?? qzAt ?? elAt ?? twoDone(won)) + 0.3);
}

/* the Cocktail or Dish's result, with a TV: Next waits until the cocktail bar's points have landed (components/DishBar.tsx) */
function useDishNext2(pub: Pub) {
  const d = pub.screen === "dishSummary" ? dishOfTwo(pub) : null;
  /* (and Secret Stakes' casino table: until its points have landed, components/StakesTable.tsx, 3 Dec) */
  const sk = pub.screen === "stakesSummary" ? stakesOfTwo(pub) : null;
  const skHeld = useStakesNextHold(sk ? `${pub.screen}:${pub.r}` : null, sk);
  /* (and Guess the Flag's medal night: until its points have landed, components/FlagNight.tsx, 3 Dec) */
  const fl = pub.screen === "flagSummary" ? flagOfTwo(pub) : null;
  const flHeld = useFlagNextHold(fl ? `${pub.screen}:${pub.r}` : null, fl);
  /* (and Guess the Airport's departures hall, components/AirportNight.tsx, 3 Dec) */
  const ap = pub.screen === "airportSummary" ? airportOfTwo(pub) : null;
  const apHeld = useAirportNextHold(ap ? `${pub.screen}:${pub.r}` : null, ap);
  /* (and What Do You See?'s gallery, components/GalleryNight.tsx, 3 Dec) */
  const gl = pub.screen === "seeSummary" ? galleryOfTwo(pub) : null;
  const glHeld = useGalleryNextHold(gl ? `${pub.screen}:${pub.r}` : null, gl);
  /* (and Drop the Pin's skydive, components/PinNight.tsx, 3 Dec) */
  const pn = pub.screen === "pinSummary" ? pinOfTwo(pub) : null;
  const pnHeld = usePinNextHold(pn ? `${pub.screen}:${pub.r}` : null, pn);
  /* (and Guess the Map's expedition map, components/MapNight.tsx, 4 Dec) */
  const mxD = pub.screen === "mapSummary" ? mapOfTwo(pub) : null;
  const mxHeld = useMapNextHold(mxD ? `${pub.screen}:${pub.r}` : null, mxD);
  /* (and Don't Say the Same as Me's fortune teller's tent, components/FortuneTent.tsx, 4 Dec) */
  const ftD = pub.screen === "saySummary" ? fortuneOfTwo(pub) : null;
  const ftHeld = useFortuneNextHold(ftD ? `${pub.screen}:${pub.r}` : null, ftD);
  /* (and Closest To Wins' darts pub, components/DartsPub.tsx, 3 Dec) */
  const dp = pub.screen === "miniSummary" ? closestOfTwo(pub) : null;
  const dpHeld = useDartsNextHold(dp ? `${pub.screen}:${pub.r}` : null, dp);
  /* (and Fool Me Twice's interrogation room, components/Interrogation.tsx, 3 Dec) */
  const ir = pub.screen === "foolSummary" ? foolOfTwo(pub) : null;
  const irHeld = useInterrogationNextHold(ir ? `${pub.screen}:${pub.r}` : null, ir);
  /* (and Russian Roulette's High Noon: until its points have landed, components/HighNoon.tsx, 3 Dec) */
  const hn = pub.screen === "rouletteSummary" ? highNoonOfTwo(pub) : null;
  const hnHeld = useHighNoonNextHold(hn ? `${pub.screen}:${pub.r}` : null, hn);
  /* (and Standard Trivia's game-show studio at the end of a round: components/QuizShow.tsx, 3 Dec) */
  const qz = quizOfTwo(pub), qzHeld = useQuizNextHold(qz ? `${pub.screen}:${pub.r}` : null, qz);
  /* (and Majority Rules' election night: until its points have landed, components/ElectionNight.tsx, 3 Dec) */
  const el = pub.screen === "majoritySummary" ? electionOfTwo(pub) : null;
  const elHeld = useElectionNextHold(el ? `${pub.screen}:${pub.r}:${el.pending ? "p" : "d"}` : null, el);
  /* (and The Auction's auction house, components/AuctionHouse.tsx, 3 Dec) */
  const ah = pub.screen === "auctionResult" ? auctionOfTwo(pub) : null;
  const ahHeld = useAuctionNextHold(ah ? `${pub.screen}:${pub.r}` : null, ah);
  /* (and Battle of the Captains' pirate ship, components/PirateShip.tsx, 4 Dec) */
  const ps = pub.screen === "battleSummary" ? battleOfTwo(pub) : null;
  const psHeld = usePirateNextHold(ps ? `${pub.screen}:${pub.r}` : null, ps);
  return useDishNextHold(d ? `${pub.screen}:${pub.r}` : null, d) || skHeld || flHeld || apHeld || glHeld || pnHeld || mxHeld || ftHeld || dpHeld || irHeld || ahHeld || psHeld || hnHeld || qzHeld || elHeld;
}
/* (in Next's place meanwhile) */
const NEXT_WAITS = <p className="text-center text-13 text-[var(--color-ink-3)] mt-auto" role="status">{SHOW_WAIT}</p>;

/* part: "pill" is only how your team did (it goes at the top of the phone, above the question), "rest" the result without it */
/* host: the host's phone sees the result at once; everyone else gets "Eyes on the TV" while the TV reveals it (the owner,
   on the 4 Nov audit, 3.9) */
/* a reveal nobody got: "Nobody got it." under its table, in every game (30 Nov, the owner) */
const NOBODY_LINE = <p className="text-center font-bold text-15 text-[var(--color-ink-2)]" role="status">Nobody got it.</p>;
function Result(p: { pub: Pub; mine?: 0 | 1; headOnly?: boolean; part?: "pill" | "rest"; host?: boolean; act?: (move: Record<string, unknown>) => void }) {
  const held = useTwoHold(p.pub) && !p.host, sc = p.pub.screen;
  const nobody = /Reveal$/.test(sc) && !["majorityReveal", "foolReveal", "stakesReveal"].includes(sc) && p.pub.reveal?.w === "none";
  return <><ResultBody {...p} />{nobody && !held && !p.headOnly && p.part !== "pill" && NOBODY_LINE}</>;
}
function ResultBody({ pub, mine, headOnly, part, host = false, act }: { pub: Pub; mine?: 0 | 1; headOnly?: boolean; part?: "pill" | "rest"; host?: boolean; act?: (move: Record<string, unknown>) => void }) {
  const T = pub.teams, sc = pub.screen, m = pub.mini;
  const heldNow = useTwoHold(pub) && !host;
  /* a question's result (the owner's pick, 1 Nov): how your team did in one pill, then a table, a row a team */
  const pill = (text: string, tone: Tone) => <YouPill text={text} tone={tone} />;
  const row = (t: 0 | 1, val: React.ReactNode, ok: boolean | null | undefined, end?: React.ReactNode, sub?: React.ReactNode): RRow =>
    ({ team: t, name: T[t].name, color: tc(t), letter: "AB"[t], val, ok: ok ?? null, end, sub, me: t === mine });
  /* (Guess the Flag: "the flag", not "the leg": 23 Nov, the owner) */
  const legPill = (w: unknown) => mine == null ? null : w === mine ? pill(sc === "flagReveal" ? FLAG.taken : sc === "closestReveal" || sc === "seeReveal" || sc === "pinReveal" || sc === "airportReveal" || sc === "mapReveal" || sc === "sayReveal" || sc === "dishReveal" ? "Your team takes it" : "Your team takes the leg", "ok") : w === "tie" ? pill("A point each", "ok")
    : w === "none" ? pill("Nobody gets it", "mid") : w === 0 || w === 1 ? pill("Not this time", "no") : null;
  /* how your team did on this question, in one pill */
  const MR = pub.majority?.reveal;
  const you: React.ReactNode = mine == null ? null
    : (sc === "answer" || sc === "suddenMiss") && pub.result ? (pub.result.by === mine ? pill(`Your team +${pub.result.pts}${pub.result.stolen ? ", stolen!" : ""}`, "ok")
      : (pub.calls || []).some((c) => c.team === mine && !c.ok) ? pill("Your team: wrong", "no")
      : pub.result.by != null ? pill(`${T[pub.result.by].name} +${pub.result.pts}${pub.result.stolen ? ", stolen" : ""}`, "mid") : pill("Nobody scores", "mid"))
    : sc === "closestReveal" || sc === "pinReveal" ? legPill(pub.reveal?.w)
    : sc === "majorityReveal" && MR ? (() => { const P = MAJ.pill(MR.right[mine], pub.majority?.n?.[mine] ?? 0); return pill(P.text, P.tone); })()
    : /^(flag|say|map|airport|see)Reveal$/.test(sc) && pub.reveal ? legPill(pub.reveal.w)
    : sc === "dishReveal" && pub.reveal ? legPill(pub.reveal.w)
    /* Fool Me Twice: what this fact gave your team, as with 3 to 8 (25 Nov) */
    : sc === "foolReveal" && pub.fool?.rev ? (() => { const P = FOOL.pill(pub.fool!.rev!.pts[mine] ?? 0); return pill(P.text, P.tone); })()
    /* Russian Roulette: right or wrong, and what the chamber paid (the bullet can cost 3) */
    : sc === "rouletteReveal" && pub.roulette?.rev ? (() => { const R = pub.roulette!.rev!, p = rrPill(pub.reveal?.ok?.[mine], !!pub.reveal?.typed?.[mine]?.length, R.level[mine], R.got[mine] ?? 0);
      return pill(p.text, p.tone); })()
    /* Secret Stakes: right or wrong, and what the bet came to */
    : sc === "stakesReveal" && pub.stakes?.rev ? (() => { const R = pub.stakes!.rev!, d = R.delta[mine] ?? 0, lv = skLevelWord(R.level[mine]);
      const P = skRevealPill(!!R.ok[mine], !!R.typed[mine], lv, d); return pill(P.text, P.tone); })()
    /* The Comeback: the team playing for it, right or wrong (the other team's phones: no pill, the table says it) */
    /* (the 3-8 team lines, every setup: "right · still in it", "all 3 right!", "wrong · no comeback": 25 Nov, the owner) */
    : sc === "comebackReveal" && pub.comeback?.teams.includes(mine) && pub.reveal ? (() => { const c = pub.comeback!, P = cbYouPill(!!pub.reveal!.ok?.[mine], !!pub.reveal!.typed?.[mine]?.length, c.i >= c.of, c.of); return pill(P.text, P.tone); })()
    : sc === "stakesSummary" && pub.stakes?.sum ? (() => { const P = skSumPill(pub.stakes!.sum!.net[mine] ?? 0); return pill(P.text, P.tone); })()
    : null;
  if (part === "pill") return heldNow ? null : <>{you}</>;
  if (heldNow) return <WatchTv />;
  const P = part === "rest" ? null : you;
  const name = (t: 0 | 1) => <b style={{ color: tc(t) }}>{T[t].name}</b>;
  /* the mini-game's own score, big: TEAM A 3 – 4 TEAM B (the same board as the TV's) */
  const board = (w: Two<number>, label: string, win: 0 | 1 | null) => <ScoreBoard pub={pub} w={w} win={win} label={label} size="phone" />;
  /* a game's (or a round's) result, as the 3-8 night's (the owner's pick, 1 Nov): your team in a pill, who won in one
     line, then the two teams' standings: the game's score, and what it adds to the night (or the night's total) */
  const standings = (o: { title: string; text: string; w: 0 | 1 | null; vals: Two<string | number>; col: string; endCol?: string;
    end?: (t: 0 | 1) => React.ReactNode; note?: string | null; you?: [string, Tone] | null }) => (<>
    {o.you && pill(o.you[0], o.you[1])}
    <TitleLine eyebrow={o.title} text={o.text} color={o.w == null ? "var(--color-gold)" : tc(o.w)} />
    <ResultTable big head={[o.col, o.endCol]} rows={(o.w === 1 ? [1, 0] as const : [0, 1] as const).map((t) => row(t, String(o.vals[t]), null, o.end?.(t)))} />
    {o.note && <div className="text-13 text-center" style={{ color: "var(--color-gold)" }}>{o.note}</div>}
  </>);
  const won3 = (w: 0 | 1 | null, aw: number | undefined, what: string): [string, Tone] | null => mine == null ? null
    : w == null ? [aw ? `Tied: +${aw} each` : "Nobody scores", aw ? "ok" : "mid"] : w === mine ? [`Your team wins ${what} · +${aw ?? 0}`, "ok"] : ["Not this time", "no"];
  if ((sc === "answer" || sc === "suddenMiss") && pub.result) {
    const Rr = pub.result, by = Rr.by;
    const quiet = ([0, 1] as const).filter((t) => silent(pub, t)).map((t) => `${T[t].name}: ${silent(pub, t)}`).join(" · ");
    const top = P;
    if (headOnly) return <>{top}</>;
    /* a row for each team that answered: the team asked, then the steal */
    /* (the host: Change in each row, which flips the call, as the list under it used to) */
    const rows = (pub.calls || []).map((c) => row(c.team, c.text || (c.aloud ? <WrongAloud /> : "No answer"), (c.text || c.aloud) && !c.skipped ? c.ok : null, <Pts n={by === c.team && c.ok ? Rr.pts : 0} />,
      /* (wraps under the answer on a narrow phone: on a 360-wide one it ran over the points, 11 Nov) */
      host && act ? <span className="flex flex-wrap items-center gap-x-2">{c.note && <span>{c.note}</span>}{c.changed && <span style={{ color: "var(--color-gold)" }}>host&rsquo;s call</span>}
        <button type="button" className="text-13 font-bold underline underline-offset-4 min-h-[44px] min-w-[44px] px-2" style={{ color: "var(--color-ink-2)" }} onClick={() => act({ type: "ui/flip", id: c.id })}>Change</button></span> : c.note));
    return (<>{top}{rows.length > 0 && <ResultTable rows={rows} head={["Said", "Pts"]} />}
      {/* (nobody got it: a line under the table that says so, 30 Nov, the owner) */}
      {by == null && (sc === "suddenMiss" ? <p className="text-center font-bold text-15 text-[var(--color-ink-2)]" role="status">{SD_MISS}</p> : NOBODY_LINE)}
      {quiet && <p className="text-center text-13 text-[var(--color-ink-3)]">{quiet}</p>}</>);
  }
  if (sc === "roundScore") { const rp = pub.roundPts ?? [0, 0], w = rp[0] === rp[1] ? null : rp[0] > rp[1] ? 0 : 1;
    return standings({ title: `Round ${pub.r + 1}`, text: w == null ? "A tied round" : `${T[w].name} win the round`, w,
      vals: [`+${rp[0]}`, `+${rp[1]}`], col: "This round", endCol: "Total", end: (t) => <span>{T[t].score}</span>,
      you: mine == null ? null : w == null ? ["A tied round", "mid"] : w === mine ? ["Your team wins the round", "ok"] : ["Not this round", "no"] }); }
  if (sc === "closestReveal" && pub.reveal) { const w = pub.reveal.w, ans = Number(pub.reveal.answer); return (<>
    {P}
    {/* ("+1" in a Pts column, the closest first, as with 3 to 8 teams: 23 Nov, the owner; the fact is on the answer's tile) */}
    {(() => { const off = (t: 0 | 1) => { const g = pub.reveal?.guesses?.[t]; return g == null ? Infinity : offBy(g, ans); };
      const took = (t: 0 | 1) => w === t || w === "tie", order = ([0, 1] as const).slice().sort((a, b) => off(a) - off(b) || a - b);
      return <ResultTable head={["Guess", "Pts"]} places={order.some(took)} rows={order.map((t) => { const g = pub.reveal?.guesses?.[t], o = off(t);
        return { ...row(t, g == null ? "No answer" : showNum(g), null, <Pts n={took(t) ? 1 : 0} />, g == null ? undefined : o === 0 ? "Spot on!" : `Off by ${showNum(o)}`), place: took(t) ? 1 : g == null ? null : 2 }; })} />; })()}</>); }
  if (sc === "majorityReveal" && pub.majority?.reveal) { const M = pub.majority, R = M.reveal!; return (<>
    {P}
    <ResultTable head={["Right"]} rows={([0, 1] as const).map((t) => row(t, `${R.right[t]} of ${M.n?.[t] ?? 0}`, null))} />
    {pub.mrFire && <p className="text-center text-15 font-bold">{pub.mrFire.map((f) => <span key={f.name} className="mx-2"><span className="flame">🔥</span>{f.name} · {f.n} in a row</span>)}</p>}
    {/* (the game so far is in the bar at the top: no second line saying it again, the owner, 1 Nov) */}</>); }
  if (sc === "pinReveal" && pub.pin?.reveal) { const R = pub.pin.reveal, w = pub.reveal?.w; return (<>
    {P}
    {/* ("+1" in a Pts column, the closest first, as with 3 to 8 teams: 23 Nov, the owner) */}
    {(() => { const km = (t: 0 | 1) => (R.pins[t] ? Math.round(R.km[t] ?? 0) : Infinity), took = (t: 0 | 1) => w === t || w === "tie";
      const order = ([0, 1] as const).slice().sort((a, b) => km(a) - km(b) || a - b);
      return <ResultTable head={["Off by", "Pts"]} places={order.some(took)} rows={order.map((t) => ({ ...row(t, R.pins[t] ? showKm(R.km[t] ?? 0) : "No pin", null, <Pts n={took(t) ? 1 : 0} />), place: took(t) ? 1 : R.pins[t] ? 2 : null }))} />; })()}</>); }
  if ((sc === "flagReveal" || sc === "seeReveal" || sc === "sayReveal" || sc === "mapReveal" || sc === "airportReveal") && pub.reveal) {
    const say = sc === "sayReveal", w = pub.reveal.w;
    const ok = (t: 0 | 1) => pub.reveal?.ok?.[t];
    const top = P;
    if (headOnly && (host || !CARD_SCREENS.includes(sc))) return <>{top}</>;
    return (<>
      {top}
      {/* (Guess the Flag: the point each flag pays, "+1", in a Pts column, as with 3 to 8 teams: 23 Nov, the owner) */}
      <ResultTable head={["Said", "Pts"]} rows={([0, 1] as const).map((t) => { const v = ok(t), x = pub.reveal?.typed?.[t]?.[0];
        return row(t, x ?? (pub.heard?.[t] === false ? <WrongAloud /> : "No answer"), x || pub.heard?.[t] === false ? v : null, <Pts n={w === t || w === "tie" ? 1 : 0} />,
          say && x && !v ? (pub.reveal?.offList?.[t] ? SAY.why.off : v === pub.reveal?.app?.[t] ? SAY.why.said : SAY.noScore) : undefined); })} /></>);
  }
  if (sc === "comebackReveal" && pub.reveal && pub.comeback) { const t = pub.comeback.teams[0] as 0 | 1, x = pub.reveal.typed?.[t]?.[0];
    if (headOnly) return <>{P}</>;
    return <>{P}<ResultTable head={["Said"]} rows={[row(t, x ?? "No answer", x ? pub.reveal.ok?.[t] : null)]} /></>; }
  /* (Russian Roulette: the table as with 3 to 8 teams, the most this spin first, with places; captains see it too, their
     Contest under it: 22 Nov, the owner) */
  if (sc === "rouletteReveal" && pub.reveal && pub.roulette?.rev) { const R = pub.roulette.rev, D = pub.roulette.draw;
    if (headOnly && host) return <>{P}</>;
    const g = R.got, pl = (t: 0 | 1) => ((g[t] ?? 0) > 0 ? ((g[t] ?? 0) >= (g[1 - t] ?? 0) ? 1 : 2) : null);
    const order = ([0, 1] as const).slice().sort((a, b) => (pl(a) ?? 9) - (pl(b) ?? 9) || (g[b] ?? 0) - (g[a] ?? 0) || a - b);
    return (<>{P}
      <ResultTable head={["Said", "Pts"]} places={order.some((t) => pl(t) != null)} rows={order.map((t) => { const v = pub.reveal?.ok?.[t], x = pub.reveal?.typed?.[t]?.[0];
        return { ...row(t, x ?? "No answer", x ? v : null, <Pts n={R.got[t]} />, rrRowSub(D[t]?.theme, rrLevelWord(R.level[t]), v, R.answer[t])), place: pl(t) }; })} /></>); }
  if (sc === "stakesReveal" && pub.stakes?.rev) return <>{P}</>;
  if (sc === "stakesSummary" && pub.stakes?.sum) return (<>{P}
    <TitleLine eyebrow="Secret Stakes" text="The bets are settled" color="var(--color-gold)" />
    <StakesPhone sk={pub.stakes} screen="stakesSummary" teams={rr2(pub)} me={mine ?? null} /></>);
  /* (the Cocktail or Dish: "Said | Pts", "+1" to whoever takes it, as with 3 to 8 teams: 24 Nov, the owner) */
  if (sc === "dishReveal" && pub.reveal) { const w = pub.reveal.w, C = pub.calls || [];
    if (headOnly && host) return <>{P}</>;
    return <>{P}<ResultTable head={["Said", "Pts"]} rows={([0, 1] as const).map((t) => { const c = C.find((x) => x.team === t);
      return row(t, c?.text || (c?.aloud ? <WrongAloud /> : "No answer"), c?.text || c?.aloud ? c?.ok : null, <Pts n={w === t ? 1 : 0} />); })} /></>; }
  if (sc === "auctionLeg" && pub.auction?.last) { const L = pub.auction.last; return (<>
    {/* one headline (who takes the leg); the how, small; the legs, as a board */}
    <div className="text-center flex flex-col items-center gap-2" role="status" aria-live="polite">
      <span className={"verdict text-13 " + (L.made ? "pos" : "neg")}>{L.made ? "Delivered" : "Short"}</span>
      <div className="display text-32 leading-none" style={{ color: tc(L.won) }}>{T[L.won].name} take the leg</div>
      <div className="text-14 text-[var(--color-ink-2)]">{name(L.by)} bid {L.bid}, named {L.count}.</div>
      {mine != null && <div className="text-13 font-bold" style={{ color: L.won === mine ? "var(--color-ok)" : "var(--color-ink-3)" }}>{L.won === mine ? "That's your team!" : "Not this time."}</div>}
    </div>
    {board(pub.auction.wins, "Legs so far", null)}</>); }
  if (sc === "auctionResult" && pub.auction) { const A = pub.auction, w = A.winner ?? null, aw = w != null ? A.award?.[w] ?? m?.pts : A.award?.[0];
    return standings({ title: "The Auction", text: w == null ? "Tied" : `${T[w].name} +${aw}`, w, vals: A.wins, col: "This game", endCol: "Tonight",
      end: (t) => <Pts n={A.award?.[t]} />, you: won3(w, aw, "the Auction") }); }
  /* ("This game | Tonight", as with 3 to 8 teams, every game: Russian Roulette 22 Nov, the rest 23 Nov, the owner) */
  if (/Summary$/.test(sc) && sc !== "battleSummary" && pub.summary) { const S = pub.summary, w = S.winner, aw = w != null ? S.award?.[w] ?? m?.pts : S.award?.[0];
    const res = standings({ title: m?.title ?? "Result", text: S.needsHost ? "Still tied" : w == null ? ((S.award?.[0] ?? 0) > 0 ? "Tied" : "Nobody scores") : `${T[w].name} +${aw}`, w,
      vals: S.wins.map((v) => (m?.pct ? `${v}%` : v)) as Two<string | number>, col: m?.pct ? "Right" : "This game", endCol: "Tonight", end: (t) => <Pts n={S.award?.[t]} />,
      note: S.needsHost ? "The host decides." : S.who, you: S.needsHost ? (mine == null ? null : ["Still tied: the host decides", "mid"]) : won3(w, aw, m?.title ?? "it") });
    /* Fool Me Twice: its awards under the result (16 Nov, the owner; with 2 teams, no prediction award: it's always the other team) */
    return m?.key === "fool" && S.fool ? <>{res}<AwardList awards={foolAwardList(S.fool, ([0, 1] as const).map((t) => ({ name: T[t].name, color: tc(t) })), true)} /></> : res; }
  if (sc === "battleSummary" && pub.battle) { const B = pub.battle, w = B.winner ?? null, aw = w != null ? B.award?.[w] ?? m?.pts : B.award?.[0];
    return standings({ title: "Battle of the Captains", text: w == null ? (B.note || "Tied") : `${T[w].name} +${aw}`, w, vals: B.score, col: "Right", endCol: "Tonight",
      end: (t) => <Pts n={B.award?.[t]} />, note: B.predict, you: won3(w, aw, "the Battle") }); }
  /* the night's end (the owner, 1 Nov): the winner clear at the top, how your team did, then the two teams' points */
  if (sc === "final") { const w = pub.winner ?? null; return (<>
    <WinnerCard eyebrow={w == null ? "The night ends" : "The winner"} name={w == null ? "Tied" : T[w].name} color={tc(w)} sub={w != null ? `${T[w].score} points` : `${T[0].score} each`} />
    {mine != null && <YouPill text={w == null ? "Tied" : w === mine ? "You won the night!" : "Not tonight"} tone={w === mine ? "ok" : w == null ? "mid" : "no"} />}
    <ResultTable big places head={["Points"]} rows={(w === 1 ? [1, 0] as const : [0, 1] as const).map((t) => ({ ...row(t, String(T[t].score), null), place: w == null || w === t ? 1 : 2 }))} />
    {/* the night's awards, as the TV shows them (30 Oct: they took the nutshell's place) */}
    <AwardShelf awards={pub.recap?.awards || []} color={(t) => tc(t as 0 | 1)} phone />
  </>); }
  return null;
}

/* what's on screen, close up: the question, the flag or the ingredients.
   It can't be selected or copied (no pasting it into a chatbot), and while
   the clock is paused it's hidden. */
/* counting: this phone counts the Auction's names, and shows its own count */
/* side: on a phone held sideways, the question, the flag, the photo, the recipe and the clock go to the left column
   (components/Side; upright nothing moves) */
/* the two teams as Fool Me Twice's pieces want them */
const foolTeams = (pub: Pub) => ([0, 1] as const).map((t) => ({ name: pub.teams[t].name, color: `var(--color-${t ? "b" : "a"})` }));
/* (who: this phone's player, for its own order of Fool Me Twice's answers) */
/* (buzzed: this phone has just buzzed, What Do You See?: its picture stops at once) */
function OnScreen({ pub, counting, small, side, mine, captain, who, picking, buzzed }: { pub: Pub; counting?: boolean; small?: boolean; side?: boolean; mine?: 0 | 1 | null; captain?: boolean; who?: string; picking?: boolean; buzzed?: boolean }) {
  /* (held sideways, the clock is 70, as with 3 to 8 teams: 22 Nov, the owner) */
  const spun = useSpun(pub.roulette?.spinAt), noTv = useNoTv(), sideways = useSideways();
  /* with no TV, nothing shows whether the other team has answered (19 Nov review): a line for it, in the TV's words
     ("Owls have answered"); who has bet is on every phone now (StakesPhone, StakesBet: 25 Nov) */
  const other = mine === 0 || mine === 1 ? (1 - mine) as 0 | 1 : null;
  const otherLine = noTv && other != null && !pub.paused ? (
    (pub.screen === "stakesQ" || (pub.screen === "rouletteQ" && spun)) && pub.sent?.[other] ? <><bdi>{pub.teams[other].name}</bdi> have answered.</> : null) : null;
  if (pub.paused && pub.agree?.kind === "swap") return <div className="text-center py-8" role="status"><div className="display text-40" style={{ color: "var(--color-gold)" }}>A new {pub.agree.what}?</div><p className="text-14 text-[var(--color-ink-2)] mt-1">The clock is stopped while {poss(pub.teams[pub.agree.team === 0 ? 1 : 0].name)} captain decides.</p></div>;
  if (pub.paused) return <div className="text-center py-8" role="status"><div className="display text-40" style={{ color: "var(--color-gold)" }}>Paused</div><p className="text-14 text-[var(--color-ink-2)] mt-1">{pub.pausedBy ? <><bdi>{pub.pausedBy}</bdi> paused it. </> : null}The question comes back when the clock restarts.</p></div>;
  return (<div className="noselect contents" {...noCopy}>
    {/* (no TV: each team's mascot peeks up over the question once its answer is in: components/PhoneStage.tsx, 30 Nov) */}
    <PhonePeeks teams={[0, 1].map((t) => ({ color: MANY_COLORS[t] }))} sent={BUZZ_TV.includes(pub.screen) ? [pub.buzz === 0, pub.buzz === 1] : [!!pub.sent?.[0], !!pub.sent?.[1]]} on={PEEK_TV.includes(pub.screen) && pub.screen !== "ask" && pub.screen !== "steal"} />
    {pub.screen === "sudden" && !pub.sudden?.ready && <SuddenRules pub={pub} size="phone" />}
    {pub.question && ["ask", "steal", "sudden", "miniQ", "sayQ", "sayReveal", "majorityQ", "battleQ", "battleTie", "comebackQ", "comebackReveal"].includes(pub.screen) && <p className={(/Reveal$|^answer$/.test(pub.screen) ? "text-15 text-[var(--color-ink-2)]" : qCls(pub.question, 20)) + " leading-snug text-center"}>{pub.question}</p>}
    {/* (the question small, the answer on its tile, the fact: the same look as with 3 to 8 teams, 25 Nov, the owner) */}
    {/* (no TV: the four answers, the wrong ones dropping away, then the right one, as on the TV: 30 Nov, the owner) */}
    {pub.screen === "majorityReveal" && pub.majority?.reveal && (noTv && pub.majority.options && pub.majority.reveal.counts && !motionOff()
      ? <MajorityRevealPhone question={pub.question} options={pub.majority.options} answer={pub.majority.reveal.answer} notes={pub.majority.reveal.notes} counts={pub.majority.reveal.counts} />
      : <AnswerLine question={pub.question} answer={pub.majority.reveal.answer} fact={pub.majority.reveal.notes} />)}
    {pub.screen === "flagQ" && <FlagImg name={pub.flag} h={small ? 96 : 150} />}
    {/* (the reveal as with 3 to 8 teams: the flag small, the answer on its tile, the fact under it: 23 Nov, the owner) */}
    {/* (Closest To Wins: the question small, the answer as people write it on its tile, the fact: as with 3 to 8 teams) */}
    {pub.screen === "closestReveal" && pub.reveal && <ClosestAnswer question={pub.question} answer={Number(pub.reveal.answer)} notes={pub.reveal.notes} />}
    {pub.screen === "flagReveal" && pub.reveal && <FlagAnswer flag={pub.flag} answer={pub.reveal.answer} notes={pub.reveal.notes} />}
    {/* Fool Me Twice: the fact (at the reveal, with the truth in it); the answers while they pick (a captain picks from
        its own buttons, below); the reveal */}
    {/^fool(Write|Pick|Reveal)$/.test(pub.screen) && pub.fool && <div className="flex flex-col gap-2 w-full">
      {pub.screen !== "foolReveal" && <FoolFact fool={pub.fool} size={small ? 16 : 19} />}
      {pub.screen === "foolPick" && pub.fool.opts && !captain && !picking && <FoolOptions opts={pub.fool.opts} seed={(who || "host") + "|" + pub.qid} />}
      {/* (who's in, on every phone, in the TV's words, as with 3 to 8: 25 Nov) */}
      {pub.screen !== "foolReveal" && <FoolStatus teams={foolTeams(pub)} done={(pub.screen === "foolPick" ? pub.fool.picked : pub.fool.wrote) || [false, false]}
        doing={": " + (pub.screen === "foolPick" ? FOOL.picking : FOOL.writing)} finished={": " + (pub.screen === "foolPick" ? FOOL.picked : FOOL.lieInShort)} />}
      {/* (the reveal, one card at a time, then the list: components/Fool.tsx, 30 Nov) */}
      {pub.screen === "foolReveal" && pub.fool.rev && <FoolRevealAll fool={pub.fool} teams={foolTeams(pub)} factSize={small ? 16 : 19} id={"ph|" + pub.fool.fact + "|" + pub.fool.rev.answer} />}
    </div>}
    {/* What Do You See?: the picture, clearing from the TV's clock; at the reveal the whole of it, and its credit */}
    {/* (sideways, the picture stays in the right column, as big as the screen's height allows: under the scores on the
       left it was cut off, 12 and 13 Nov) */}
    {(pub.screen === "seeQ" || pub.screen === "seeReveal") && pub.see && <div className="flex flex-col items-center gap-1">
      {/* (the question, by kind: the owner, 12 Nov) */}
      {pub.screen === "seeQ" && <SeeAsk kind={pub.see.kind} />}
      <SeePicture see={pub.see} deadline={pub.deadline} left={pub.left} clear={pub.screen === "seeReveal"} hold={!!buzzed && pub.buzz == null} w={pub.screen === "seeReveal" ? (small ? 180 : 240) : small ? 220 : 340} alt={pub.see.rev?.answer} />
      {pub.screen === "seeReveal" && <SeeCredit see={pub.see} size={11} />}
      {/* (as with 3 to 8 teams: who got it under the picture, then the answer on its tile and the fact: 23 Nov, the owner) */}
      {pub.screen === "seeReveal" && pub.see.rev && (() => { const w = seeWho(pub.see, rr2(pub)); return <span className="display text-18 text-center" style={{ color: w.color }}>{w.text}</span>; })()}
      {pub.screen === "seeReveal" && pub.reveal && <AnswerLine answer={pub.reveal.answer} fact={pub.reveal.notes} />}
      {/* the other team out (the TV's note, which no phone shows: with no TV, nobody would know they can wait for it to clear) */}
      {pub.screen === "seeQ" && mine != null && pub.see.out?.[mine === 0 ? 1 : 0] && <p className="text-14 font-semibold text-center leading-snug" style={{ color: "var(--color-no)" }}>
        <bdi>{pub.teams[mine === 0 ? 1 : 0].name}</bdi> are out of this picture.</p>}</div>}
    {/* (the captain's phone: the photo beside the clock, so the map gets the room) */}
    {pub.screen === "pinQ" && <PinBeside pin={pub.pin} deadline={pub.deadline} left={pub.left} timeUp={pub.timeUp} small={!!small} />}
    {/* (as with 3 to 8 teams: the map, the landmark's name on its tile, its place as the fact: 23 Nov, the owner) */}
    {/* (the host's map a little shorter, so who takes it shows above Next on a 360 by 780 phone; a team's phone has the side line) */}
    {pub.screen === "pinReveal" && pub.pin?.reveal && <PinAnswer marks={pinMarks(pub)} height={side ? 220 : 170} name={pub.pin.reveal.name} place={pub.pin.reveal.place} />}
    {/* (as with 3 to 8 teams: the board flips in; at the reveal, the airport on its tile, its code and city, the note:
       23 Nov, the owner) */}
    {pub.screen === "airportQ" && <Board air={pub.airport} size={small ? "small" : "phone"} flip />}
    {pub.screen === "airportReveal" && pub.reveal && <AnswerLine answer={pub.reveal.answer} fact={<AirportFact air={pub.airport} notes={pub.reveal.notes} />} />}
    {pub.screen === "rouletteQ" && pub.roulette && <RrPhone rr={pub.roulette} me={mine ?? null} teams={rr2(pub)} host={mine == null} />}
    {otherLine && <p className="text-center text-13 text-[var(--color-ink-3)]" role="status">{otherLine}</p>}
    {pub.screen === "rouletteReveal" && pub.roulette && <RrPhoneReveal rr={pub.roulette} me={mine ?? null} teams={rr2(pub)} />}
    {/* Secret Stakes: the themes (a captain's own buttons are below), your team's question, the reveal */}
    {/* (sideways it stays in the right column: under the scores on the left your question was cut off, 12 Nov) */}
    {/* (the betting clock at the top, under the title, without "seconds", as on 3 to 8 teams: 22 Nov, the owner) */}
    {pub.screen === "stakesPick" && <div className="grid place-items-center main-clock"><Clock deadline={pub.deadline} left={pub.left} timeUp={pub.timeUp} size={70} /></div>}
    {/^stakes(Pick|Q|Reveal)$/.test(pub.screen) && pub.stakes && <div className="noselect contents" {...noCopy}>
      <StakesPhone sk={pub.stakes} screen={pub.screen} teams={rr2(pub)} me={mine ?? null} cap={captain} /></div>}
    {pub.screen === "mapQ" && pub.map && <MapView id={pub.map.id} rev={pub.map.rev} reveal={false} hint={!!pub.map.hint} maxH={small ? 170 : 240} />}
    {/* (the reveal as with 3 to 8 teams: the map with its key, the title on its tile, the fact: 24 Nov, the owner) */}
    {pub.screen === "mapReveal" && pub.map && pub.reveal && <MapAnswer map={pub.map} answer={pub.reveal.answer} notes={pub.reveal.notes} h={small ? 140 : 180} />}
    {pub.auction && pub.screen === "auctionLeg" && <p className="text-center text-14 text-[var(--color-ink-2)]"><span className="eyebrow mr-2">Leg {pub.auction.wins[0] + pub.auction.wins[1]}</span>{pub.auction.cat}</p>}
    {pub.auction && /^auction(Bid|Run)$/.test(pub.screen) && <div className="text-center"><div className="eyebrow">Category</div><div className="display text-28" style={{ color: "var(--color-gold)" }}>{pub.auction.cat}</div>
      {pub.screen === "auctionBid" && <BidBoard pub={pub} />}
      {pub.screen === "auctionRun" && !counting && <div className="display text-44 mt-1"><LiveN A={pub.auction} /> / {pub.auction.bid}</div>}
      {pub.screen === "auctionRun" && pub.auction.countedBy && <div className="text-13 text-[var(--color-ink-2)] mt-1">Counted by <b>{pub.auction.countedBy}</b></div>}</div>}
    {/* (the reveal keeps the question's card in its place, every ingredient now, the answer coming in under it: 2 Dec, the owner) */}
    {(pub.screen === "dishQ" || pub.screen === "dishReveal") && pub.dish && <div className="card"><div className="eyebrow mb-2">Which {pub.dish.kind.toLowerCase()}? {pub.dish.ings.length} of {pub.dish.n}</div><Ings ings={pub.dish.ings} /></div>}
    {pub.screen === "dishReveal" && pub.reveal && <AnswerLine answer={pub.reveal.answer} />}
    {pub.reveal && /Reveal$/.test(pub.screen) && !["mapReveal", "sayReveal", "pinReveal", "rouletteReveal", "flagReveal", "closestReveal", "seeReveal", "airportReveal", "dishReveal"].includes(pub.screen) && <div className="display text-30 text-center" style={{ color: "var(--color-gold)" }}>{pub.reveal.answer}</div>}
    {pub.reveal && pub.screen === "sayReveal" && <AnswerLine label={SAY.secret} answer={pub.reveal.answer} />}
    {/* (the question small, the answer on its tile, the fact under it: as every other game's answer, 30 Nov, the owner) */}
    {(pub.screen === "answer" || pub.screen === "suddenMiss") && pub.result && <AnswerLine question={pub.question} answer={pub.result.answer} fact={pub.result.notes} />}
    {(["ask", "steal", "miniQ", "flagQ", "seeQ", "dishQ", "mapQ", "auctionRun", "sayQ", "pinQ", "airportQ", "majorityQ", "stakesQ", "battleQ", "comebackQ", "foolWrite", "foolPick"].includes(pub.screen) || (pub.screen === "rouletteQ" && spun)
      /* sudden death and the tie-breaker: their clock (the tie-breaker's with no host; a host's has none) */
      || ((RACE(pub) || SD_BUZZ(pub)) && (!!pub.deadline || (pub.left ?? 0) > 0))) && !(small && pub.screen === "pinQ") && !(pub.screen === "dishQ" && pub.dish?.typeBy)
      /* (What Do You See?, a buzz: one clock, the team's 10 seconds; the captain who buzzed has it on the answer card) */
      && !(pub.screen === "seeQ" && pub.see?.typeBy && captain && pub.buzz === mine) && !(pub.screen === "airportQ" && pub.airport?.typeBy && captain && pub.buzz === mine) && <ToSide when={side && pub.screen !== "miniQ"} order={9} className="side-clock"><div className={"grid place-items-center main-clock" + (pub.screen === "miniQ" ? " clock-last" : "")}><Clock deadline={pub.screen === "seeQ" && pub.see?.typeBy ? pub.see.typeBy : pub.screen === "airportQ" && pub.airport?.typeBy ? pub.airport.typeBy : pub.deadline} left={(pub.screen === "seeQ" && pub.see?.typeBy) || (pub.screen === "airportQ" && pub.airport?.typeBy) ? undefined : pub.left} timeUp={pub.timeUp} size={pub.screen === "dishQ" || pub.screen === "mapQ" || small ? 64 : pub.screen === "ask" || pub.screen === "steal" ? 72 : sideways ? 70 : 90} /></div></ToSide>}
    {/* The Comeback: who is still in it, under the question (and, at the reveal, the answer) */}
    {/^comeback(Q|Reveal)$/.test(pub.screen) && <ComebackTop pub={pub} />}
    {/* the Battle: the last answer, once there's no new question to read (during the questions it's on the TV only) */}
    {pub.battle?.half?.length && pub.screen === "battleHandoff" ? <BattleHalf half={pub.battle.half} />
      : pub.battle?.last && /^battle(Handoff|Summary)$/.test(pub.screen) && <BattleAnswer last={pub.battle.last} />}
  </div>);
}

/* the Battle at halfway: every one of the first captain's answers, the right one beside each miss */
/* (3 Nov, the owner: no RIGHT/WRONG word, which ran off a phone's edge: the captain's answer in green or red, with a
   small tick or cross in front for anyone who can't tell the two apart, and the right answer after a wrong one, in
   grey. Long ones wrap, nothing is cut) */
export function BattleHalf({ half, size = 14, cols = 1 }: { half: NonNullable<NonNullable<Pub["battle"]>["half"]>; size?: number; cols?: number }) {
  return (
    <div className="grid grid-flow-col gap-x-14 gap-y-1.5 w-full" style={{ fontSize: size, gridTemplateRows: `repeat(${Math.ceil(half.length / cols)}, auto)`, gridAutoColumns: "minmax(0, 1fr)" }}>
      {half.map((e, i) => { const c = e.got === true ? "var(--color-ok)" : e.got === false ? "var(--color-no)" : "var(--color-ink-2)"; return (
        <div key={i} className="flex items-baseline gap-2 text-left min-w-0">
          <span className="text-[var(--color-ink-3)] shrink-0 tabular-nums" style={{ width: size * 1.6 }}>{i + 1}</span>
          <span className="flex-1 min-w-0 break-words leading-snug">
            <span className="font-bold" style={{ color: c }}>
              {e.got != null && <span aria-label={e.got ? "right:" : "wrong:"} className="mr-1">{e.got ? "\u2713" : "\u2717"}</span>}
              {/* (said aloud, with a host, nothing was typed: the answer itself when right, "Missed" when not) */}
              {e.said || (e.got && e.answer) || (e.got === false ? "Missed" : <span className="font-normal text-[var(--color-ink-3)]">No answer</span>)}</span>
            {!e.got && e.answer && <span className="text-[var(--color-ink-3)]"> · {e.answer}</span>}</span>
        </div>); })}
    </div>);
}

/* the Battle's last answer, once it's settled: "Answer: X" */
export function BattleAnswer({ last, size = 15, prev }: { last: { answer: string; got: boolean | null }; size?: number; prev?: boolean }) {
  /* "Last answer" while the next question is up, so it can't be read as that one's */
  return <p className="text-center text-[var(--color-ink-2)]" style={{ fontSize: size }} role="status">{prev ? "Last answer" : "Answer"}: <b className="text-[var(--color-ink)]">{last.answer}</b>{last.got != null && <> · <Verdict v={last.got} /></>}</p>;
}

/* the screens that show who won what (see Result) */
const RESULT = /^(answer|suddenMiss|roundScore|comebackReveal|closestReveal|flagReveal|sayReveal|mapReveal|pinReveal|airportReveal|majorityReveal|dishReveal|auctionLeg|auctionResult|\w+Summary|final)$/;

/* what this question means for YOU, under the "Question for TEAM" head */
/* a long question (over 120 characters) in a size that keeps Send on screen */
const qCls = (q?: string | null, base = 18) => "font-bold " + ((q || "").length > 120 ? "text-16" : "text-" + base);

function youLine(pub: Pub, me: Member, capName?: string): React.ReactNode {
  const T = pub.teams, mine = me.team as 0 | 1, cap = me.role === "captain", ours = pub.turn === mine, them = T[pub.turn ?? 0].name;
  if (capName) capName = iso(capName);
  const to = capName ? `send ideas to ${capName}` : "send ideas to your captain";
  if (pub.lifeline) return pub.lifeline.team === mine ? (pub.lifeline.key === "friend" ? "Your team is calling a friend." : "Double Dip: two answers on this one.") : `${T[pub.lifeline.team].name} are using a lifeline.`;
  if (pub.pending) return pub.pending.team === mine ? "Answer sent. The game is checking it." : `${them} answered. The game is checking it.`;
  /* sent, with a host: locked in until the host rules */
  if (ours && pub.sent?.[mine] && pub.mode === "host") return cap ? "Sent. Waiting for the host." : "Your captain has answered. The host decides.";
  /* (the first team's miss first, when the game has it: "Owls said ~~Brel~~: wrong.": 30 Nov, the owner, option A) */
  const miss = missWords(pub, !ours);
  if (pub.screen === "steal") return ours ? <>{miss ?? "They missed. "}{cap ? "Your steal, captain: type it below." : `Your steal: ${to}.`}</> : <>{miss ?? "You missed. "}{them} can steal it now.</>;
  return ours ? (cap ? "Your question, captain: type the answer below." : `Your team's question: ${to}.`) : "Not yours. If they miss, you can steal it.";
}

/* the top of a phone: Classic's layouts for the intros and questions, a plain status line for the rest */
function Head({ pub, me, capName, canArm, onArm, busy }: { pub: Pub; me: Member; capName?: string; canArm?: (t: 0 | 1) => boolean; onArm?: (t: 0 | 1) => void; busy?: boolean }) {
  const noTv = useNoTv();
  if (pub.screen === "roundIntro") return <RoundIntro pub={pub} size="phone" canArm={canArm} onArm={onArm} busy={busy} />;
  if (pub.screen === "ask" || pub.screen === "steal") return <AskHead pub={pub} size="phone" you={youLine(pub, me, capName)} go={pub.turn === me.team && !pub.lifeline && !pub.pending} />;
  if (/Intro$/.test(pub.screen) && pub.mini) return <MiniIntro pub={pub} size="phone" />;
  if (pub.screen === "comebackIntro") return <ComebackTop pub={pub} />;
  /* (the result: your team's line, who is back in it, then each team: as with 3 to 8 teams, 25 Nov, the owner) */
  if (pub.screen === "comebackSummary" && pub.comeback) { const c = pub.comeback, h = cbResultHead(c, comebackTeams(pub)), Y = me.team != null && c.teams.includes(me.team) ? cbSumPill(c, me.team) : null;
    return (<>{Y && <YouPill text={Y.text} tone={Y.tone} />}<TitleLine eyebrow={COMEBACK_TITLE} text={h.text} color={h.color} /><ComebackTop pub={pub} /></>); }
  if (RESULT.test(pub.screen)) return null;            // the result says it
  /* (Russian Roulette's reveal: the "Your team" line says it, no "The reveal" above it, as with 3 to 8: 25 Nov) */
  if (pub.screen === "rouletteReveal") return null;
  /* (Fool Me Twice, a captain writing: the line is under the lie box, as with 3 to 8: 25 Nov) */
  if (pub.screen === "foolWrite" && me.role === "captain" && me.team != null && !pub.sent?.[me.team]) return null;
  /* Fool Me Twice, the captain picking the truth: its line sits under the answers, not here too (21 Nov, the owner) */
  if (pub.screen === "foolPick" && !pub.paused && !pub.lifeline && me.role === "captain" && me.team != null && pub.fool?.opts) return null;
  /* on a question, the question (or flag, or map) is the thing to look at: the instruction steps back */
  /* (out of a picture: said plainly, in red, not stepped back) */
  const quiet = QUIET.includes(pub.screen) && !pub.paused && !((pub.screen === "seeQ" || pub.screen === "airportQ") && me.team != null && (pub.out?.[me.team] || pub.buzz != null));
  /* your move now (gold) or stay out of it (grey), so "Type it fast!" and "Not a word!" can't be mixed up (3 Nov) */
  const tone = statusTone(pub, me);
  return <p className={"text-center text-balance leading-snug " + (quiet ? "text-14 font-semibold text-[var(--color-ink-3)]" : "font-bold text-18")} role="status" aria-live="polite"
    style={!quiet && tone ? { color: tone === "go" ? "var(--color-gold)" : tone === "no" ? "var(--color-no)" : "var(--color-ink-3)" } : undefined}>{status(pub, me, noTv)}</p>;
}
function statusTone(pub: Pub, me: Member): "go" | "hush" | "no" | null {
  const mine = me.team, cap = me.role === "captain", sc = pub.screen;
  if (pub.lifeline || pub.paused) return null;
  if ((sc === "seeQ" || sc === "airportQ") && mine != null && pub.out?.[mine]) return "no";
  if ((sc === "seeQ" || sc === "airportQ") && pub.buzz != null) return pub.buzz === mine ? "go" : "hush";
  if (sc === "battleQ") return cap && pub.battle?.cap === mine ? "go" : "hush";
  if (SD_BUZZ(pub)) return mine != null && pub.out?.[mine] ? "no" : pub.buzz != null ? (pub.buzz === mine ? "go" : "hush") : "go";
  if (sc === "battleTie" || sc === "sudden") return cap ? "go" : "hush";
  if (sc === "comebackQ") return cap && mine != null && pub.comeback?.teams.includes(mine) ? "go" : "hush";
  if (sc === "dishQ" && cap && pub.buzz === mine && !pub.sent?.[mine as 0 | 1]) return "go";
  /* Secret Stakes: the captain's bet, in gold till it's locked in, as on 3 to 8 teams (22 Nov, the owner) */
  if (sc === "stakesPick" && cap && mine != null && !pub.stakes?.locked[mine]) return "go";
  return null;
}

const QUIET = ["miniQ", "flagQ", "seeQ", "mapQ", "sayQ", "pinQ", "airportQ", "majorityQ", "rouletteQ", "stakesQ", "dishQ"];
/* Russian Roulette: the two teams as the barrel draws them (their colour and letter) */
const rr2 = (pub: Pub): RrTeam[] => [0, 1].map((t) => ({ name: pub.teams[t].name, color: `var(--color-${t ? "b" : "a"})`, letter: "AB"[t] }));
/* a phone held sideways: on these, the top line (the question's title, or what to do) goes to the left column too */
const SIDE_Q = ["comebackQ", "ask", "steal", "miniQ", "flagQ", "seeQ", "dishQ", "mapQ", "sayQ", "pinQ", "airportQ", "majorityQ", "rouletteQ", "stakesQ", "battleQ"];
/* the lie this phone sent for this fact (kept on the phone once the TV took it) */
const myLie = (qid: unknown) => { try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i) || ""; if (k.startsWith("qmb.fool.lie.") && k.endsWith("." + qid)) return localStorage.getItem(k); } } catch { /* none */ } return null; };
function status(pub: Pub, me: Member, noTv = false) {
  const T = pub.teams, mine = me.team as 0 | 1, cap = me.role === "captain";
  if (pub.lifeline) return pub.lifeline.team === mine ? (pub.lifeline.key === "friend" ? "Your team is calling a friend" : "Double Dip: two answers") : `${T[pub.lifeline.team].name} used a lifeline`;
  if (TIE_SCREENS.includes(pub.screen)) return `${tieHead(pub)}. ${tieCall(pub)}`;
  if (pub.screen === DECIDED) return `${decidedHead(pub)} ${decidedCall(pub)}`;
  switch (pub.screen) {
    case "ask": return pub.turn === mine ? (cap ? "Your question. Type your answer." : "Your team's question. Help your captain!") : `${T[pub.turn ?? 0].name} are answering. Get ready to steal.`;
    case "steal": return pub.turn === mine ? (cap ? "Steal! Type your answer." : "Steal! Help your captain.") : `${T[pub.turn ?? 0].name} can steal it`;
    case "answer": return pub.result?.by == null ? "Nobody scored" : pub.result.by === mine ? `+${pub.result.pts} to your team!` : `${T[pub.result.by].name} scored`;
    case "roundIntro": return `Round ${pub.r + 1}: ${pub.theme}`;
    case "roundScore": return `End of round ${pub.r + 1}`;
    /* (with a host, the buzzer: as the Cocktail or Dish says it, 2 Dec) */
    case "sudden": return !pub.sudden?.ready ? "Sudden death: you're tied" : pub.sudden.buzz ? (pub.buzz === mine ? (pub.sent?.[mine] ? "Answer sent. The host decides."
        : cap ? `${pub.by && pub.by !== me.name ? "Your team" : "You"} buzzed! Say it out loud and type it.` : `${pub.by === me.name ? "You" : "Your team"} buzzed! Say it out loud: your captain types it.`)
      : pub.buzz != null ? `${T[pub.buzz].name} buzzed` : pub.out?.[mine] ? "You're out of this one" : "Know it? BUZZ!") : cap ? (pub.out?.[mine] ? "Wrong. You're out of this one." : pub.sent?.[mine] ? `Answer sent. ${pub.mode === "nohost" ? "The game checks it." : "The host decides."}` : "Type it and send it. First right answer wins!") : "Sudden death: captains only. Not a word!";
    /* The Comeback: its captain answers; its players watch; the other team waits */
    case "comebackQ": { const t = pub.comeback?.teams[0] ?? 0;
      return t === mine ? (cap ? CB_TOP_CAP : CB_TOP_PLAYER) : cbTopWatch(T[t].name); }
    case "miniQ": return cap ? CLOSEST.topCaptain : CLOSEST.topPlayer;
    case "flagQ": return cap ? FLAG.topCaptain : FLAG.topPlayer;
    /* (12 Nov, the owner: any player can buzz, the captain types; pub.see.by: who hit BUZZ) */
    /* Fool Me Twice: write a lie, then find the truth */
    case "foolWrite": return pub.sent?.[mine] ? FOOL.lieSent(cap ? myLie(pub.qid) : null) : cap ? "Write a lie that sounds true." : "Help your captain write a lie that sounds true.";
    case "foolPick": return pub.sent?.[mine] ? "Picked. Wait for the reveal." : cap ? "Which one is the truth?" : "Your captain picks the truth.";
    case "foolReveal": return "The reveal";
    case "seeQ": { const by = pub.see?.by, me1 = !!by && by === me.name;
      return pub.see?.out?.[mine] ? (!pub.sent?.[mine] && pub.heard?.[mine] !== false ? "Time's up. You're out of this picture." : cap ? "Wrong. You're out of this picture." : "Your team guessed wrong: out of this picture.")   // ("your team", not "your captain": 23 Nov, the owner)
      : pub.buzz === mine ? (pub.sent?.[mine] ? "Answer sent. The game checks it."
        : cap ? `${me1 || !by ? "You" : "Your team"} buzzed! Say it out loud and type it.` : `${me1 ? "You" : "Your team"} buzzed! Say it out loud: your captain types it.`)
      : pub.buzz != null ? `${T[pub.buzz].name} buzzed` : "Know it? BUZZ!"; }
    case "pinQ": return cap ? PIN.topCaptain : PIN.topPlayer;
    /* (a buzzer, as What Do You See?: 29 Nov, the owner) */
    case "airportQ": { const by = pub.by, me1 = !!by && by === me.name;
      return pub.out?.[mine] ? (!pub.sent?.[mine] && pub.heard?.[mine] !== false ? "Time's up. You're out of this board." : cap ? "Wrong. You're out of this board." : "Your team guessed wrong: out of this board.")
      : pub.buzz === mine ? (pub.sent?.[mine] ? "Answer sent. The game checks it."
        : cap ? `${me1 || !by ? "You" : "Your team"} buzzed! Say it out loud and type it.` : `${me1 ? "You" : "Your team"} buzzed! Say it out loud: your captain types it.`)
      : pub.buzz != null ? `${T[pub.buzz].name} buzzed` : AIRPORT.topCaptainBuzz; }
    case "rouletteQ": return cap ? RR_TOP_CAP : RR_TOP_PLAYER;
    case "stakesPick": return skBetLine(cap, !!pub.stakes?.locked[mine]);
    case "stakesQ": return cap ? SK_TOP_CAP : SK_TOP_PLAYER;
    case "stakesReveal": return SK_TOP_REVEAL;
    /* (who drew the bullet is the line under the barrel, once it stops: said up here too, it came twice and before the
       barrel had stopped: 15 Nov, a live game) */
    case "rouletteReveal": return "The reveal";
    case "majorityQ": return MAJ.top;
    case "dishQ": return pub.buzz === mine ? (pub.sent?.[mine] ? `Answer sent. ${pub.mode === "nohost" ? "The game checks it." : "The host decides."}`
        /* (anyone on the team buzzes, and says it out loud: 29 Nov, the owner) */
        : cap ? `${pub.by && pub.by !== me.name ? "Your team" : "You"} buzzed! Say it out loud and type it.` : `${pub.by === me.name ? "You" : "Your team"} buzzed! Say it out loud: your captain types it.`) : pub.buzz != null ? `${T[pub.buzz].name} buzzed` : pub.out?.[mine] ? (pub.dish?.late === mine ? "Time's up. You're out of this one." : "You're out of this one") : cap ? DISH.topCaptainTwo : DISH.topPlayer;
    case "sayQ": return cap ? SAY.topCaptain : SAY.topPlayer;
    /* Team A's captain plays the first half, then Team B's: the one who's finished isn't "next" */
    case "battleQ": return pub.battle?.cap === mine ? (cap ? (pub.mode === "nohost" ? "Your question. Type it fast!" : "Your question. Say it out loud!") : "Your captain's battle. Not a word!")
      : cap ? (mine === 0 ? `Your half is done. ${poss(T[1].name)} captain now. Stay quiet.` : "Your turn is next. Stay quiet.") : "Captains only. Not a word!";
    case "battleHandoff": return `${poss(T[1].name)} captain is next`;
    case "battleTie": return cap ? (pub.out?.[mine] ? "Wrong. You're out of this one." : pub.sent?.[mine] ? `Answer sent. ${pub.mode === "nohost" ? "The game checks it." : "The host decides."}` : "Tie-breaker: type it and send it. First right answer takes it!") : "Captains only. Not a word!";
    case "mapQ": return cap ? MAP.topCaptain : MAP.topPlayer;
    case "auctionBid": return pub.auction?.turn === mine ? (cap ? "Your bid: raise, or pass" : "Your captain is bidding") : `${T[pub.auction?.turn ?? 0].name} are bidding`;
    case "auctionRun": return pub.auction?.by === mine ? (cap ? `Name ${pub.auction?.bid}! Out loud!` : `Name ${pub.auction?.bid}! Out loud!`) : `${T[pub.auction?.by ?? 0].name} have to name ${pub.auction?.bid}`;
    default: return pub.mini ? pub.mini.title : noTv ? "Get ready" : "Eyes on the TV";
  }
}

/* A PLAYER's phone: what's on screen, the scores, and a box to suggest an
   answer to the captain. Players never answer directly. */
/* (the room's reactions on a game's result, under everything: components/Reactions.tsx) */
export function PlayerGame(p: { pub: Pub; me: Member; members: Member[]; code: string }) {
  return <>{losersOn(p.pub) ? <Losers2 pub={p.pub} me={p.me} code={p.code} /> : <PlayerGameBody {...p} />}<GameEndReact on={reactScreen2(p.pub.screen)} k={rxKey2Pub(p.pub)} code={p.code} reacts={p.pub.reacts} name={p.me.name} /><Lb2 pub={p.pub} code={p.code}><Final2 pub={p.pub} code={p.code} /><Dish2 pub={p.pub} code={p.code} me={p.me.team as number | null} /><Stakes2 pub={p.pub} code={p.code} /><Flag2 pub={p.pub} code={p.code} /><Airport2 pub={p.pub} code={p.code} /><See2 pub={p.pub} code={p.code} /><Pin2 pub={p.pub} code={p.code} /><Map2 pub={p.pub} code={p.code} /><Say2 pub={p.pub} code={p.code} /><Closest2 pub={p.pub} code={p.code} /><Fool2 pub={p.pub} code={p.code} /><Auction2 pub={p.pub} code={p.code} /><Battle2 pub={p.pub} code={p.code} /><Roulette2 pub={p.pub} code={p.code} /><Quiz2 pub={p.pub} code={p.code} /><Election2 pub={p.pub} code={p.code} /><PhoneMoments2 pub={p.pub} /></Lb2></>;
}
function PlayerGameBody({ pub, me, members, code }: { pub: Pub; me: Member; members: Member[]; code: string }) {
  const noTv = useNoTv();
  const mine = me.team as 0 | 1;
  const [text, setText] = useState(""), [sent, setSent] = useState<string | null>(null);
  useEffect(() => { setSent(null); setText(""); }, [pub.qid]);
  const cap = members.find((m) => m.team === mine && m.role === "captain");
  /* (Fool Me Twice: this player's tap while the captain picks, for this fact) */
  const [foolTap, setFoolTap] = useState<{ q: string; k: number } | null>(null);
  const foolHelp = pub.screen === "foolPick" && !!pub.fool?.opts && !pub.paused && !pub.sent?.[mine];
  const myPick = foolTap?.q === String(pub.qid) ? foolTap.k : null;
  /* only while it can help: not on the other team's question or steal (20 Oct: players suggested to a
     captain who couldn't answer), nor once their captain's answer is in */
  const notOurs = (pub.screen === "ask" || pub.screen === "steal") && pub.turn !== mine;
  /* (Fool Me Twice: a lie to suggest while the captain writes; none while it picks, as with 3 to 8: 25 Nov) */
  const canSuggest = !!pub.qid && ANSWERING.includes(pub.screen) && !CAPTAINS_ONLY.includes(pub.screen) && pub.screen !== "foolPick" && !notOurs && !pub.sent?.[mine];
  const np = useNoPaste(code, pub.qid);
  /* the Auction: a count-along, on this phone only (the TV's count is the one that counts); the Battle: one call on
     your captain's score, before their first question (29 Oct) */
  const [tally, setTally] = useState(0), [pred, setPred] = useState<number | null>(null), [predBusy, setPredBusy] = useState(false);
  useEffect(() => { setTally(0); }, [pub.qid]);
  useEffect(() => { setPred(null); }, [pub.screen]);
  const predict = async (n: number) => {
    setPredBusy(true);
    try { await sendAction(code, "answer", { predict: n, team: mine, k: `${pub.qid}|${pub.screen}` }); setPred(n); } catch { /* the TV says why, under the buttons */ }
    setPredBusy(false);
  };
  const callIt = (pub.screen === "battleIntro" || pub.screen === "battleHandoff") && pub.battle && pub.battle.cap === mine;
  const suggest = async () => { const t = text.trim(); if (!t) return; try { await sendAction(code, "suggest", { team: mine, qid: pub.qid, text: t.slice(0, 80) }); setSent(t); setText(""); } catch { /* the phone already says so; the text stays */ } };
  /* What Do You See? (12 Nov, the owner): any player can buzz for the team; the captain types the answer. The BUZZ
     shows at once on this phone (the TV confirms it a moment later, or says who was first) */
  const [buzzed, setBuzzed] = useState(false);
  const outKey = `${pub.out?.[0]}|${pub.out?.[1]}`;
  useEffect(() => { setBuzzed(false); }, [pub.qid, pub.screen, pub.buzz, outKey]);
  const canBuzz = isBuzz(pub) && !pub.paused && pub.buzz == null && !pub.out?.[mine];
  return (
    <div className="flex flex-col gap-4 flex-1">
      {/* the Battle: your call on your captain's score, above the intro so nobody has to scroll for it */}
      {callIt && (
        <div className="card flex flex-col gap-2">
          <div className="eyebrow">Your call: how many will {cap?.name || "your captain"} get, out of {pub.battle!.n}?</div>
          {pred != null ? <p className="text-15">You said <b>{pred}</b>. The summary tells.</p>
            : <div className="grid grid-cols-6 gap-1.5">{Array.from({ length: pub.battle!.n + 1 }, (_, n) => <button key={n} className="btn btn-sm" disabled={predBusy} onClick={() => void predict(n)}>{n}</button>)}</div>}
        </div>)}
      <ToSide order={2} when={SIDE_Q.includes(pub.screen) && !pub.paused}><Head pub={pub} me={me} capName={cap?.name} /></ToSide>
      {/* Majority Rules' join screen: the rules, then your team's list (the 3-to-8 order, every setup: 25 Nov) */}
      {pub.screen === "majorityIntro" && <MajorityList pub={pub} me={me} />}
      <Result pub={pub} mine={mine} part="pill" />
      {pub.screen === "majorityReveal" && <MajorityPad pub={pub} me={me} code={code} />}
      <OnScreen pub={pub} side mine={mine} who={me.user_id} picking={foolHelp} buzzed={buzzed} />
      {/* Fool Me Twice: while the captain picks, a tap tells the captain which one you think is true (25 Nov, the owner) */}
      {foolHelp && pub.fool?.opts && (
        <div className="flex flex-col gap-2">
          <FoolOptions opts={pub.fool.opts} seed={me.user_id + "|" + pub.qid} mine={myPick} locked={false}
            onPick={(k) => { setFoolTap({ q: String(pub.qid), k }); void sendAction(code, "suggest", { team: mine, qid: pub.qid, text: pub.fool!.opts![k].slice(0, 80), pick: k }).catch(() => setFoolTap(null)); }} />
          <p className="text-13 text-center text-[var(--color-ink-3)]" role="status">{myPick != null ? FOOL.helpPicked(cap?.name || "Your captain") : FOOL.helpPick(cap?.name || "Your captain")}</p>
        </div>)}
      {pub.screen === "majorityQ" && <MajorityPad pub={pub} me={me} code={code} />}
      <Result pub={pub} mine={mine} part="rest" />
      {pub.screen === "final" && <Line className="!text-13">{pub.mode === "nohost" ? "A captain chooses" : "The host chooses"}: play again with the same teams, or end the night.</Line>}
      {/* the Battle's twenty calls, read-only, on every phone (the 4 Nov audit, 3.12: players only saw "Waiting for…") */}
      {pub.screen === "battleReview" && <Calls pub={pub} act={() => {}} />}
      <WaitingForHost pub={pub} members={members} />
      {canBuzz && <BuzzPad color={tc(mine)} buzzed={buzzed} buzz={() => { setBuzzed(true); void sendAction(code, "buzz", {}).catch(() => setBuzzed(false)); }} />}
      {/* the captain has sent: the players are told, as with 3 to 8 teams (23 Nov, the owner) */}
      {!pub.paused && ["miniQ", "flagQ", "mapQ", "sayQ", "pinQ", "airportQ", "rouletteQ", "stakesQ"].includes(pub.screen) && pub.sent?.[mine] && <><WaitMascot seed={pub.qid ?? ""} /><p className="text-center font-bold text-16" role="status">Locked in. The answer comes up when the time&rsquo;s up.</p></>}
      {canSuggest && <SuggestBox id="sug" label={pub.screen === "foolWrite" ? FOOL.suggest(cap?.name || "your captain") : `Suggest to ${cap?.name || "your captain"}`} value={text} set={setText} send={() => void suggest()}
        max={pub.screen === "foolWrite" ? FOOL_MAX : 80} number={pub.screen === "miniQ"} placeholder={pub.screen === "miniQ" ? "A number" : pub.screen === "foolWrite" ? FOOL.suggestHint : "Your answer"}
        np={np} limit={pub.screen === "foolWrite" ? FOOL.limit : undefined} sent={sent} />}
      {pub.screen === "auctionRun" && (
        <div className="card flex flex-col gap-2 items-center">
          <div className="eyebrow">Count along (just for you)</div>
          <div className="display text-52" style={{ color: "var(--color-gold)" }}>{tally}</div>
          <div className="grid grid-cols-2 gap-2 w-full">
            <button className="btn btn-gold btn-lg" onClick={() => setTally((t) => t + 1)}>+1</button>
            <button className="btn" disabled={!tally} onClick={() => setTally((t) => Math.max(0, t - 1))}>Undo</button>
          </div>
          <p className="text-12 text-[var(--color-ink-3)] text-center">{noTv ? "The game\u2019s" : "The TV\u2019s"} count is the one that counts: {pub.auction?.count ?? 0} so far.</p>
        </div>)}
      {/* (not while paused: just "Paused", 11 Nov, the owner) */}
      {pub.screen === "ask" && !pub.paused && <LifelineStrip pub={pub} t={(pub.turn ?? 0) as 0 | 1} size="phone" />}
      {pub.nextBy && <WaitingFor pub={pub} />}
    </div>
  );
}

/* A CAPTAIN's phone: only what you can do right now. Type and send; the
   lifelines; the number pad; the buzzer; your players' suggestions. */
/* the "next thing" button a captain gets when there's no host, and its countdown */
const NEXT_LABEL: Record<string, [string, string]> = {
  comebackIntro: ["Start", "comeback/start"], comebackReveal: ["Next", "ui/next"], comebackSummary: ["Next", "comeback/done"],
  roundIntro: ["Start the question", "round/begin"], miniIntro: ["Start", "closest/start"], flagIntro: ["Start", "flag/start"], dishIntro: ["Start", "dish/start"],
  mapIntro: ["Start", "map/start"], auctionIntro: ["Start", "auction/begin"], sayIntro: ["Start", "say/start"], battleIntro: ["Start", "battle/start"],
  battleHandoff: ["Start the second half", "battle/start"], sayReveal: ["Next", "ui/next"], mapReveal: ["Next", "ui/next"], saySummary: ["Next", "say/done"], battleSummary: ["Next", "battle/done"],
  pinIntro: ["Start", "pin/start"], airportIntro: ["Start", "airport/start"], pinReveal: ["Next", "ui/next"], airportReveal: ["Next", "ui/next"],
  pinSummary: ["Next", "pin/done"], airportSummary: ["Next", "airport/done"],
  rouletteIntro: ["Spin", "roulette/start"], rouletteReveal: ["Next", "ui/next"], rouletteSummary: ["Next", "roulette/done"],
  stakesIntro: ["Start", "stakes/start"], stakesReveal: ["Next", "ui/next"], stakesSummary: ["Next", "stakes/done"],
  majorityIntro: [MAJ.start, "majority/start"], majorityReveal: ["Next", "ui/next"], majoritySummary: ["Next", "majority/done"],
  answer: ["Next", "round/afterAnswer"], suddenMiss: ["Next", "sudden/next"], roundScore: ["Next", "round/next"], closestReveal: ["Next", "ui/next"], flagReveal: ["Next", "ui/next"], seeIntro: ["Start", "see/start"], seeReveal: ["Next", "ui/next"], seeSummary: ["Next", "see/done"], foolIntro: ["Start", "fool/start"], foolReveal: ["Next", "ui/next"], foolSummary: ["Next", "fool/done"],
  dishReveal: ["Next", "dish/next"], auctionLeg: ["Next", "auction/nextLeg"], auctionResult: ["Next", "auction/done"], battleReview: ["Settle the Battle", "battle/reviewDone"],
  miniSummary: ["Next", "closest/done"], flagSummary: ["Next", "flag/done"], dishSummary: ["Next", "dish/done"], mapSummary: ["Next", "map/done"],
};
/* no host: whose tap the room is waiting for */
function WaitingFor({ pub }: { pub: Pub }) {
  const label = pub.screen === "sudden" ? "Start" : NEXT_LABEL[pub.screen]?.[0] || "Next";
  const open = useAfter(pub.nextOpenAt), auto = useSecondsLeft(pub.autoAt);
  const tie = TIE_SCREENS.includes(pub.screen), decided = pub.screen === DECIDED;
  if (pub.autoAt && auto > 0) return <p className="text-center text-13 text-[var(--color-ink-3)]" role="status">{
    tie ? `${pub.screen === "battleLevel" ? "The points are shared" : "A point each"} in ${auto} s, unless a captain picks one more.`
    : decided ? `Playing on for fun in ${auto} s, unless a captain stops here.` : `Next in ${auto} s, or ${pub.nextBy} taps Next.`}</p>;
  const who = tie || decided ? "a captain" : open && pub.nextOther ? `${pub.nextBy} or ${pub.nextOther}` : pub.nextBy;
  return <p className="text-center text-13 text-[var(--color-ink-3)]" role="status">Waiting for {who} to {TIE_SCREENS.includes(pub.screen) ? "choose: one more, or a point each" : pub.screen === DECIDED ? "choose: keep playing for fun, or stop here" : `tap ${/^Start/.test(label) ? "Start" : label}`}.</p>;
}
/* (the other team's lifelines were a line of text here; they're now the TV's own tiles, read only, so the phone and
   the TV show them the same way: 11 Nov, the owner) */
/* with a host: the screens that wait for the host's tap say so on the other phones, as with no host (the 4 Nov audit, 3.9) */
function WaitingForHost({ pub, members }: { pub: Pub; members: Member[] }) {
  const h = members.find((m) => m.role === "host");
  if (pub.mode === "nohost" || !h || !WAITS_FOR_NEXT.has(pub.screen) || pub.screen === "final" || (pub.screen === "sudden" && pub.sudden?.ready)) return null;
  return <p className="text-center text-13 text-[var(--color-ink-3)]" role="status">Waiting for <bdi>{h.name}</bdi> to move the night on.</p>;
}
/* the screens a clock runs on, and so the ones a Pause makes sense on */
/* where the app's calls are listed, and can be contested */
const CALL_SCREENS = ["answer", "suddenMiss", "flagReveal", "seeReveal", "sayReveal", "mapReveal", "airportReveal", "rouletteReveal", "stakesReveal", "dishReveal", "battleReview", "comebackReveal"];
/* ...and sudden death / the tie-breaker: the question just decided, on the screen after it */
const SD_CALL_SCREENS = ["battleSummary", "sudden", "battleTie"];
/* the mini-game reveals with a results table: the captains see the table, and the 3-8 card to contest a call under it
   (23 Nov, the owner: one look in every setup) */
const CARD_SCREENS = ["flagReveal", "sayReveal", "airportReveal", "rouletteReveal", "seeReveal", "mapReveal", "dishReveal"];
/* no host: the screens where both captains can agree to a new one, and what it's called */
const SWAP_WORDS: Record<string, string> = { ask: "question", miniQ: "question", flagQ: "flag", seeQ: "picture", foolWrite: "fact", pinQ: "landmark", airportQ: "board", majorityQ: "question", dishQ: "dish", mapQ: "map", sayQ: "question", rouletteQ: "question", stakesPick: "themes", stakesQ: "themes", battleQ: "question", comebackQ: "question" };
const PAUSABLE = ["ask", "steal", "miniQ", "flagQ", "seeQ", "foolWrite", "foolPick", "dishQ", "mapQ", "auctionRun", "sayQ", "pinQ", "airportQ", "majorityQ", "rouletteQ", "stakesPick", "stakesQ", "battleQ", "comebackQ"];

/* A CAPTAIN's phone: only what you can do right now. Type and send; the
   lifelines; the number pad; the buzzer; the bidding; your players'
   suggestions. With no host, also the referee's buttons and Next. */
/* No host: a captain's request (new total scores, or a new question) that the other captain agrees to, or not.
   No answer in time: nothing changes. The asking captain sees it waiting. */
export function AgreeCard({ pub, mine, busy, act }: { pub: Pub; mine: 0 | 1; busy: boolean; act: (move: Record<string, unknown>) => void }) {
  const A = pub.agree, T = pub.teams, left = useSecondsLeft(A?.until);
  if (!A) return null;
  if (A.team === mine) return <p className="text-center text-14 text-[var(--color-ink-2)]" role="status">Asking {poss(T[mine === 0 ? 1 : 0].name)} captain to agree to {A.kind === "swap" ? `a new ${A.what}` : A.kind === "skip" ? `skip ${A.what}` : "the new scores"}… ({left} s)</p>;
  return (
    <div className="card flex flex-col gap-2 enter" style={{ borderColor: "var(--color-gold)" }} role="group" aria-label="Do you agree?">
      <div className="eyebrow" style={{ color: "var(--color-gold)" }}>Do you agree?</div>
      {A.kind === "skip"
        ? <p className="text-15"><b style={{ color: tc(A.team) }}>{T[A.team].name}</b>{possEnd(T[A.team].name)} captain wants to skip {A.what}.
          <span className="text-[var(--color-ink-2)]"> Its points are taken back, and the night goes straight to the next game.</span></p>
        : A.kind === "swap"
        ? <p className="text-15"><b style={{ color: tc(A.team) }}>{T[A.team].name}</b>{possEnd(T[A.team].name)} captain wants a new {A.what}, just as hard.
          <span className="text-[var(--color-ink-2)]"> The clock is stopped meanwhile; a new one gets a fresh clock.</span></p>
        : <p className="text-15"><b style={{ color: tc(A.team) }}>{T[A.team].name}</b>{possEnd(T[A.team].name)} captain wants to set the scores to <b style={{ color: tc(0) }}>{T[0].name}</b> {A.a}, <b style={{ color: tc(1) }}>{T[1].name}</b> {A.b}.
          <span className="text-[var(--color-ink-2)]"> Now: {T[0].score}–{T[1].score}.</span></p>}
      <div className="grid grid-cols-2 gap-2">
        <button className="btn btn-gold" disabled={busy} onClick={() => act({ type: "ui/agree", v: true, id: A.id })}>Agree</button>
        <button className="btn" disabled={busy} onClick={() => act({ type: "ui/agree", v: false, id: A.id })}>No</button>
      </div>
      <p className="text-12 text-[var(--color-ink-3)]">No answer in {left} s: nothing changes.</p>
    </div>);
}

export function CaptainGame(p: { pub: Pub; me: Member; members: Member[]; code: string; hold?: boolean }) {
  return <>{losersOn(p.pub) ? <Losers2 pub={p.pub} me={p.me} code={p.code} /> : <CaptainGameBody {...p} />}<GameEndReact on={reactScreen2(p.pub.screen)} k={rxKey2Pub(p.pub)} code={p.code} reacts={p.pub.reacts} name={p.me.name} /><Lb2 pub={p.pub} code={p.code}><Final2 pub={p.pub} code={p.code} /><Dish2 pub={p.pub} code={p.code} me={p.me.team as number | null} /><Stakes2 pub={p.pub} code={p.code} /><Flag2 pub={p.pub} code={p.code} /><Airport2 pub={p.pub} code={p.code} /><See2 pub={p.pub} code={p.code} /><Pin2 pub={p.pub} code={p.code} /><Map2 pub={p.pub} code={p.code} /><Say2 pub={p.pub} code={p.code} /><Closest2 pub={p.pub} code={p.code} /><Fool2 pub={p.pub} code={p.code} /><Auction2 pub={p.pub} code={p.code} /><Battle2 pub={p.pub} code={p.code} /><Roulette2 pub={p.pub} code={p.code} /><Quiz2 pub={p.pub} code={p.code} /><Election2 pub={p.pub} code={p.code} /><PhoneMoments2 pub={p.pub} /></Lb2></>;
}
function CaptainGameBody({ pub, me, members, code, hold = false }: { pub: Pub; me: Member; members: Member[]; code: string; hold?: boolean }) {
  const noTv = useNoTv();
  const mine = me.team as 0 | 1, T = pub.teams, sc = pub.screen, nohost = pub.mode === "nohost";
  const theirs = (mine === 0 ? 1 : 0) as 0 | 1;
  const [a, setA] = useState(""), [b, setB] = useState(""), [sending, setBusy] = useState(false), [sentTxt, setSentTxt] = useState<string | null>(null);
  const [bid, setBid] = useState("");
  const [pinAt, setPinAt] = useState<LatLon | null>(null);   // Drop the Pin: where this captain's pin is
  const rrSpun = useSpun(pub.roulette?.spinAt);              // Russian Roulette: the box opens once the barrel stops
  const spinTap = useSpinTap(`${pub.screen}|${pub.roulette?.spinAt ?? ""}|${pub.mini?.leg ?? ""}`);   // Spin, once tapped
  const [skTheme, setSkTheme] = useState<number | null>(null), [skLevel, setSkLevel] = useState<string | null>(null);   // Secret Stakes: the bet being made
  const skRound = `${pub.stakes?.round}|${pub.stakes?.themes?.join()}`;
  useEffect(() => { setSkTheme(null); setSkLevel(null); }, [skRound]);
  const busy = sending || hold;                     // sending, or waiting for the TV to reply
  useEffect(() => { setA(""); setB(""); setSentTxt(null); setPinAt(null); }, [pub.qid, sc]);
  /* a BUZZ shows at once on this phone (the TV confirms it a moment later, or says who was first) */
  const [buzzed, setBuzzed] = useState(false);
  const outKey = `${pub.out?.[0]}|${pub.out?.[1]}`;
  useEffect(() => { setBuzzed(false); }, [pub.qid, sc, pub.buzz, outKey]);
  useEffect(() => { setBid(""); }, [pub.auction?.bid, sc]);
  const np = useNoPaste(code, pub.qid);
  /* Every tap carries a tag; the TV hands it back once it has dealt with the tap (pub.ack). A tap
     it turned down says why here, and an answer or a buzz it didn't take is let go, to try again. */
  const lastTap = useRef<{ tap: string; kind: string; q: string } | null>(null);
  const [no, setNo] = useState<string | null>(null);
  const act = async (kind: string, payload: Record<string, unknown>) => {
    const tap = newTap(); lastTap.current = { tap, kind, q: `${pub.qid}|${sc}` };
    setBusy(true); try { await sendAction(code, kind, { ...payload, tap }); return true; } catch { lastTap.current = null; return false; /* the phone already says so */ } finally { setBusy(false); }
  };
  const acks = pub.ack?.[me.user_id];
  const got = lastTap.current && acks ? acks[lastTap.current.tap] : undefined;   // undefined: not dealt with yet
  useEffect(() => {
    const L = lastTap.current;
    if (!L || got === undefined) return;
    lastTap.current = null;                          // each receipt once
    if (got === "+") return;                         // taken: the TV's view shows what came of it
    const ack = { no: got === "-" ? undefined : got };
    /* (Fool Me Twice: a lie the TV turned down, "That's the truth, write a lie!", isn't this team's lie: it mustn't hide
       the truth from its picks, 25 Nov) */
    if (L.kind === "answer" && sc === "foolWrite" && !pub.sent?.[mine]) { try { localStorage.removeItem("qmb.fool.lie." + code + "." + pub.qid); } catch { /* none */ } foolLie.current = null; }
    /* taken: it shows as sent, it's waiting for its call, or the question has already moved on (a right answer) */
    const mineIn = !!pub.sent?.[mine] || pub.pending?.team === mine || `${pub.qid}|${sc}` !== L.q;
    if (L.kind === "answer" && !mineIn) { setSentTxt(null); setNo(ack.no || (noTv ? "That answer didn't go through. Send it again." : "The TV didn't take that answer. Send it again.")); }
    else if (L.kind === "buzz" && pub.buzz !== mine && `${pub.qid}|${sc}` === L.q) { setBuzzed(false); setNo(ack.no || (noTv ? "That buzz didn't go through. Tap again." : "The TV didn't take the buzz. Tap again.")); }
    else if (ack.no) setNo(ack.no);
  }, [got, acks]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!no) return; const t = setTimeout(() => setNo(null), 6000); return () => clearTimeout(t); }, [no]);
  const nxt = (move: Record<string, unknown>) => act("next", { move, step: pub.step, on: pub.screen });
  /* quick taps (+1, pausing a call): straight out, nothing waits for them */
  const fire = (move: Record<string, unknown>) => { void sendAction(code, "next", { move, step: pub.step, on: pub.screen }).catch(() => {}); };

  const myTurn = (sc === "ask" || sc === "steal") && pub.turn === mine && !pub.lifeline;
  const dip = sc === "ask" && (pub.llUsed?.[mine] || []).includes("dip");
  /* one answer per question: once it's sent it's locked (the app checks it, or the host decides) */
  /* sentTxt: what this phone has just sent, locked at once (before the TV's update comes back) */
  const sentHere = !!pub.sent?.[mine] || !!sentTxt;
  const locked = !!pub.pending || sentHere;
  /* (time's up with a host: nothing more to type or use, the host rules on what's in: the 4 Nov audit, 1.15) */
  const canType = !pub.paused && ((myTurn && !locked && !pub.timeUp) || (sc === "miniQ" && !sentHere) || ((sc === "flagQ" || sc === "mapQ" || sc === "sayQ" || sc === "stakesQ" || sc === "foolWrite" || (sc === "rouletteQ" && rrSpun)) && !sentHere)
    /* a buzz: one answer, and once it's sent the box closes (it stayed open, with its Send, and got sent twice: 20 Oct) */
    || (isBuzz(pub) && pub.buzz === mine && !pub.pending && !sentHere)
    /* ...and the moment this captain taps BUZZ, before the TV's word comes back: typing starts at once (the owner, 15 Nov:
       the buzzer felt slow, a second's wait for the box); Send waits for the TV to give the buzz (soon), and if another
       team was first, the box closes */
    || (isBuzz(pub) && buzzed && pub.buzz == null && !pub.out?.[mine] && !pub.pending && !sentHere && !pub.paused)
    /* The Comeback: the captain of the team playing for it, one answer */
    || (sc === "comebackQ" && !!pub.comeback?.teams.includes(mine) && !sentHere)
    /* sudden death and the tie-breaker: both captains type at once, one answer each */
    || (RACE(pub) && !pub.out?.[mine] && !sentHere && !pub.contest)
    /* the Battle: typed with no host; with a host it's said out loud */
    || (sc === "battleQ" && nohost && pub.battle?.cap === mine && !locked));
  const canBuzz = isBuzz(pub) && pub.buzz == null && !pub.out?.[mine];
  /* Drop the Pin: the map is the answer box */
  const canPin = !pub.paused && sc === "pinQ" && !sentHere;
  const sugs = useSuggestions(code, pub.qid, members, mine, ANSWERING.includes(sc));
  const A = pub.auction;
  /* a short buzz in the hand when it becomes your go (phones that can) */
  const yourGo = (myTurn && !locked) || (sc === "comebackQ" && !!pub.comeback?.teams.includes(mine)) || (sc === "auctionBid" && A?.turn === mine) || canBuzz;
  useEffect(() => { if (yourGo) buzzHand([60, 40, 60]); }, [yourGo, pub.qid, sc]);
  /* What Do You See?: a teammate buzzed: it's this phone that types the answer */
  const seeMine = sc === "seeQ" && pub.buzz === mine;
  useEffect(() => { if (seeMine) buzzHand([60, 40, 60]); }, [seeMine]);
  /* no host: Team A's captain (B's if A has none) starts and moves the night on */
  const lead = pub.lead === mine;
  /* ...and if they haven't after a while (phone in a pocket), the other captain can */
  const open = useAfter(pub.nextOpenAt);
  const mayNext = lead || open;
  /* (the Battle's review: either captain settles it, the owner's pick on the 4 Nov audit, decision 8) */
  /* (Russian Roulette: Next on a reveal spins the barrel again, so it says Spin) */
  const spinNext = sc === "rouletteReveal" && (pub.mini?.leg ?? 0) < (pub.mini?.of ?? 0);
  const next = nohost && (mayNext || sc === "battleReview") && pub.nextBy ? (spinNext ? ["Spin", "ui/next"] as [string, string] : NEXT_LABEL[sc]) : undefined;
  /* (the Cocktail or Dish's result: Next waits until the TV's cocktail bar has shown it, as the host's does) */
  const dishHeld = useDishNext2(pub);
  /* (and every moment of the night playing on the TV: lib/showHold.ts, 2 Dec) */
  const showNext = !!next && sc !== "sudden" && !dishHeld && !pub.showing;
  /* no host: a new question (flag, landmark…) if both captains agree, while nobody has answered this one */
  const swapWord = sc === "dishQ" ? (pub.dish?.kind || "dish").toLowerCase() : SWAP_WORDS[sc];
  /* (an answer already in no longer stops it, every game: 23 Nov, the owner; only while a team that buzzed is answering) */
  const canSwap = nohost && !!swapWord && pub.buzz == null;

  /* Closest To Wins: "1.5 million", "2k", "€25" all count; what the TV will read is shown back */
  const guess: number = sc === "miniQ" && a.trim() ? QMB.parseNumber(a, pub.question) : NaN;
  const per = /\bin (thousand|million|billion)s\b/i.exec(pub.question || "")?.[1].toLowerCase();
  /* what's in the box goes to the TV a moment after each pause in typing: if the clock runs out before
     Send, the TV takes it (typed "elephan", never sent: "elephan" is the answer) */
  const draftKey = `${pub.qid}|${sc}`, drafted = useRef("");
  useEffect(() => {
    if (!canPin || !pinAt) return;
    /* (the pin, where it is now: it counts if the clock runs out before Lock in) */
    const t = setTimeout(() => sendDraft(code, { k: draftKey, pin: pinAt }), 300);
    return () => clearTimeout(t);
  }, [pinAt, canPin, draftKey, code]);
  useEffect(() => {
    if (!canType) return;
    const body = sc === "miniQ" ? { n: a.trim() } : { texts: [a, b].map((x) => x.trim()).filter(Boolean) };
    const sig = draftKey + JSON.stringify(body);
    if (sig === drafted.current || (!a.trim() && !b.trim() && !drafted.current.startsWith(draftKey))) return;
    const t = setTimeout(() => { drafted.current = sig; sendDraft(code, { k: draftKey, ...body }); }, 300);
    return () => clearTimeout(t);
  }, [a, b, canType, draftKey, sc, code]);
  const sendPin = async () => { if (!pinAt) return; setSentTxt("your pin"); if (!(await act("answer", { pin: pinAt, k: draftKey }))) setSentTxt(null); };
  /* (Fool Me Twice: this team's lie, and its pick) */
  const foolLie = useRef<string | null>(null);
  const [foolPicked, setFoolPicked] = useState<number | null>(null);
  useEffect(() => { setFoolPicked(null); }, [pub.qid, sc]);
  useEffect(() => { foolLie.current = null; }, [pub.qid]);
  const storedLie = (() => { if (sc !== "foolPick") return null; if (foolLie.current) return foolLie.current; try { return localStorage.getItem("qmb.fool.lie." + code + "." + pub.qid); } catch { return null; } })();
  const foolOwn = ownIndex(pub.fool?.opts, storedLie);
  /* (typing after a BUZZ the TV hasn't given yet: Send waits for it) */
  const early = isBuzz(pub) && pub.buzz !== mine;
  const send = async () => {
    if (early) return;
    /* locked in on this phone straight away; put back if it couldn't go */
    if (sc === "miniQ") { if (!Number.isFinite(guess)) return; setSentTxt(a); if (!(await act("answer", { n: a, k: draftKey }))) setSentTxt(null); return; }
    const texts = [a, b].map((x) => x.trim()).filter(Boolean);
    if (!texts.length) return;
    /* (Fool Me Twice: this team's lie, kept, so its own isn't offered when it picks, even after a reload) */
    if (sc === "foolWrite") { try { localStorage.setItem("qmb.fool.lie." + code + "." + pub.qid, texts[0]); } catch { /* in memory only */ } foolLie.current = texts[0]; }
    setSentTxt(texts.join(" / "));
    if (!(await act("answer", { texts, k: draftKey }))) setSentTxt(null);
  };

  return (
    <div className="flex flex-col gap-3 flex-1">
      {no && <p className="text-center text-14 font-bold enter" role="alert" style={{ color: "var(--color-gold)" }}>{no}</p>}
      {nohost && <AgreeCard pub={pub} mine={mine} busy={busy} act={(m) => void nxt(m)} />}
      <ToSide order={2} when={SIDE_Q.includes(sc) && !pub.paused}><Head pub={pub} me={me} canArm={(t) => t === mine} onArm={() => void act("lifeline", { key: "dbl" })} busy={busy} /></ToSide>
      {sc === "majorityIntro" && <MajorityList pub={pub} me={me} act={nohost ? fire : undefined} />}
      <Result pub={pub} mine={mine} part="pill" />
      {sc === "majorityReveal" && <MajorityPad pub={pub} me={me} code={code} />}
      <OnScreen pub={pub} counting={nohost && sc === "auctionRun" && A?.by === theirs} small={sc === "pinQ"} side mine={mine} captain who={me.user_id} buzzed={buzzed} />
      {/* Secret Stakes: your bet, a theme and a level, then Lock in */}
      {sc === "stakesPick" && pub.stakes && !pub.stakes.locked[mine] && !pub.paused && <StakesBet sk={pub.stakes} theme={skTheme} level={skLevel} setTheme={setSkTheme} setLevel={setSkLevel} busy={busy} n={2}
        onLock={() => { if (skTheme != null && skLevel) void nxt({ type: "stakes/pick", k: skTheme, level: skLevel, theme: pub.stakes!.themes[skTheme] }); }} />}
      {sc === "stakesPick" && pub.stakes?.locked[mine] && pub.stakes.picks?.[mine] && <><p className="text-center font-bold text-16" role="status">Locked in: {skLevelWord(pub.stakes.picks[mine]!.level)} on {pub.stakes.themes[pub.stakes.picks[mine]!.k]}.</p>
        <p className="text-center text-13 text-[var(--color-ink-3)]" role="status">{skBetCount(pub.stakes, 2)}</p></>}
      {sc === "majorityQ" && <MajorityPad pub={pub} me={me} code={code} />}
      {nohost && (sc === "majorityQ" || sc === "majorityReveal") && <MajorityList pub={pub} me={me} act={fire} during />}
      {/* (with no host, both captains have who said what: 30 Nov, the owner) */}
      {nohost && (sc === "majorityReveal" || sc === "majoritySummary") && <WhoSaidWhat log={pub.mrLog} teams={[0, 1].map((t) => ({ name: pub.teams[t].name, color: tc(t as 0 | 1) }))} />}
      <Result pub={pub} mine={mine} headOnly={CALL_SCREENS.includes(sc)} part="rest" />
      {/* the app's calls, each with a small Contest (the other captain, or the host, decides) */}
      {(CALL_SCREENS.includes(sc) || SD_CALL_SCREENS.includes(sc) || (nohost && sc === "final")) && <Calls pub={pub} mine={mine} busy={busy} act={(m) => void nxt(m)} card={CARD_SCREENS.includes(sc)} />}


      {/* Call a Friend: the calling captain has the script and the call's clock; with no host they start it, with a host the
          host does (the owner's pick on the 4 Nov audit, 3.10) */}
      {pub.lifeline?.key === "friend" && pub.lifeline.team === mine && (
        <div className="card flex flex-col items-center gap-2 text-center">
          <div className="eyebrow" style={{ color: "var(--color-gold)" }}>Your lifeline · Call a Friend</div>
          <p className="text-14 text-[var(--color-ink-2)]">Read this to your friend first: &ldquo;Hi, quick quiz question. No ChatGPT, no Google, no asking anyone else. Straight off the top of your head. Ready?&rdquo;</p>
          <Clock deadline={pub.lifeline.deadline} left={pub.lifeline.left} size={72} timeUp={!pub.lifeline.deadline && !pub.lifeline.left} />
          {pub.lifeline.wait && !nohost && <p className="text-13 text-[var(--color-ink-3)]">The host starts the {pub.timers?.friend ?? 30} seconds when you&rsquo;re through.</p>}
        </div>)}
      {/* no host, Call a Friend: the calling captain starts the friend's clock once they're through, and closes the card */}
      {nohost && pub.lifeline?.key === "friend" && pub.lifeline.team === mine && pub.lifeline.wait && (
        <button className="btn btn-gold btn-lg btn-block" disabled={busy} onClick={() => void nxt({ type: "ui/startCall" })}>Start the call ({pub.timers?.friend ?? 30} s)</button>)}
      {nohost && pub.lifeline?.key === "friend" && pub.lifeline.team === mine && (
        <button className="btn btn-gold btn-lg btn-block" disabled={busy} onClick={() => void nxt({ type: "ui/closeLifeline" })}>Back to the question</button>)}
      {/* no host, Call a Friend: the lead captain can stop the call's clock */}
      {nohost && lead && pub.lifeline?.key === "friend" && !pub.lifeline.wait && (pub.lifeline.deadline || pub.lifeline.left) && (
        <button className="btn btn-sm self-center" onClick={() => fire({ type: "ui/pauseFriend" })}>{pub.lifeline.deadline ? "Pause the call" : "Resume the call"}</button>)}

      {/* (buzzed with the answer box up already: that says it) */}
      {canBuzz && !(buzzed && canType) && <BuzzPad color={tc(mine)} buzzed={buzzed} disabled={busy} buzz={() => { setBuzzed(true); void act("buzz", {}).then((ok) => { if (!ok) setBuzzed(false); }); }} />}

      {canType && (
        <div className="card flex flex-col gap-2">
          <div className="flex items-center justify-between gap-3">
            <label className="field-label !mb-0" htmlFor="ans">{sc === "miniQ" ? "Your number" : sc === "foolWrite" ? FOOL.lieLabel : dip ? "Your two answers" : "Your answer"}</label>
            {/* the cocktail or dish: you buzzed, now type it before your own clock runs out */}
            {sc === "dishQ" && pub.dish?.typeBy && <div className="flex items-center gap-2 text-13 font-bold" role="timer"><Clock deadline={pub.dish.typeBy} size={52} />to type it</div>}
            {/* What Do You See?: the same 10 seconds, to say it out loud and type it */}
            {sc === "seeQ" && pub.see?.typeBy && <div className="flex items-center gap-2 text-13 font-bold" role="timer"><Clock deadline={pub.see.typeBy} size={52} />to say it and type it</div>}
            {sc === "airportQ" && pub.airport?.typeBy && <div className="flex items-center gap-2 text-13 font-bold" role="timer"><Clock deadline={pub.airport.typeBy} size={52} />to say it and type it</div>}
            {sc === "sudden" && pub.sudden?.typeBy && <div className="flex items-center gap-2 text-13 font-bold" role="timer"><Clock deadline={pub.sudden.typeBy} size={52} />to say it and type it</div>}
          </div>
          <input id="ans" {...np.props} className="input" value={a} maxLength={sc === "foolWrite" ? FOOL_MAX : 80} autoComplete="off" autoCorrect="off" spellCheck={false}
            /* Closest: the number pad, fastest (the reader still takes "1.5 million" if a keyboard sends it) */
            inputMode={sc === "miniQ" ? "decimal" : "text"} enterKeyHint="send" placeholder={sc === "miniQ" ? "e.g. 236" : sc === "foolWrite" ? FOOL.suggestHint : "Type it"} onChange={(e) => setA(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !dip && !busy && !early && a.trim()) { e.preventDefault(); void send(); } }} />
          {sc === "miniQ" && a.trim() && (Number.isFinite(guess)
            ? ![String(guess), guess.toLocaleString("en-GB")].includes(a.trim()) && <div className="text-13 text-[var(--color-ink-2)]">Counts as <b>{guess.toLocaleString("en-GB")}{per ? ` ${per}` : ""}</b></div>
            : <p className="text-13 text-[var(--color-no)]" role="alert">That isn&rsquo;t a number.</p>)}
          {sc === "foolWrite" && a.length >= FOOL_MAX && <div className="text-13 font-bold" style={{ color: "var(--color-gold)" }} role="status">{FOOL.limit}</div>}
          {dip && <input {...np.props} className="input" aria-label="Your second answer" value={b} maxLength={80} placeholder="Second answer" onChange={(e) => setB(e.target.value)} />}
          {np.hint}
          <button className="btn btn-gold btn-lg" disabled={busy || early || !a.trim() || (sc === "miniQ" && !Number.isFinite(guess))} onPointerDown={(e) => e.preventDefault()} onClick={() => void send()}>{sc === "miniQ" ? "Lock in" : "Send"}</button>
          {sc === "foolWrite" ? <div className="text-13 text-[var(--color-ink-3)]">{FOOL.boxLine}</div>
            : ["ask", "steal", "flagQ", "mapQ", "comebackQ"].includes(sc) && <div className="text-13 text-[var(--color-ink-3)]">Once you send it, it&rsquo;s locked.</div>}
          {sc === "seeQ" && <div className="text-13 text-[var(--color-ink-3)]">Say it out loud too! Wrong, and you&rsquo;re out of this picture.</div>}
          {sc === "airportQ" && <div className="text-13 text-[var(--color-ink-3)]">Say it out loud too! Wrong, and you&rsquo;re out of this board.</div>}
          {sc === "sayQ" && <div className="text-13 text-[var(--color-ink-3)]">{SAY.boxLine(false)}</div>}
          {sc === "dishQ" && <div className="text-13 text-[var(--color-ink-3)]">{DISH.boxLine(false)}</div>}
        </div>)}
      {/* Fool Me Twice: the captain picks the truth (its own lie isn't there); one tap, locked */}
      {sc === "foolPick" && pub.fool?.opts && !pub.paused && (
        <div className="flex flex-col gap-2">
          {/* (beside each answer, the teammates who tapped it: 25 Nov, the owner) */}
          <FoolOptions opts={pub.fool.opts} hide={foolOwn >= 0 ? [foolOwn] : []} mine={foolPicked ?? (pub.sent?.[mine] ? -1 : null)} busy={busy} seed={me.user_id + "|" + pub.qid}
            who={foolVotes(sugs, (u) => members.find((m) => m.user_id === u)?.name)}
            onPick={(k) => { setFoolPicked(k); void act("answer", { pick: k, k: draftKey }).then((ok) => { if (!ok) setFoolPicked(null); }); }} />
          {/* (under the answers, as it was; the line at the top is gone instead: 21 Nov, the owner) */}
          <p className="text-13 text-center text-[var(--color-ink-3)]" role="status">{pub.sent?.[mine] ? "Picked. Wait for the reveal." : <>Which one is the truth? One tap and it&rsquo;s locked.</>}</p>
        </div>)}
      {canPin && (
        <div className="flex flex-col gap-2">
          <p className="text-center text-13 text-[var(--color-ink-3)]">{pinAt ? "Tap anywhere to move your pin, or drag it. Zoom in (pinch, or +) to place it exactly, then Lock in." : "Tap the map to drop your pin. You can move it until you lock in."}</p>
          <PinMap value={pinAt} onChange={setPinAt} color={TEAM_HEX[mine]} height="min(520px, max(300px, calc(100dvh - 460px)))" />
          <button className="btn btn-gold btn-lg btn-block dock" disabled={busy || !pinAt} onClick={() => void sendPin()}>Lock in</button>
        </div>)}
      {!canType && sentHere && !((sc === "seeQ" || sc === "airportQ") && pub.out?.[mine]) && (["miniQ", "flagQ", "seeQ", "mapQ", "sayQ", "pinQ", "airportQ", "rouletteQ", "stakesQ"].includes(sc) || (myTurn && !pub.pending) || (isBuzz(pub) && pub.buzz === mine && !pub.pending)) && (
        <><WaitMascot seed={pub.qid ?? ""} /><p className="text-center font-bold text-16" role="status">Locked in{sentTxt && sc !== "pinQ" ? `: ${sentTxt}` : ""}.</p></>)}
      {sc === "pinQ" && sentHere && pinAt && <PinMap value={pinAt} color={TEAM_HEX[mine]} height="min(40vh, 340px)" label="Your pin" />}

      {/* the lifelines: everyone sees them; the captain whose question it is taps */}
      {/* (the other team's: a line of text, not tiles that look tappable: 3.10) */}
      {sc === "ask" && !pub.paused && (pub.turn === mine ? <LifelineStrip pub={pub} t={(pub.turn ?? 0) as 0 | 1} size="phone" busy={busy}
        onUse={myTurn && !locked && !pub.timeUp ? (k) => void act("lifeline", { key: k }) : undefined} /> : <LifelineStrip pub={pub} t={(pub.turn ?? 0) as 0 | 1} size="phone" />)}

      {/* the Auction: bidding is always the captains' */}
      {sc === "auctionBid" && A && A.turn === mine && (
        <div className="card flex flex-col gap-2">
          <div className="eyebrow">{A.bid ? `Beat ${A.bid}, or pass` : "Open the bidding"}</div>
          <p className="text-13 text-[var(--color-ink-2)]">Whoever wins the bid has <b>{pub.timers?.auction ?? 30} seconds</b> to name them, out loud.</p>
          {/* a number typed in the box: its Bid is the big button, and +1 steps back (people typed 15, then tapped "Raise to 2") */}
          {A.bid < MAX_BID && <button className={"btn " + (bid ? "btn-sm self-start" : "btn-gold btn-lg")} disabled={busy} onClick={() => void nxt({ type: "auction/raise", n: A.bid + 1 })}>{A.bid ? `Raise to ${A.bid + 1}` : "Open at 1"}</button>}
          <div className="flex gap-2">
            <input {...np.props} className="input" aria-label="Custom bid" inputMode="numeric" value={bid} placeholder="Or type your bid" onChange={(e) => setBid(e.target.value.replace(/\D/g, "").slice(0, 3))} />
            <button className={"btn shrink-0 " + (bid ? "btn-gold btn-lg" : "")} disabled={busy || !(Number(bid) > A.bid) || Number(bid) > MAX_BID} onClick={() => void nxt({ type: "auction/raise", n: Number(bid) })}>{bid && Number(bid) > A.bid ? `Bid ${Number(bid)}` : "Bid"}</button>
          </div>
          {bid !== "" && !(Number(bid) > A.bid) && <p className="text-13 text-[var(--color-no)]" role="alert">A bid has to beat {A.bid}.</p>}
          {Number(bid) > MAX_BID && <p className="text-13 text-[var(--color-no)]" role="alert">Bids go up to {MAX_BID}.</p>}
          {A.bid > 0 && (
            <button className="btn btn-lg btn-block pass-btn" disabled={busy} onClick={() => void nxt({ type: "auction/pass" })}>
              <span className="text-18">Pass</span>
              <span className="text-13 font-semibold text-[var(--color-ink-2)]"><b style={{ color: tc(A.by ?? theirs) }}>{T[A.by ?? theirs].name}</b> must name {A.bid}</span>
            </button>)}
        </div>)}
      {/* no host: the other captain counts the names */}
      {nohost && sc === "auctionRun" && A && A.by === theirs && (
        <div className="card flex flex-col gap-2">
          <div className="eyebrow">You&rsquo;re counting. Only fair ones count.</div>
          <Counter A={A} fire={fire} h={92} fs={44} />
        </div>)}

      {/* a Know the Host answer, and the host gone 20 s: either captain can skip it (the owner's pick, 4 Nov audit, decision 7) */}
      {pub.skipHostQ && (sc === "ask" || sc === "steal") && (
        <div className="card flex flex-col gap-2 text-center">
          <p className="text-14">The host is away, and only they can rule on this one.</p>
          <button type="button" className="btn btn-lg" disabled={busy} onClick={() => void nxt({ type: "ui/skipHostQ" })}>Skip it: no points</button>
        </div>)}
      {/* the end of the night, no host: either captain sends everyone home */}
      {/* what happens now, said (the 4 Nov audit, 3.14) */}
      {!nohost && sc === "final" && <Line className="!text-13">The host chooses: play again with the same teams, or end the night.</Line>}
      <WaitingForHost pub={pub} members={members} />
      {nohost && sc === "final" && pub.showing && NEXT_WAITS}
      {nohost && sc === "final" && !pub.showing && (<>
        <div className="grid grid-cols-2 gap-2 mt-auto">
          <button className="btn btn-gold" disabled={busy} onClick={() => void nxt({ type: "ui/again" })}>Play again</button>
          <button className="btn btn-gold-line" disabled={busy} onClick={() => { void nxt({ type: "ui/exit" }); setTimeout(() => location.assign("/"), 2500); }}>Exit</button>
        </div>
        <p className="text-center text-13 text-[var(--color-ink-3)]">Play again: same teams. Exit takes every phone{noTv ? "" : " and the TV"} back to the home screen.</p>
      </>)}
      {/* no host, won with legs to spare, or tied at the end of a mini-game: either captain picks, and if neither
          does in 10 s the night carries on (keep playing; a point each). The owner's pick on the 4 Nov audit, decision 8:
          the lead captain alone used to decide, and the other could only wait */}
      {nohost && sc === DECIDED && (
        <div className="flex flex-col gap-3 mt-auto dock-group">
          <button className="btn btn-gold btn-lg" disabled={busy} onClick={() => void nxt({ type: "decided/stop" })}>Stop here</button>
          <button className="btn btn-lg" disabled={busy} onClick={() => void nxt({ type: "decided/more" })}>Keep playing for fun</button>
          <AutoPick at={pub.autoAt} what="Keep playing" />
        </div>)}
      {nohost && TIE_SCREENS.includes(sc) && (
        <div className="flex flex-col gap-3 mt-auto dock-group">
          <button className="btn btn-gold btn-lg" disabled={busy} onClick={() => void nxt({ type: "tie/more" })}>One more</button>
          <button className="btn btn-lg" disabled={busy} onClick={() => void nxt({ type: "tie/stop" })}>{sc === "battleLevel" ? "Share the points" : "A point each"}</button>
          <AutoPick at={pub.autoAt} what="A point each" />
        </div>)}

      {/* no host: start, go and next — the lead captain (Team A's) */}
      {/* (Majority Rules, no host: anyone not on the game screen is said first; Start anyway only, since a captain can't
         take the other team's players off alone: their own, with Not here and the other captain's yes: 25 Nov) */}
      {showNext && next && sc === "majorityIntro" && <MajorityStart list={pub.majority?.list || []} busy={busy} solo start={() => void nxt({ type: "majority/start" })} />}
      {showNext && next && sc !== "majorityIntro" && (
        <button className="btn btn-gold btn-lg btn-block mt-auto dock" disabled={busy || (next[0] === "Spin" && spinTap.pending)}
          onClick={() => { if (next[0] === "Spin") spinTap.press(); void nxt({ type: next[1] }); }}>{next[0] === "Spin" && spinTap.pending ? SPINNING : next[0]}</button>)}
      {next && (dishHeld || pub.showing) && NEXT_WAITS}
      {nohost && mayNext && pub.nextBy && sc === "sudden" && !pub.sudden?.ready && pub.showing && NEXT_WAITS}
      {nohost && mayNext && pub.nextBy && sc === "sudden" && !pub.sudden?.ready && !pub.showing && <button className="btn btn-gold btn-lg btn-block mt-auto dock" disabled={busy} onClick={() => void nxt({ type: "sudden/go" })}>Start</button>}
      {pub.nextBy && !lead && open && <p className="text-center text-13 text-[var(--color-ink-3)]">{pub.nextBy} hasn&rsquo;t tapped it, so you can.</p>}
      {pub.nextBy && !lead && !open && sc !== DECIDED && !TIE_SCREENS.includes(sc) && sc !== "battleReview" && <WaitingFor pub={pub} />}
      {/* no host: either captain can stop the clock (the question hides until it restarts), and, before anyone has
          answered, ask for a new question (the other captain agrees) */}
      {nohost && (PAUSABLE.includes(sc) || canSwap) && !pub.lifeline && !pub.pending && !pub.tvAway && (pub.deadline || pub.paused) && pub.agree?.kind !== "swap" && (
        <div className="flex justify-center gap-2">
          {PAUSABLE.includes(sc) && <button className="btn btn-sm" disabled={busy} onClick={() => void nxt({ type: "ui/pause", on: pub.paused ? "resume" : "pause" })}>{pub.paused ? "Resume" : "Pause"}</button>}
          {canSwap && <button className="btn btn-sm btn-ghost" disabled={busy || !!pub.agree} onClick={() => void nxt({ type: "ui/askSwap" })}>Change the {swapWord}</button>}
        </div>)}

      {sugs.length > 0 && sc !== "foolPick" && (canType || ANSWERING.includes(sc)) && (
        <div className="card">
          <div className="eyebrow mb-2">Your team suggests{canType ? ". Tap one to use it." : ""}</div>
          <div className="flex flex-col gap-1">
            {sugs.map((s) => (
              <button key={s.id} className="text-left text-15 min-h-[44px] px-2 -mx-2 rounded-[12px] active:bg-white/10" disabled={!canType} onClick={() => setA(sc === "foolWrite" ? s.text.slice(0, FOOL_MAX) : s.text)}>
                <b style={{ color: tc(mine) }}><bdi>{members.find((m) => m.user_id === s.user_id)?.name}</bdi>:</b> {s.text}</button>))}
          </div>
        </div>)}

    </div>
  );
}

/* the default that happens if neither captain picks (no host: a tie, or a game won early) */
function AutoPick({ at, what }: { at?: number | null; what: string }) {
  const left = useSecondsLeft(at ?? undefined);
  if (!at || left <= 0) return null;
  return <p className="text-center text-13 text-[var(--color-ink-3)]" role="status">{what} in {left} s if nobody picks.</p>;
}
