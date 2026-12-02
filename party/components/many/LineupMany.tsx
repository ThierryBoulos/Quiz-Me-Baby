"use client";
import { MascotLetter, mascotOf } from "../Mascot";
import { AdvancedCard, GameRow, GamesCard, ICONS, LosersCard, TriviaPanel, randomNight } from "../GamesCard";
import { PlayerChip } from "../Lineup";
import { LevelNote } from "../LevelNote";
import type { FreshLeft } from "@/lib/freshLeft";
/* MANY TEAMS: the lobby's line-up (components/Lineup.tsx, for N teams), the phone's team buttons when there
   are more than two, and the host's setup (components/Setup.tsx: the same card, switches and chips, with the
   four games that work for any number of teams). */
import { useEffect, useMemo, useState } from "react";
import { adoptDraft, useDraft, useDraftHost } from "@/lib/setupDraft";
import { sendQuiet } from "@/lib/supabase";
import type { TvShare } from "@/lib/game";
import { NO_PICKS, Picker, pickSummary, type Picks } from "../Picker";
import { TvSettings } from "../TvSettings";
import { useNoTv } from "../NoTv";
import type { Member, Room } from "@/lib/room";
import { HOST_ONLY_THEMES, loadBank, themeCounts, withCustom, type Bank } from "@/lib/engine";
import { cleanList, getCustom } from "@/lib/custom";
import { MANY_COLORS, MANY_LEGS, MANY_MINIS, MANY_ROUNDS, MANY_TITLES, nightOrder, quizGames, type ManyKey } from "@/lib/many/logic";
import { manyNames } from "@/lib/many/useTvMany";
import { colsFor } from "./PartsMany";
import { RR_SETUP } from "@/lib/roulette";
import { AIRPORT } from "@/lib/minis/airport";
import { MAP } from "@/lib/minis/map";
import { SAY } from "@/lib/minis/say";
import { DISH } from "@/lib/minis/dish";
import { MAJ } from "@/lib/minis/majority";
import { FOOL } from "@/lib/minis/fool";
import { SK_SETUP } from "@/lib/stakes";
import { CLOSEST } from "@/lib/minis/closest";
import { PIN } from "@/lib/minis/pin";
import { FLAG } from "@/lib/minis/flag";
import { BUZZ_UP_TO, SEE_SETUP, SEE_SETUP_TYPED } from "@/lib/see";
import { FlagExpertNote, LevelChips, SEE_KIND_OPTS } from "../LevelChips";
import { timeLine, estimateMany, estimateLosers } from "@/lib/estimate";
import { RepeatSheet } from "../RepeatSheet";
import { themeLabel, timesOf, topUpThemes, uniqueThemes } from "@/lib/repeat";

/* every team, every face, the captains marked. The TV (big) packs up to four in a row, then rows of three or four;
   the phones stack them. away: captains the TV hasn't heard from (the lobby). */
export function LineupMany({ room, members, k, big }: { room: Room; members: Member[]; k: number; big?: boolean }) {
  const names = manyNames(room, k), away = ((room.state?.away as string[] | undefined) || []);
  const cols = big ? colsFor(k) : 1, dense = big && k > 4, gap = dense ? 14 : 24;
  /* the name on a line of its own, the width of the card (the owner, 31 Oct: beside the count it shrank to "TE…") */
  const nameSize = !big ? 24 : k <= 3 ? 36 : k <= 4 ? 30 : k <= 6 ? 28 : 24;
  return (
    <div className={big ? "flex flex-wrap justify-center" : "grid grid-cols-1 gap-3"} style={big ? { gap } : undefined}>
      {names.map((name, t) => {
        const c = MANY_COLORS[t];
        const list = members.filter((m) => (m.team as number) === t).sort((x, y) => (x.role === "captain" ? -1 : 0) - (y.role === "captain" ? -1 : 0));
        return (
          <div key={t} className="card min-w-0" style={{ borderColor: `color-mix(in srgb, ${c} 45%, transparent)`, ...(big ? { flex: `0 0 calc((100% - ${(cols - 1) * gap}px) / ${cols})`, padding: dense ? "12px 14px" : undefined } : {}) }}>
            <div className={dense ? "mb-2" : "mb-3"}>
              <div className="flex items-center gap-2 min-w-0"><MascotLetter kind={mascotOf(room.state?.teamMascots, t)} color={c} letter={"ABCDEFGH"[t]} size={!big ? 30 : dense ? 34 : 40} delay={t * 0.37} />
                <div className="display truncate leading-tight" style={{ color: c, fontSize: name.length > 10 ? ({ 36: 30, 30: 26, 28: 24, 24: 20 } as Record<number, number>)[nameSize] : nameSize }}><bdi>{name}</bdi></div></div>
              <div className={"eyebrow mt-1 " + (dense ? "text-12" : "")}>{list.length} {list.length === 1 ? "player" : "players"}</div>
            </div>
            <div className="flex flex-wrap gap-2">
              {list.length === 0 && <span className="text-[var(--color-ink-3)]" style={{ fontSize: big ? (dense ? 16 : 22) : 14 }}>Nobody yet</span>}
              {list.map((m) => (
                <PlayerChip key={m.user_id} m={m} color={c} size={!big ? "phone" : dense ? "dense" : "big"} away={room.status === "lobby" && away.includes(m.user_id)} />))}
            </div>
          </div>);
      })}
    </div>);
}

/* the phone's team buttons when there are more than two: the two-team "Team A" / "Team B" pills, two to a row */
/* (the marquee's tickets, 2 Nov: the team's colour lit round it, its name big, how many are on it so far) */
export function PickMany({ room, k, busy, pick, current, members }: { room: Room; k: number; busy: boolean; pick: (t: number | null) => void; current?: number | null; members?: Member[] }) {
  const names = manyNames(room, k);
  return (
    <div className="grid grid-cols-2 gap-2" role="group" aria-label="Pick a team">
      {names.map((name, t) => { const c = MANY_COLORS[t], n = members?.filter((m) => (m.team as number) === t && m.role !== "host").length; return (
        <button key={t} className={"mq-pick sm min-w-0" + (current === t ? " on" : "")} disabled={busy || current === t} aria-pressed={current === t} aria-label={`${"ABCDEFGH"[t]} · ${name}`} onClick={() => pick(t)}
          style={{ ["--c" as string]: c }}>
          <span className="flex items-center gap-2 min-w-0 max-w-full"><MascotLetter kind={mascotOf(room.state?.teamMascots, t)} color={c} letter={"ABCDEFGH"[t]} size={34} delay={t * 0.37} /><span className={"tn truncate" + (name.length > 10 ? " long" : "")}><bdi>{name}</bdi></span></span>
          {n != null && <small>{current === t ? "You\u2019re here" : n === 0 ? "Nobody yet" : `${n} ${n === 1 ? "player" : "players"}`}</small>}</button>); })}
    </div>);
}

/* ---- the host's setup when there are more than two teams: Setup's mini-games card, with the games that work for
   any number of teams, each with its levels; the Start button docked under it ---- */
const GAMES: [ManyKey, string][] = [
  ["quiz", "Rounds of 2 questions on one theme. Captains type; the fastest right answer scores most."],
  ["majority", ""],   // (its line: MAJ.setupLine, with the seconds, as with 2 teams)
  ["flag", "Ten flags: whose is it?"],   // (drawn by FLAG.setupLine, with the timers' seconds, as with 2 teams)
  ["closest", "5 number questions. The closest guess scores most."],
  ["pin", "7 famous places. Captains drop a pin; the closest scores most."],
  ["airport", "6 departure boards. Captains type the airport; the fastest right answer scores most."],
  ["map", "Three maps: what does each show?"],   // (drawn by MAP.setupLine, as with 2 teams)
  ["say", "Six questions: a real answer, but not the game's secret one."],   // (drawn by SAY.setupLine, as with 2 teams)
  ["dish", "Five recipes: which cocktail or dish?"],   // (drawn by DISH.setupLine, as with 2 teams)
  ["see", SEE_SETUP],
  /* (16 Nov, the owner: off to start with) */
  ["fool", FOOL.setupLine],   // (one line, every setup: 25 Nov)
  ["roulette", RR_SETUP],
  /* (listed last, the night's last game: 11 Nov, the owner) */
  ["stakes", SK_SETUP]];
const LEVELS3 = [["easy", "Easy"], ["medium", "Medium"], ["hard", "Hard"]] as const;
const COCKTAILS = [["c-easy", "Easy"], ["c-medium", "Medium"], ["c-hard", "Hard"]] as const, DISHES = [["d-easy", "Easy"], ["d-medium", "Medium"], ["d-hard", "Hard"]] as const;
/* themes the 3-8 team night never offers: the host's own (a captain can't know their answers); and those off until the host
   picks them, as with two teams (11 Nov, the owner: the same game) */
const NO_THEMES = [...HOST_ONLY_THEMES];
const OFF_BY_DEFAULT = ["Sexy Time", "Lebanon"];
/* the 3-8 night's lengths, for the picker (each game's own) */
const CAPS = { closest: MANY_LEGS.closest, saysame: MANY_LEGS.say, map: MANY_LEGS.map, flag: MANY_LEGS.flag, dish: MANY_LEGS.dish, pin: MANY_LEGS.pin, airport: MANY_LEGS.airport, majority: MANY_LEGS.majority };
const FLAG_LEVELS = [["veasy", "Very easy"], ["easy", "Easy"], ["medium", "Medium"], ["hard", "Hard"], ["expert", "Expert"]] as const;
export type CfgMany = { minis: string[]; comeback?: boolean; flagLevels: string[]; pinLevels: string[]; majorityLevels: string[]; rounds: number; quizLevels: string[]; themes: string[];
  airportLevels: string[]; mapLevels: string[]; dishLevels: string[]; seeLevels?: string[]; seeKinds?: string[]; custom?: unknown[]; losers?: { games: number; rounds: number } } & Partial<Picks>;

export function SetupMany({ busy, why, k, onStart, code, tv, left, repeatOpen: openAtFirst = false }: { busy: boolean; why: string; k: number; onStart: (cfg: CfgMany) => void; code: string; tv?: TvShare; left?: FreshLeft; repeatOpen?: boolean }) {
  const noTv = useNoTv();
  /* every choice is kept (lib/setupDraft.ts), as with two teams: the team count changing, a reload, another phone
     taking over as host (11 Nov, the owner) */
  useDraftHost(code, true);
  useEffect(() => { if (tv?.draft) adoptDraft(code, tv.draft); }, [code, tv?.draft]);
  /* on to start with (the owner, 14 Nov): the standard rounds, Majority Rules, Flag, Closest, Drop the Pin, What Do You
     See? and Secret Stakes; the rest are a tap away */
  const [minis, setMinis] = useDraft<string[]>(code, "many.minis", ["quiz", "majority", "flag", "closest", "pin", "see", "stakes"]);
  /* standard rounds: one theme each, 1 to 14, played two at a time (the default night is the same as before: six) */
  const [rounds, setRounds] = useDraft(code, "many.rounds", 6);
  const [comeback, setComeback] = useDraft(code, "many.comeback", true);
  /* the switch goes to the TV, for How to Play on every phone in the lobby (2 Dec, as with two teams) */
  useEffect(() => { const t = setTimeout(() => { void sendQuiet(code, "setup", { comeback }).catch(() => {}); }, 600); return () => clearTimeout(t); }, [code, comeback]);
  /* the losers pick (30 Nov, the owner): on, only the counts; the losing team picks each game */
  const [losers, setLosers] = useDraft(code, "many.losers", false);
  const [lGames, setLGames] = useDraft(code, "many.lGames", 6), [lRounds, setLRounds] = useDraft(code, "many.lRounds", 4);
  const [quizLevels, setQuizLevels] = useDraft<string[]>(code, "many.quizLevels", ["easy", "medium", "hard"]);
  const [airportLevels, setAirportLevels] = useDraft<string[]>(code, "many.airportLevels", ["easy", "medium"]);   // (mini-games start at Easy and Medium: the owner, 16 Nov)
  const [mapLevels, setMapLevels] = useDraft<string[]>(code, "many.mapLevels", ["easy", "medium"]);
  const [dishLevels, setDishLevels] = useDraft<string[]>(code, "many.dishLevels", ["c-easy", "c-medium", "d-easy", "d-medium"]);
  /* the rounds' themes, one per round: the bank's themes with questions at tonight's levels (the host's own too), as
     many picked at random to start as there are rounds */
  const [mine, setBank] = useState<Bank | null>(null);
  useEffect(() => {
    const pull = () => void loadBank().then(setBank).catch(() => {});
    pull(); window.addEventListener("qmb:custom", pull);
    return () => window.removeEventListener("qmb:custom", pull);
  }, []);
  /* the TV's own questions, shared with the host, join the list as with two teams */
  const tvQs = useMemo(() => cleanList(tv?.custom).map((q) => ({ ...q, onTv: true })), [tv?.custom]);
  const bank = useMemo(() => (mine && tvQs.length ? withCustom(mine, tvQs) : mine), [mine, tvQs]);
  const counts = useMemo(() => (bank ? themeCounts(bank, quizLevels.join("+")) : {}) as Record<string, number>, [bank, quizLevels]);
  const avail = useMemo(() => Object.keys(counts).filter((t) => counts[t] >= 2 && !NO_THEMES.includes(t)).sort(), [counts]);
  const [themes, setThemes] = useDraft<string[] | null>(code, "many.themes", null);
  /* exactly one theme per round: trimmed when the rounds go down, topped up at random when they go up */
  useEffect(() => {
    if (!avail.length) return;
    setThemes((cur) => topUpThemes(cur, avail, rounds, OFF_BY_DEFAULT));   // (lib/repeat.ts, every setup)
  }, [avail, rounds, setThemes]);
  const [note, setNote] = useState<string | null>(null);
  const picked = themes ?? [];
  const [flagLevels, setFlagLevels] = useDraft<string[]>(code, "many.flagLevels", ["veasy", "easy", "medium", "hard"]);
  const [pinLevels, setPinLevels] = useDraft<string[]>(code, "many.pinLevels", ["easy", "medium"]);
  const [majorityLevels, setMajorityLevels] = useDraft<string[]>(code, "many.majorityLevels", ["easy", "medium"]);
  const [seeLevels, setSeeLevels] = useDraft<string[]>(code, "many.seeLevels", ["easy", "medium", "hard"]);
  const [seeKinds, setSeeKinds] = useDraft<string[]>(code, "many.seeKinds", ["face", "logo", "close"]);
  /* the host's Advanced, as with two teams: hand-picked questions, a difficulty per theme, the TV's settings */
  const [picks, setPicks] = useDraft<Picks>(code, "picks", NO_PICKS);
  const [full, setFull] = useState<Bank | null>(null);
  const [choosing, setChoosing] = useState(false);
  const [tvOpen, setTvOpen] = useState(false);
  const [repeatOpen, setRepeatOpen] = useState(openAtFirst);
  useEffect(() => { if (choosing && !full) void loadBank(code).then(setFull).catch(() => setNote("Couldn't load the questions. Try again.")); }, [choosing, full, code]);
  useEffect(() => {
    const pull = () => { if (full) void loadBank(code).then(setFull).catch(() => {}); };
    window.addEventListener("qmb:custom", pull);
    return () => window.removeEventListener("qmb:custom", pull);
  }, [full, code]);
  const fullAll = useMemo(() => (full && tvQs.length ? withCustom(full, tvQs) : full), [full, tvQs]);
  const pickMinis = minis.map((x) => (x === "say" ? "saysame" : x));
  const toggleTheme = (t: string) => {
    setNote(null);
    if (picked.includes(t)) { setThemes(picked.filter((x) => x !== t)); return; }
    if (picked.length >= rounds) { setNote(`That's ${rounds} themes already, one per round. Drop one first, or add a round.`); return; }
    setThemes([...picked, t]);
  };
  const on = MANY_MINIS.filter((x) => minis.includes(x));
  /* the order they'll play in: the standard rounds spread through the night, two at a time */
  const night = nightOrder(on.includes("quiz") ? quizGames(rounds) : 0, on);   // (as Start builds it: Secret Stakes last)
  /* (where each falls in the night isn't shown any more: 30 Nov, the owner) */
  const blocker = why || (losers ? (lGames + lRounds ? "" : "Pick at least one game or round.") : !on.length ? "Switch on at least one game." : on.includes("quiz") && bank && picked.length !== rounds ? `Pick ${rounds} themes, one per round (${picked.length} so far).` : "");
  /* a level row: the same piece as the 2-team Setup's (components/LevelChips.tsx), with its small heading when it has one */
  const LevelRow = ({ tag, ...p }: { label: string; opts: readonly (readonly [string, string])[]; value: string[]; set: (v: string[]) => void; tag?: string; big?: boolean }) => (
    <div className="flex flex-col gap-1.5 pl-1 pb-2">{tag && <span className="eyebrow !text-11">{tag}</span>}<LevelChips {...p} /></div>);
  return (
    <section className="flex flex-col gap-3" aria-label="Tonight's game">
      <div className="eyebrow px-1" style={{ color: "var(--color-gold)" }}>Tonight&rsquo;s game</div>
      {/* ---- TONIGHT'S GAMES: one list, Standard Trivia one of them, in the 2-team design (components/GamesCard.tsx, 30 Nov,
          the owner); no points said with 3 to 8 teams ---- */}
      {losers ? <LosersCard games={lGames} setGames={setLGames} maxGames={GAMES.length - 1} rounds={lRounds} setRounds={setLRounds} maxRounds={Math.min(MANY_ROUNDS, avail.length * 2 || MANY_ROUNDS)} step={2} />
      : <GamesCard badge={night.length ? `${night.length} game${night.length === 1 ? "" : "s"}` : "None"}>
        {GAMES.map(([key, blurb]) => { const lit = minis.includes(key); return (
          <GameRow key={key} id={key} name={key === "quiz" ? "Standard Trivia" : MANY_TITLES[key]} on={lit} toggle={() => { setMinis(lit ? minis.filter((x) => x !== key) : [...minis, key]); setNote(null); }}
            line={key === "see" && k > BUZZ_UP_TO ? SEE_SETUP_TYPED : key === "flag" ? FLAG.setupLine(tv?.settings?.tFlag) : key === "closest" ? CLOSEST.setupLine(tv?.settings?.tMini) : key === "pin" ? PIN.setupLine(tv?.settings?.tPin) : key === "airport" ? AIRPORT.setupLine(tv?.settings?.tAirport) : key === "map" ? MAP.setupLine(tv?.settings?.tMap) : key === "say" ? SAY.setupLine(tv?.settings?.tSay) : key === "dish" ? DISH.setupLine(tv?.settings?.tDishStep) : key === "majority" ? MAJ.setupLine(tv?.settings?.tMajority) : blurb}>
            {key === "quiz" && <TriviaPanel rounds={rounds} setRounds={(n) => { setRounds(n); setNote(null); }} maxRounds={MANY_ROUNDS} levels={quizLevels} setLevels={setQuizLevels} defaults={["easy", "medium", "hard"]}
              themes={bank ? `${picked.length} of ${rounds} picked` : "Loading…"}
              themesHint={`The rounds play two at a time${rounds > 2 && rounds % 2 ? ", the last three together" : ""}.`} note={note}
              extra={<LevelNote code={code} themes={picked} bank={bank} left={left} levels={() => quizLevels} onAdd={() => setChoosing(true)} />}
              chips={avail.map((t) => { const on = picked.includes(t); return (
                <button key={t} type="button" className={"chip " + (on ? "chip-on" : "")} aria-pressed={on} onClick={() => toggleTheme(t)}>{themeLabel(t, timesOf(picked, t))}</button>); })} />}
            {key === "flag" && <><LevelRow label="Guess the Flag level" opts={FLAG_LEVELS} value={flagLevels} set={setFlagLevels} big /><FlagExpertNote on={flagLevels.includes("expert")} /></>}
            {key === "pin" && <LevelRow label="Drop the Pin level" opts={LEVELS3} value={pinLevels} set={setPinLevels} />}
            {key === "majority" && <LevelRow label="Majority Rules level" opts={LEVELS3} value={majorityLevels} set={setMajorityLevels} />}
            {key === "airport" && <LevelRow label="Guess the Airport level" opts={LEVELS3} value={airportLevels} set={setAirportLevels} />}
            {key === "map" && <LevelRow label="Guess the Map level" opts={LEVELS3} value={mapLevels} set={setMapLevels} />}
            {key === "see" && <><LevelRow label="What Do You See? level" tag="Level" opts={LEVELS3} value={seeLevels} set={setSeeLevels} />
              <LevelRow label="What Do You See? pictures" tag="Pictures" opts={SEE_KIND_OPTS} value={seeKinds} set={setSeeKinds} /></>}
            {key === "dish" && (<>
              <LevelRow label="Cocktail levels" tag="Cocktails" opts={COCKTAILS} value={dishLevels.filter((l) => l[0] === "c")} set={(v) => setDishLevels([...v, ...dishLevels.filter((l) => l[0] === "d")])} />
              <LevelRow label="Dish levels" tag="Dishes" opts={DISHES} value={dishLevels.filter((l) => l[0] === "d")} set={(v) => setDishLevels([...dishLevels.filter((l) => l[0] === "c"), ...v])} />
            </>)}
          </GameRow>); })}
      </GamesCard>}
      {/* ---- the extras: the Comeback, a random night, the host's Advanced (it shows the answers), as with two teams ---- */}
      <AdvancedCard comeback={comeback} setComeback={setComeback} losers={{ on: losers, set: setLosers }} opts={[
        /* (a losers night has no plan: no random night, no hand-picked questions, no repeated theme) */
        ...(losers ? [] : [{ key: "random", label: "Random night", icon: ICONS.dice, onClick: () => {
          const r = randomNight({ games: GAMES.map(([g]) => g).filter((g) => g !== "quiz"), trivia: true, themes: avail });
          setMinis([...(r.trivia ? ["quiz"] : []), ...r.games]); if (r.trivia) { setRounds(r.rounds); setThemes(r.themes); } setNote(null); } },
        { key: "pick", label: "Choose questions", icon: ICONS.pick, onClick: () => setChoosing(true) }]),
        ...(on.includes("quiz") && !losers ? [{ key: "repeat", label: "Repeat a theme", icon: ICONS.repeat, onClick: () => setRepeatOpen(true) }] : []),
        { key: "settings", label: tv ? "Settings" : "Settings…", icon: ICONS.gear, onClick: () => setTvOpen(true), disabled: !tv },
        ...(Object.keys(picks.picks).length > 0 || Object.keys(picks.themeDiff).length > 0 ? [{ key: "clear", label: "Clear picks", icon: ICONS.clear, onClick: () => setPicks(NO_PICKS) }] : []),
      ]} note={losers ? undefined : <>{pickSummary(picks, on.includes("quiz") ? uniqueThemes(picked) : [], pickMinis)}{tvQs.length > 0 && ` ${noTv ? "The game phone's" : "The TV's"} own ${tvQs.length} question${tvQs.length === 1 ? " is" : "s are"} in the picker too.`}</>} />
      {repeatOpen && <RepeatSheet themes={avail} counts={counts} picked={picked} rounds={rounds} eyebrow="Advanced" onChange={(l) => { setThemes(l); setNote(null); }} onClose={() => setRepeatOpen(false)} />}
      {tvOpen && tv && <TvSettings code={code} tv={tv} onClose={() => setTvOpen(false)} />}
      {choosing && fullAll && <Picker bank={fullAll} many caps={CAPS} themes={on.includes("quiz") ? uniqueThemes(picked) : []} minis={pickMinis} difficulty={quizLevels.length === 4 ? "mixed" : quizLevels.join("+")}
        levels={{ map: mapLevels, flag: flagLevels, dish: dishLevels, pin: pinLevels, airport: airportLevels, majority: majorityLevels }} value={picks} onChange={setPicks} onClose={() => setChoosing(false)}
        onUseTheme={(t) => {
          if (!on.includes("quiz")) return "Switch on Standard Trivia first.";
          if (picked.includes(t)) return null;
          if ((counts[t] || 0) < 2) return `Add one more question to ${t}: a round needs two.`;
          if (picked.length < rounds) { setThemes([...picked, t]); return `${t} plays tonight.`; }
          const out = picked[picked.length - 1]; setThemes([...picked.slice(0, -1), t]);
          return `${t} plays tonight, instead of ${out}.`;
        }} />}
      <div className="start-bar">
        {blocker && <p className="text-center text-13 text-[var(--color-ink-2)]" role="status">{blocker}</p>}
        <button className="btn btn-gold btn-block" disabled={!!blocker || busy} onClick={() => losers ? onStart({ minis: [], comeback, flagLevels, pinLevels, majorityLevels, rounds: 0, quizLevels, themes: [], airportLevels, mapLevels, dishLevels, seeLevels, seeKinds,
          losers: { games: lGames, rounds: lRounds } }) : onStart({ minis: on, comeback, flagLevels, pinLevels, majorityLevels, rounds, quizLevels, themes: picked, airportLevels, mapLevels, dishLevels, seeLevels, seeKinds,
          custom: getCustom(), ...picks, picks: Object.fromEntries(Object.entries(picks.picks).filter(([t]) => picked.includes(t))) })}>Start the game</button>
        {/* how long it should take, from what's picked and the TV's timers (the owner, 14 Nov) */}
        {losers ? <p className="text-center text-12 text-[var(--color-ink-3)] -mt-1">{timeLine(estimateLosers({ teams: k, games: lGames, rounds: lRounds, host: true, timers: tv?.settings }))}</p>
          : on.length > 0 && <p className="text-center text-12 text-[var(--color-ink-3)] -mt-1">{timeLine(estimateMany({ minis: on, rounds, teams: k, timers: tv?.settings }))}</p>}
      </div>
    </section>);
}
