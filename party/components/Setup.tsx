"use client";
import { useEffect, useMemo, useState } from "react";
import { useNoTv } from "./NoTv";
import { QMB, forNoHost, loadBank, themeCounts, withCustom, type Bank, type Q } from "@/lib/engine";
import { NO_PICKS, Picker, inLevels, pickSummary, type Picks } from "./Picker";
import { cleanList, getCustom } from "@/lib/custom";
import { thinLine, type TvShare } from "@/lib/game";
import { LevelNote } from "./LevelNote";
import type { FreshLeft } from "@/lib/freshLeft";
import { sendQuiet } from "@/lib/supabase";
import { adoptDraft, useDraft, useDraftHost } from "@/lib/setupDraft";
import { TimersSheet } from "./TimersSheet";
import type { Settings } from "@/lib/settings";
import { TvSettings } from "./TvSettings";
import { timeLine, estimateTwo, estimateLosers } from "@/lib/estimate";
import { RepeatSheet } from "./RepeatSheet";
import { FlagExpertNote, LevelChips, SEE_KIND_OPTS } from "./LevelChips";
import { AdvancedCard, GameRow, GamesCard, ICONS, LosersCard, TriviaPanel, randomNight } from "./GamesCard";
import { themeLabel, timesOf, topUpThemes, uniqueThemes } from "@/lib/repeat";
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
import { SEE_SETUP } from "@/lib/see";

export type Cfg = { standard: boolean; rounds: number; themes: string[]; difficulty: string; minis: string[]; lifelines?: boolean; comeback?: boolean;
  mapLevels: string[]; flagLevels: string[]; dishLevels: string[]; pinLevels: string[]; airportLevels: string[]; majorityLevels: string[]; seeLevels?: string[]; seeKinds?: string[]; custom?: Q[]; losers?: { games: number; rounds: number } } & Partial<Picks>;
/* the mini-games, name and one line each (first written for the old one-screen app, retired 3 Nov) */
const MINIS = [
  ["closest", "Closest To Wins", "Five numbers. Closest guess wins the leg."],
  ["auction", "The Auction", "Bid how many you can name, then deliver it."],
  ["saysame", "Don't Say the Same as Me", "Six questions: a real answer, but not the game's secret one."],   // (drawn by SAY.setupLine)
  ["map", "Guess the Map", "Three maps: what does each show?"],   // (drawn by MAP.setupLine, with the timers' seconds)
  ["flag", "Guess the Flag", "Ten flags: whose is it?"],   // (drawn by FLAG.setupLine, with the timers' seconds)
  ["pin", "Drop the Pin", "A landmark's photo: drop a pin on the map where it is. Nearest pin wins."],
  ["airport", "Guess the Airport", "A departures board: where it flies, in its own language. Which airport?"],
  ["majority", "Majority Rules", ""],   // (its line: MAJ.setupLine, with the seconds)
  ["dish", "Guess the Cocktail or Dish", "Five recipes: which cocktail or dish?"],   // (drawn by DISH.setupLine)
  ["see", "What Do You See?", SEE_SETUP],
  ["fool", "Fool Me Twice", FOOL.setupLine],   // (one line, every setup: 25 Nov)
  ["roulette", "Russian Roulette", RR_SETUP],
  ["battle", "Battle of the Captains", "Ten each, captains only."],
  /* (listed last, the night's last game: 11 Nov, the owner) */
  ["stakes", "Secret Stakes", SK_SETUP]] as const;
/* each picture game has its own levels, as in Classic; more than one can be on */
/* the line under the difficulty: what the levels picked mean, Expert only when it's on (9 Nov, the owner's words) */
export function levelLine(on: readonly string[], all = false): string {
  if (all) return "All four levels, Expert included.";
  if (on.includes("expert")) return "Expert is on: only real buffs get those.";
  const e = on.includes("easy"), m = on.includes("medium"), h = on.includes("hard");
  if (e && m && h) return "A bit of everything, from very easy to tough.";
  if (e && m) return "From things everyone knows to a fair pub quiz.";
  if (m && h) return "A fair pub quiz, and some that need the whole team.";
  if (e && h) return "Things everyone knows, and some that need the whole team.";
  if (e) return "Easy: things everyone knows. Warm-up stuff.";
  if (m) return "Medium: a fair pub quiz.";
  if (h) return "Hard: you’ll need the whole team.";
  return "";
}
const MAP_LEVELS = [["easy", "Easy"], ["medium", "Medium"], ["hard", "Hard"]] as const;
const FLAG_LEVELS = [["veasy", "Very easy"], ["easy", "Easy"], ["medium", "Medium"], ["hard", "Hard"], ["expert", "Expert"]] as const;
const DISH_LEVELS = { c: [["c-easy", "Easy"], ["c-medium", "Medium"], ["c-hard", "Hard"]], d: [["d-easy", "Easy"], ["d-medium", "Medium"], ["d-hard", "Hard"]] } as const;
/* the four levels of a standard question: any mix of them, or Mixed (all four). The default is the
   first three: Expert comes in only when a theme runs out of those. */
/* (the level chips, the Expert mark, the pictures' kinds: components/LevelChips.tsx, shared with the 3-8 Setup) */
const ROUND_CHOICES = Array.from({ length: 14 }, (_, i) => i + 1);   // 1 to 14 (11 Nov, the owner)
const OFF_BY_DEFAULT = ["Know the Host", "Sexy Time", "Lebanon"];

/* The starter's phone, before kick-off — Classic's rules: standard trivia
   rounds can be switched off (a mini-games-only night); one theme per round,
   so the number of themes always matches the number of rounds; mini-games
   are their own section. Sensible defaults, so Start works straight away. */
export function Setup({ onStart, busy, ready, why, isHost = false, code, tv, timers, left, repeatOpen: openAtFirst = false }: { onStart: (c: Cfg) => void; busy: boolean; ready: boolean; why: string; isHost?: boolean; code: string; tv?: TvShare; timers?: Partial<Settings>; left?: FreshLeft; repeatOpen?: boolean }) {
  const noTv = useNoTv();
  const [mine, setBank] = useState<Bank | null>(null);
  /* the host's question picker shows the answers: the full bank, which only the host's phone gets */
  const [fullMine, setFull] = useState<Bank | null>(null);
  /* ...and the TV's own questions (written in its Settings), which it shares with the host in the lobby:
     their themes are on the list, and they can be picked, as if written on this phone */
  const tvQs = useMemo(() => (isHost ? cleanList(tv?.custom).map((q) => ({ ...q, onTv: true })) : []), [isHost, tv?.custom]);
  const bank = useMemo(() => (mine && tvQs.length ? withCustom(mine, tvQs) : mine), [mine, tvQs]);
  const full = useMemo(() => (fullMine && tvQs.length ? withCustom(fullMine, tvQs) : fullMine), [fullMine, tvQs]);
  const [tvOpen, setTvOpen] = useState(false);
  /* every choice is kept (lib/setupDraft.ts): the screen rebuilt (teams 2 → 3 → 2, a reload) finds them as they were,
     and the host's go to the TV, for the next host's phone (11 Nov, the owner) */
  useDraftHost(code, isHost);
  useEffect(() => { if (isHost && tv?.draft) adoptDraft(code, tv.draft); }, [code, isHost, tv?.draft]);
  const [standard, setStandard] = useDraft(code, "two.standard", true);
  const [rounds, setRounds] = useDraft(code, "two.rounds", 6);
  const [difficulty, setDiff] = useDraft<string>(code, "two.difficulty", QMB.DEFAULT_DIFF);
  const [themes, setThemes] = useDraft<string[] | null>(code, "two.themes", null);
  const [minis, setMinis] = useDraft<string[]>(code, "two.minis", ["flag", "closest", "auction", "pin", "see", "battle"]);   // (Russian Roulette off to start with, Drop the Pin on, as with 3 to 8 teams: 22 and 23 Nov, the owner)
  const [comeback, setComeback] = useDraft(code, "two.comeback", true);
  /* the losers pick (30 Nov, the owner): on, only the counts; the losing team picks each game */
  const [losers, setLosers] = useDraft(code, "two.losers", false);
  const [lGames, setLGames] = useDraft(code, "two.lGames", 6), [lRounds, setLRounds] = useDraft(code, "two.lRounds", 4);
  const [mapLevels, setMapLevels] = useDraft<string[]>(code, "two.mapLevels", ["easy", "medium"]);   // (mini-games start at Easy and Medium: the owner, 16 Nov)
  const [flagLevels, setFlagLevels] = useDraft<string[]>(code, "two.flagLevels", ["veasy", "easy", "medium", "hard"]);   // a mix, Very easy to Hard
  const [dishLevels, setDishLevels] = useDraft<string[]>(code, "two.dishLevels", ["c-easy", "c-medium", "d-easy", "d-medium"]);
  const [pinLevels, setPinLevels] = useDraft<string[]>(code, "two.pinLevels", ["easy", "medium"]);
  const [airportLevels, setAirportLevels] = useDraft<string[]>(code, "two.airportLevels", ["easy", "medium"]);
  const [majorityLevels, setMajorityLevels] = useDraft<string[]>(code, "two.majorityLevels", ["easy", "medium"]);
  const [seeLevels, setSeeLevels] = useDraft<string[]>(code, "two.seeLevels", ["easy", "medium", "hard"]);
  const [seeKinds, setSeeKinds] = useDraft<string[]>(code, "two.seeKinds", ["face", "logo", "close"]);
  /* lifelines on or off for the night (the owner, 15 Nov: useless on a mini-game night) */
  const [lifelines, setLifelines] = useDraft<boolean>(code, "two.lifelines", false);   // (off to start with: the owner, 16 Nov)
  /* the switch goes to the TV (or the phone running the game), for How to Play on every phone in the lobby (30 Nov) */
  useEffect(() => { const t = setTimeout(() => { void sendQuiet(code, "setup", { lifelines, comeback }).catch(() => {}); }, 600); return () => clearTimeout(t); }, [code, lifelines, comeback]);
  const [note, setNote] = useState<string | null>(null);
  /* the host's advanced options: hand-picked questions, a difficulty per theme */
  const [picks, setPicks] = useDraft<Picks>(code, "picks", NO_PICKS);
  const [picking, setPicking] = useState(false);
  useEffect(() => { if (isHost && picking && !fullMine) void loadBank(code).then(setFull).catch(() => setNote("Couldn't load the questions. Try again.")); }, [isHost, picking, fullMine, code]);
  useEffect(() => { void loadBank().then(setBank); }, []);
  /* a question added right there in the picker (or in Settings) joins at once */
  useEffect(() => {
    const pull = () => { void loadBank().then(setBank); if (isHost) void loadBank(code).then(setFull).catch(() => {}); };
    window.addEventListener("qmb:custom", pull);
    return () => window.removeEventListener("qmb:custom", pull);
  }, [code, isHost]);
  const [timersOpen, setTimersOpen] = useState(false);
  const [repeatOpen, setRepeatOpen] = useState(openAtFirst);
  /* a level switched off in Setup takes its hand-picked flags, maps, dishes, landmarks and boards with it */
  useEffect(() => {
    if (!bank) return;
    const lv = { map: mapLevels, flag: flagLevels, dish: dishLevels, pin: pinLevels, airport: airportLevels, majority: majorityLevels }, byId = new Map(bank.bank.map((q) => [q.id, q]));
    const keep = (ids: string[]) => ids.filter((id) => { const q = byId.get(id); return !q || inLevels(q, lv); });
    const keys = ["pickMap", "pickFlag", "pickDish", "pickPin", "pickAirport", "pickMajority"] as const;
    setPicks((p) => {
      const n = { ...p }; for (const k of keys) n[k] = keep(p[k]);
      return keys.every((k) => n[k].length === p[k].length) ? p : n;
    });
  }, [bank, mapLevels, flagLevels, dishLevels, pinLevels, airportLevels, majorityLevels, setPicks]);

  /* themes that can field a question for each team at this difficulty */
  /* with no host, the questions only a person can judge, "Know the Host" and made-up themes are left out */
  const counts = useMemo(() => (bank ? themeCounts(isHost ? bank : forNoHost(bank), difficulty) : {}), [bank, difficulty, isHost]);
  const avail = useMemo(() => Object.keys(counts).filter((t) => counts[t] >= 2).sort(), [counts]);
  /* keep exactly one theme per round: trim when rounds go down, add random ones when they go up */
  useEffect(() => {
    if (!avail.length) return;
    setThemes((cur) => topUpThemes(cur, avail, rounds, OFF_BY_DEFAULT));   // (lib/repeat.ts, every setup)
  }, [avail, rounds, setThemes]);
  const picked = themes ?? [];
  const toggleTheme = (t: string) => {
    setNote(null);
    if (picked.includes(t)) { setThemes(picked.filter((x) => x !== t)); return; }
    if (picked.length >= rounds) { setNote(`That's ${rounds} themes already, one per round. Drop one first, or add a round.`); return; }
    setThemes([...picked, t]);
  };
  /* what each mini-game is worth, and where it falls in the night (Classic's setup) */
  const miniKeys = MINIS.map(([k]) => k as string).filter((k) => minis.includes(k));
  const battle = miniKeys.includes("battle");
  const each = QMB.miniPointValue(standard ? rounds : 0, miniKeys.length, battle) || 2;
  /* (9 Nov: every game 2 points, the Battle too; Secret Stakes none: it's won or lost by the bets, 19 Nov review) */
  const worth = (k: string) => (k === "stakes" ? 0 : each);
  /* (where each falls in the night isn't shown any more: 30 Nov, the owner, "don't say which ones will be first, second") */
  /* a level row (components/LevelChips.tsx, the same piece as the 3-8 Setup's), with its small heading when it has one */
  const LevelRow = ({ tag, ...p }: { label: string; opts: readonly (readonly [string, string])[]; value: string[]; set: (v: string[]) => void; tag?: string; big?: boolean }) => (
    <div className="flex flex-col gap-1.5 pl-1 pb-2">
      {tag && <span className="eyebrow !text-11">{tag}</span>}
      <LevelChips {...p} />
    </div>);
  const half = picked.filter((t) => (picks.picks[t] || []).length === 1);

  /* what stops the start, in plain words */
  const blocker = !ready ? why
    : losers ? (lGames + lRounds ? "" : "Pick at least one game or round.")
    : standard && picked.length !== rounds ? `Pick ${rounds} themes, one per round (${picked.length} so far).`
    : !standard && !minis.length ? "Switch on at least one game."
    : "";

  return (
    <section className="flex flex-col gap-3" aria-label="Tonight's game">
      <div className="eyebrow px-1" style={{ color: "var(--color-gold)" }}>Tonight&rsquo;s game</div>

      {/* the TV's bank is nearly played out in places (the TV shows the same, as a pop-up) */}
      {isHost && !!tv?.thin?.length && <ThinNote code={code} lines={tv.thin.map(thinLine)} />}
      {/* a picked theme that can't fill its round at the level picked (11 Nov, the owner) */}
      {standard && !losers && <LevelNote code={code} themes={picked} bank={bank} left={left} levels={(t) => QMB.diffsOf(picks.themeDiff[t] || difficulty)} onAdd={isHost ? () => setPicking(true) : undefined} />}

      {/* ---- TONIGHT'S GAMES (30 Nov, the owner: one list, Standard Trivia one of them: components/GamesCard.tsx) ---- */}
      {losers ? <LosersCard games={lGames} setGames={setLGames} maxGames={MINIS.length - 1} rounds={lRounds} setRounds={setLRounds} maxRounds={Math.min(ROUND_CHOICES.length, avail.length || ROUND_CHOICES.length)} />
      : <GamesCard badge={standard || miniKeys.length ? `${(standard ? rounds * 2 : 0) + miniKeys.reduce((n, k) => n + worth(k), 0)} pts on the table` : "None"}>
        <GameRow id="quiz" name="Standard Trivia" line="Trivia by theme. No multiple choice: the captain types the answer." worth="2 pts a round"
          on={standard} toggle={() => { setStandard(!standard); setNote(null); }}>
          <TriviaPanel rounds={rounds} setRounds={(n) => { setRounds(n); setNote(null); }} maxRounds={ROUND_CHOICES.length}
            levels={QMB.diffsOf(difficulty)} setLevels={(v) => setDiff(v.length === 4 ? "mixed" : v.join("+"))} defaults={QMB.diffsOf(QMB.DEFAULT_DIFF)}
            themes={!bank ? "Loading the questions…" : `${picked.length} of ${rounds} picked`} note={note} lifelines={{ on: lifelines, set: setLifelines }}
            chips={avail.map((t) => (
              <button key={t} type="button" className={"chip " + (picked.includes(t) ? "chip-on" : "")} aria-pressed={picked.includes(t)} onClick={() => toggleTheme(t)}>{themeLabel(t, timesOf(picked, t))}</button>))} />
        </GameRow>
        {MINIS.map(([k, name, blurb]) => { const on = minis.includes(k); return (
          <GameRow key={k} id={k} name={name} on={on} toggle={() => setMinis(on ? minis.filter((x) => x !== k) : [...minis, k])} worth={worth(k) ? `${worth(k)} pts` : undefined}
            line={k === "flag" ? FLAG.setupLine(timers?.tFlag) : k === "closest" ? CLOSEST.setupLine(timers?.tMini) : k === "pin" ? PIN.setupLine(timers?.tPin) : k === "airport" ? AIRPORT.setupLine(timers?.tAirport) : k === "map" ? MAP.setupLine(timers?.tMap) : k === "saysame" ? SAY.setupLine(timers?.tSay) : k === "dish" ? DISH.setupLine(timers?.tDishStep) : k === "majority" ? MAJ.setupLine(timers?.tMajority) : blurb}>
            {k === "map" && <LevelRow label="Guess the Map level" opts={MAP_LEVELS} value={mapLevels} set={setMapLevels} />}
            {k === "flag" && <><LevelRow label="Guess the Flag level" opts={FLAG_LEVELS} value={flagLevels} set={setFlagLevels} big /><FlagExpertNote on={flagLevels.includes("expert")} /></>}
            {k === "pin" && <LevelRow label="Drop the Pin level" opts={MAP_LEVELS} value={pinLevels} set={setPinLevels} />}
            {k === "airport" && <LevelRow label="Guess the Airport level" opts={MAP_LEVELS} value={airportLevels} set={setAirportLevels} />}
            {k === "majority" && <LevelRow label="Majority Rules level" opts={MAP_LEVELS} value={majorityLevels} set={setMajorityLevels} />}
            {k === "see" && <><LevelRow label="What Do You See? level" tag="Level" opts={MAP_LEVELS} value={seeLevels} set={setSeeLevels} />
              <LevelRow label="What Do You See? pictures" tag="Pictures" opts={SEE_KIND_OPTS} value={seeKinds} set={setSeeKinds} /></>}
            {k === "dish" && (<>
              <LevelRow label="Cocktail levels" tag="Cocktails" opts={DISH_LEVELS.c} value={dishLevels.filter((l) => l[0] === "c")}
                set={(v) => setDishLevels([...v, ...dishLevels.filter((l) => l[0] === "d")])} />
              <LevelRow label="Dish levels" tag="Dishes" opts={DISH_LEVELS.d} value={dishLevels.filter((l) => l[0] === "d")}
                set={(v) => setDishLevels([...dishLevels.filter((l) => l[0] === "c"), ...v])} />
            </>)}
          </GameRow>); })}
      </GamesCard>}

      {/* ---- the extras: the Comeback, a random night; the host's Advanced (it shows the answers), or with no host the
          starting captain's timers (11 Nov, the owner) ---- */}
      <AdvancedCard comeback={comeback} setComeback={setComeback} losers={{ on: losers, set: setLosers }} opts={[
        /* (a losers night has no plan: no random night, no hand-picked questions, no repeated theme) */
        ...(losers ? [] : [{ key: "random", label: "Random night", icon: ICONS.dice, onClick: () => {
          const r = randomNight({ games: MINIS.map(([k]) => k as string), trivia: true, themes: avail });
          setMinis(r.games); setStandard(r.trivia); if (r.trivia) { setRounds(r.rounds); setThemes(r.themes); } setNote(null); } }]),
        ...(isHost ? [
          ...(losers ? [] : [{ key: "pick", label: "Choose questions", icon: ICONS.pick, onClick: () => setPicking(true), disabled: !bank }]),
          ...(standard && !losers ? [{ key: "repeat", label: "Repeat a theme", icon: ICONS.repeat, onClick: () => setRepeatOpen(true) }] : []),
          { key: "settings", label: tv ? "Settings" : "Settings…", icon: ICONS.gear, onClick: () => setTvOpen(true), disabled: !tv },
          ...(Object.keys(picks.picks).length > 0 || Object.keys(picks.themeDiff).length > 0 ? [{ key: "clear", label: "Clear picks", icon: ICONS.clear, onClick: () => setPicks(NO_PICKS) }] : []),
        ] : [
          { key: "timers", label: "Timers", icon: ICONS.clock, onClick: () => setTimersOpen(true) },
          ...(standard && !losers ? [{ key: "repeat", label: "Repeat a theme", icon: ICONS.repeat, onClick: () => setRepeatOpen(true) }] : []),
        ])]}
        note={isHost && bank && !losers ? <>{pickSummary(picks, standard ? uniqueThemes(picked) : [], minis)}{tvQs.length > 0 && ` ${noTv ? "The game phone's" : "The TV's"} own ${tvQs.length} question${tvQs.length === 1 ? " is" : "s are"} in the picker too.`}</> : undefined} />
      {repeatOpen && <RepeatSheet themes={avail} counts={counts} picked={picked} rounds={rounds} eyebrow={isHost ? "Advanced" : "No host"} onChange={(l) => { setThemes(l); setNote(null); }} onClose={() => setRepeatOpen(false)} />}
      {timersOpen && <TimersSheet code={code} timers={timers} onClose={() => setTimersOpen(false)} />}
      {tvOpen && tv && <TvSettings code={code} tv={tv} onClose={() => setTvOpen(false)} />}
      {picking && full && <Picker bank={full} themes={standard ? uniqueThemes(picked) : []} minis={minis} difficulty={difficulty} levels={{ map: mapLevels, flag: flagLevels, dish: dishLevels, pin: pinLevels, airport: airportLevels, majority: majorityLevels }} value={picks} onChange={setPicks} onClose={() => setPicking(false)}
        onUseTheme={(t) => {
          if (!standard) return "Switch on Standard Trivia first.";
          if (picked.includes(t)) return null;
          if ((counts[t] || 0) < 2) return `Add one more question to ${t}: a round needs two.`;
          if (picked.length < rounds) { setThemes([...picked, t]); return `${t} plays tonight.`; }
          const out = picked[picked.length - 1]; setThemes([...picked.slice(0, -1), t]);
          return `${t} plays tonight, instead of ${out}.`;
        }} />}

      <div className="start-bar">
        {blocker && <p className="text-center text-13 text-[var(--color-ink-2)]" role="status">{blocker}</p>}
        {isHost && half.length > 0 && <p className="text-center text-13 text-[var(--color-no)]" role="status">{half.join(", ")} {half.length > 1 ? "have" : "has"} only one question ticked; {half.length > 1 ? "they fall" : "it falls"} back to a random pair.</p>}
        <button className="btn btn-gold btn-block" disabled={!!blocker || busy}
          onClick={() => losers ? onStart({ standard: false, rounds: 1, difficulty, themes: [], lifelines, comeback, minis: [], mapLevels, flagLevels, dishLevels, pinLevels, airportLevels, majorityLevels, seeLevels, seeKinds,
            losers: { games: lGames, rounds: lRounds } }) : onStart({ standard, rounds, difficulty, themes: picked, lifelines, comeback, minis, mapLevels, flagLevels, dishLevels, pinLevels, airportLevels, majorityLevels, seeLevels, seeKinds, custom: getCustom(),
            ...(isHost ? { ...picks, picks: Object.fromEntries(Object.entries(picks.picks).filter(([t]) => picked.includes(t))) } : {}) })}>Start the game</button>
        {/* how long it should take, from what's picked and the TV's timers (the owner, 14 Nov) */}
        {losers ? <p className="text-center text-12 text-[var(--color-ink-3)] -mt-1">{timeLine(estimateLosers({ teams: 2, games: lGames, rounds: lRounds, host: isHost, timers }))}</p>
          : (standard || miniKeys.length > 0) && <p className="text-center text-12 text-[var(--color-ink-3)] -mt-1">{timeLine(estimateTwo({ standard, rounds, minis: miniKeys, host: isHost, lifelines, timers }))}</p>}
      </div>
    </section>
  );
}

/* "The bank is getting thin", on the host's Setup: Reset forgets what the TV has played (the note goes once the TV says so) */
function ThinNote({ code, lines }: { code: string; lines: string[] }) {
  const [state, setState] = useState<"idle" | "sent" | "failed">("idle");
  return (
    <div className="card flex flex-col gap-2" role="status" style={{ borderColor: "color-mix(in srgb, var(--color-gold) 55%, transparent)" }}>
      <div className="display text-20" style={{ color: "var(--color-gold)" }}>The bank is getting thin</div>
      <div className="text-13 text-[var(--color-ink-2)]">{useNoTv() ? "The game phone has" : "The TV has"} played most of these, so their games will bring back questions you&rsquo;ve already played:</div>
      <ul className="text-13 flex flex-col gap-0.5" style={{ listStyle: "disc", paddingLeft: 18 }}>{lines.map((l) => <li key={l}>{l}</li>)}</ul>
      <div className="flex items-center gap-3 flex-wrap">
        <button type="button" className="btn btn-sm btn-gold" disabled={state === "sent"}
          onClick={() => { setState("sent"); sendQuiet(code, "setup", { forgetPlayed: true }).catch(() => setState("failed")); }}>
          {state === "sent" ? "Resetting…" : "Reset played questions"}</button>
        {state === "failed" && <span className="text-13 text-[var(--color-no)]">That didn&rsquo;t go through. Try again.</span>}
      </div>
    </div>);
}
