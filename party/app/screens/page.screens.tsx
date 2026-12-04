"use client";
/* The screen check's page (npm run screens, sim/screens/run.mjs): one screen from a simulated night, drawn as the
   game draws it, so a browser can measure it. Only there: the ".screens.tsx" ending makes it a page only when
   QMB_SCREENS=1 (next.config.mjs), so `npm run dev` and every deploy have no /screens.
     #tv:<key>              the TV (the 1280x720 stage)
     #ph:<role>:<key>       a phone with a TV in the room (role: host, cap, player)
     #pn:<role>:<key>       a phone with no TV
     #lobby:<teams>         the TV's lobby with 2 to 8 teams
     #setup:<teams>:<role>  the phone's Setup before the start (2 teams: host, or cap with no host; 3-8: host), with
                            its game time under Start (14 Nov)
   <key> is a screen kept by sim/screens/two.mjs or many.ts (sim/.out/screens/pubs.json, served by ./pubs). */
import { PickMany } from "@/components/many/LineupMany";
import { MANY_COLORS, PLACE_PTS } from "@/lib/many/logic";
import { Mascot, MascotPick, MascotPicks } from "@/components/Mascot";
import { useEffect, useState } from "react";
import { TvGame } from "@/components/TvGame";
import { TvMany } from "@/components/many/TvMany";
import { TvStage } from "@/components/TvStage";
import { HostGame, CaptainGame, PlayerGame } from "@/components/PhoneGame";
import { PhoneMany } from "@/components/many/PhoneMany";
import { NightIntroPhone } from "@/components/NightIntro";
import { Hud } from "@/components/GameParts";
import { HudMany, ScoresMany } from "@/components/many/PartsMany";
import type { PubMany } from "@/lib/many/view";
import type { Member, Room } from "@/lib/room";
import { NoTv, OnPhone } from "@/components/NoTv";
import { TvLobby } from "@/components/LobbyTv";
import { SideSlot, useSideways } from "@/components/Side";
import { Setup } from "@/components/Setup";
import { SetupMany } from "@/components/many/LineupMany";
import { DEFAULTS } from "@/lib/settings";
import { MyTeam } from "@/components/PhoneMascot";
import { SkipCard, SoundCard } from "@/components/GameControls";
import { CaptainBar, FlaggedRow, HostRow, PanelTabs, SoundVolume, Teams2, type PanelTab } from "@/components/NamePanel";
import { Kickoff } from "@/components/Kickoff";
import { LeadTwerk } from "@/components/LeadTwerk";
import { ComebackShowScreen, ComebackShowTv } from "@/components/ComebackShow";
import { StandoffPhoneShow, StandoffTv } from "@/components/Standoff";
import { LastRoundPhone, LastRoundTv } from "@/components/LastRound";
import { DishBarPhone, DishBarTv, type DishBarData } from "@/components/DishBar";
import { SktWay, StakesTablePhone, StakesTableTv, type StakesTableData } from "@/components/StakesTable";
import { FlagNightPhone, FlagNightTv } from "@/components/FlagNight";
import { AirportNightPhone, AirportNightTv } from "@/components/AirportNight";
import { GalleryNightPhone, GalleryNightTv, type GalleryNightData } from "@/components/GalleryNight";
import { PinNightPhone, PinNightTv } from "@/components/PinNight";
import { MapNightPhone, MapNightTv, type MapNightData } from "@/components/MapNight";
import { FortuneTentPhone, FortuneTentTv, type FortuneData } from "@/components/FortuneTent";
import { DartsPubPhone, DartsPubTv } from "@/components/DartsPub";
import { AuctionHousePhone, AuctionHouseTv, auctionOfTwo } from "@/components/AuctionHouse";
import { InterrogationPhone, InterrogationTv, type InterrogationData } from "@/components/Interrogation";
import { PirateShipPhone, PirateShipTv, battleOfTwo } from "@/components/PirateShip";
import type { FlagNightData } from "@/lib/flagNight";
import { HnWay, HighNoonPhone, HighNoonTv } from "@/components/HighNoon";
import type { HighNoonData } from "@/lib/highNoon";
import { QuizShowPhone, QuizShowTv, quizOfMany, quizOfTwo } from "@/components/QuizShow";
import { ElectionPhone, ElectionTv, type ElectionData } from "@/components/ElectionNight";
import { Snd } from "@/lib/sound";
import type { Pub } from "@/lib/game";
import { AgreeCard } from "@/components/PhoneGame";
import { LeaderboardBoard } from "@/components/Leaderboard";
import { GameEndReact } from "@/components/Reactions";
import { useHeldRoom } from "@/lib/sceneHold";
import { FinalShow, FinalShowPhone } from "@/components/FinalShow";

const JOIN = { url: "https://quizmebaby.app/join/ABCD", code: "ABCD" };
/* the night was played on a clock of its own: move its times to now, so clocks and animations run as they did */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const shift = (x: any, d: number, at: number): any => {
  if (Array.isArray(x)) return x.map((y) => shift(y, d, at));
  if (x && typeof x === "object") return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, shift(v, d, at)]));
  if (typeof x === "number" && Math.abs(x - at) < 4 * 3600e3) return x + d;
  return x;
};

export default function Screens() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [rec, setRec] = useState<any>(null);
  const [mode, setMode] = useState<string[]>([]);
  /* a phone held sideways: the left column takes the picture, the clock and the question, as in a room (app/room) */
  const sideways = useSideways(), [sideSlot, setSideSlot] = useState<HTMLDivElement | null>(null);
  useEffect(() => {
    const h = decodeURIComponent(location.hash.slice(1)).split(":");
    setMode(h);
    if (h[0] === "lobby" || h[0] === "setup" || h[0] === "crowns") return;
    void fetch("/screens/pubs").then((r) => r.json()).then((d) => {
      const r = d[h[h.length - 1]];
      if (r) setRec({ pub: shift(r.pub, Date.now() - r.now, r.now), secret: r.secret ? shift(r.secret, Date.now() - r.now, r.now) : {} });
    });
  }, []);
  /* another moment on the same page, without reloading it (window.dispatchEvent(new CustomEvent("screens:go", { detail:
     key }))): what happens as one screen gives way to the next, the points flying into the totals (12 Nov) */
  useEffect(() => {
    /* (or a moment handed in whole, { pub, secret }: a screen as it changes, recorded as a video, 28 Nov) */
    const go = (e: Event) => { const det = (e as CustomEvent).detail;
      if (det && typeof det === "object" && det.pub) { setRec({ pub: det.pub, secret: det.secret || {} }); return; }
      const k = String(det || "");
      void fetch("/screens/pubs").then((r) => r.json()).then((d) => { const r = d[k];
        if (r) setRec({ pub: shift(r.pub, Date.now() - r.now, r.now), secret: r.secret ? shift(r.secret, Date.now() - r.now, r.now) : {} }); }); };
    window.addEventListener("screens:go", go);
    return () => window.removeEventListener("screens:go", go);
  }, []);
  /* (#tv:snd:<key>, #pn:<role>:snd:<key>: the game's screen with its sounds, for the recordings; the sounds' player woken
     at once, as on a TV that has played all night; :full, Secret Stakes' casino table the other way: 3 Dec) */
  const snd = mode.includes("snd"), sktWay = mode.includes("full") ? false : null;
  useEffect(() => { if (snd) Snd.resume(); }, [snd]);

  /* (1 Dec, the owner) behind your name during the game: the TV's sound and Skip this game; panel:host, panel:cap (Team
     A's captain, no host), panel:many (the host, 3-8 teams); agree:k, the other captain asked to agree (2 teams, no host) */
  if (mode[0] === "panel" || mode[0] === "agree") {
    const T2 = [{ name: "WWWWWWWWWWWW", score: 7, ll: { friend: true, dip: true, dbl: true } }, { name: "MMMMMMMMMMMM", score: 5, ll: { friend: true, dip: true, dbl: true } }];
    const snd = { mc: true, sound: true, tick: false, music: true };
    if (mode[0] === "agree") {
      const pub = { screen: "flagQ", step: 9, r: 1, N: 6, mode: "nohost", teams: T2, deadline: null, left: 0, lifeline: null, toast: null, winner: null, autoAt: null, paused: false,
        agree: { id: 1, kind: "skip", team: 0, until: Date.now() + 60000, what: "Guess the Flag" } } as unknown as Pub;
      return <main className="screen"><AgreeCard pub={pub} mine={mode[1] === "a" ? 0 : 1} busy={false} act={() => {}} /></main>;
    }
    /* (2 Dec) the panel as built, option B: panel:host / panel:cap / panel:many, then the tab: :teams (the default),
       :sound, :host; the longest names, four players a team, the host's buttons */
    const who = mode[1] || "host", tab = (mode[2] || "teams") as PanelTab, many = who === "many", K = many ? 8 : 2;
    const W = "WWWWWWWWWWWW", M = "MMMMMMMMMMMM", w = "WWWWWWWWWWWW", m = "MMMMMMMMMMMM";   // (team names: 12 at most)
    const tnames = Array.from({ length: K }, (_, t) => (t % 2 ? M : W));
    const members = Array.from({ length: K }, (_, t) => [0, 1, 2, 3].map((i) => ({ user_id: `u${t}-${i}`, room: "ABCD", name: i === 0 ? (t % 2 ? m : w) : i === 1 ? "Maximilianoo" : ["Hadi", "Lea", "Omar"][(t + i) % 3], team: t, role: i === 0 ? "captain" : "player" }))).flat() as unknown as Member[];
    const room = { code: "ABCD", status: "playing", state: { teamNames: tnames } } as unknown as Room;
    const meId = who === "cap" ? "u0-0" : null;
    const tabs: [PanelTab, string][] = who === "cap" ? [["teams", "Teams"], ["sound", "Sound"], ["host", "Host"]] : [["teams", "Teams"], ["sound", "Sound"], ["host", "Host"]];
    const pubM = { teams: tnames.map((n, t) => ({ name: n, color: MANY_COLORS[t], score: [24, 21, 20, 17, 15, 12, 10, 8][t] })), screen: "q", game: null, final: null } as unknown as PubMany;
    const row = (icon: "score" | "skip" | "tv" | "host", t: string, sub?: string) => <HostRow icon={icon} title={t} sub={sub} onClick={() => {}} />;
    return (
      <main className="screen"><section className="np flex flex-col gap-3">
        <PanelTabs tabs={tabs} on={tab} set={() => {}} />
        {tab === "teams" && (many
          ? <ScoresMany pub={pubM} me={null} members={members} onRemove={() => {}} />
          : <Teams2 room={room} members={members} scores={[17, 15]} me={meId} mine={who === "cap" ? 0 : null}
              extra={who === "cap" ? <CaptainBar busy={false} stepDown={() => {}} /> : undefined} onMove={who === "host" ? () => {} : undefined} onRemove={who === "host" ? () => {} : undefined} />)}
        {tab === "sound" && <SoundCard code="ABCD" snd={snd} big extra={<SoundVolume code="ABCD" snd={{ ...snd, fx: 0.6 }} />} />}
        {tab === "host" && <div className="flex flex-col gap-2">
          {row("score", "Adjust the scores", who === "cap" ? "The other captain has to agree." : undefined)}
          <SkipCard name={many ? "Majority Rules" : "Guess the Flag"} ask={who === "cap"} go={() => {}} trigger={(k) => <HostRow icon="skip" title={k.title} sub={k.sub} disabled={k.disabled} onClick={k.ask} />} />
          {row("tv", "The TV died?")}
          {who !== "cap" && row("host", "Stop hosting", "The game goes on. You stay in the room as a player.")}
          <FlaggedRow count={0}><span /></FlaggedRow>
        </div>}
        <div className="np-back"><button className="btn btn-gold btn-block">Back to the game</button></div>
      </section></main>);
  }
  /* (2 Dec) the crown, worn (components/Crown.tsx): crowns, every mascot side by side (each at the sizes the game uses, standing, cheering,
     jumping) */
  /* (and each place a crown is worn, the crowned team wearing mascot k: crowns:<lb|final|last|twerk>:<k>:<teams>, :ph on
     a phone with no TV, :play as it plays (the last round and the twerk are held at their end otherwise)) */
  if (mode[0] === "crowns" && ["lb", "final", "last", "twerk"].includes(mode[1])) {
    const where = mode[1], k = Number(mode[2] || 0), n = Number(mode[3] || 2), ph = mode.includes("ph"), play = mode.includes("play");
    const teams = Array.from({ length: n }, (_, t) => ({ name: t % 2 ? "MMMMMMMMMMMM" : "WWWWWWWWWWWW", color: MANY_COLORS[t], score: [24, 21, 20, 18, 16, 13, 11, 8][t] }));
    /* (the crowned team: the leader, the winner; the twerk's new leader, the last team, taking first place from the first) */
    const who = where === "twerk" ? n - 1 : 0, picks = Array.from({ length: n }, (_, t) => (t === who ? k : null));
    const rows = teams.map((t, i) => ({ ...t, team: i, before: where === "twerk" ? (i === 0 ? 20 : i === n - 1 ? 18 : 10 - i) : t.score - 3 + i,
      score: where === "twerk" ? (i === 0 ? 21 : i === n - 1 ? 24 : 12 - i) : t.score }));
    const order = teams.map((_, t) => ({ team: t, place: t + 1 }));
    const body = where === "lb" ? (ph ? <div className="lb-ph"><div className="lb-ph-card"><LeaderboardBoard rows={rows} phone /></div></div> : <TvStage><div className="lb-tv"><LeaderboardBoard rows={rows} /></div></TvStage>)
      : where === "final" ? (ph ? <FinalShowPhone teams={teams} order={order} /> : <TvStage><div className="fs-tv"><FinalShow teams={teams} order={order} /></div></TvStage>)
      : where === "last" ? (ph ? <LastRoundPhone teams={teams} hold={!play} /> : <TvStage><div className="hud tv" style={{ height: 120 }} /><LastRoundTv teams={teams} hold={!play} /></TvStage>)
      : ph ? <main className="screen"><div className="tw-ph"><LeadTwerk rows={rows} fit hold={!play} /></div></main> : <TvStage><div className="tw-tv"><LeadTwerk rows={rows} hold={!play} /></div></TvStage>;
    return <MascotPicks value={picks}>{body}</MascotPicks>;
  }
  if (mode[0] === "crowns") {
    return (<main style={{ background: "#1b1e3a", padding: 16, display: "grid", gap: 18, minHeight: "100vh" }}>
      {[46, 80, 150].map((sz) => (["idle", "yay", "right"] as const).map((md) => (
        <div key={sz + md} style={{ display: "flex", gap: 14, alignItems: "flex-end", paddingTop: sz * 0.35 }}>{Array.from({ length: 8 }, (_, k) => (
          <Mascot key={k} kind={k} color={MANY_COLORS[k]} mood={md} size={sz} delay={k * 0.2} crown />))}</div>)))}
    </main>);
  }
  /* (1 Dec) the kick-off show, at its end: kick:k on the TV, kickph:k on a phone with no TV; the widest names */
  if (mode[0] === "kick" || mode[0] === "kickph") {
    const k = Number(mode[1] || 2), teams = Array.from({ length: k }, (_, t) => ({ name: t % 2 ? "MMMMMMMMMMMMMM" : "WWWWWWWWWWWWWW", color: MANY_COLORS[t] }));
    return mode[0] === "kick" ? <TvStage><div className="ko-tv"><Kickoff teams={teams} hold /></div></TvStage> : <div className="ko-ph"><Kickoff teams={teams} phone hold /></div>;
  }
  /* (2 Dec) the lead change's twerk, its last picture: twerk:k on the TV, twerkph:k on a phone with no TV (twerk:k:play:
     as it plays); the widest names (12 letters at most), the last team taking first place from the first */
  if (mode[0] === "twerk" || mode[0] === "twerkph") {
    const k = Number(mode[1] || 2), rows = Array.from({ length: k }, (_, t) => ({ team: t, name: t % 2 ? "MMMMMMMMMMMM" : "WWWWWWWWWWWW", color: MANY_COLORS[t],
      before: t === 0 ? 20 : t === k - 1 ? 18 : 10 - t, score: t === 0 ? 21 : t === k - 1 ? 24 : 12 - t }));
    return mode[0] === "twerk" ? <TvStage><div className="tw-tv"><LeadTwerk rows={rows} hold={mode[2] !== "play"} /></div></TvStage>
      : <main className="screen"><div className="tw-ph"><LeadTwerk rows={rows} fit hold={mode[2] !== "play"} /></div></main>;
  }
  /* (2 Dec) sudden death's standoff, at its end: sd:n:k on the TV, sdph:n:k on a phone with no TV (n teams, the first k
     tied at the top); the widest names */
  if (mode[0] === "sd" || mode[0] === "sdph") {
    const n = Number(mode[1] || 2), k = Math.min(n, Number(mode[2] || 2)), top = 40;
    const teams = Array.from({ length: n }, (_, t) => ({ name: t % 2 ? "MMMMMMMMMMMM" : "WWWWWWWWWWWW", color: MANY_COLORS[t], score: t < k ? top : top - 3 - t * 2 }));
    const tied = Array.from({ length: k }, (_, t) => t);
    /* (under a scores bar, as the game's own: as tall as the 3-8 team one on the TV; the phone's, on a phone) */
    return mode[0] === "sd" ? <TvStage><div className="hud tv" style={{ height: n > 2 ? 120 : 96 }} /><StandoffTv teams={teams} tied={tied} hold /></TvStage>
      : <main className="screen split"><div className="side"><div className="hud phone" style={{ height: n > 2 ? 120 : 92 }} /></div><StandoffPhoneShow teams={teams} tied={tied} hold /></main>;
  }
  /* (2 Dec) the last round, at its end (THE LAST ROUND up, the leader crowned): last:k on the TV (under a scores bar as
     tall as the 3-8 team one), lastph:k on a phone with no TV; the widest names */
  if (mode[0] === "last" || mode[0] === "lastph") {
    const k = Number(mode[1] || 2), teams = Array.from({ length: k }, (_, t) => ({ name: t % 2 ? "MMMMMMMMMMMMMM" : "WWWWWWWWWWWWWW", color: MANY_COLORS[t], score: [23, 21, 20, 18, 16, 13, 11, 8][t] }));
    /* (the phone's own header over it, as in a game: the last game's intro, 2 Dec) */
    return mode[0] === "last" ? <TvStage><div className="hud tv" style={{ height: 120 }} /><LastRoundTv teams={teams} hold /></TvStage>
      : <PhoneHead pub={headPub(teams.map((t) => ({ ...t, total: t.score })), "intro")}><LastRoundPhone teams={teams} hold /></PhoneHead>;
  }
  /* (3 Dec) Russian Roulette's High Noon, at its end: rrs:k on the TV, rrsph:k on a phone with no TV (Team A's); the widest
     names; :run, played (:snd, with its sounds); :full, the scene's switch off (the whole screen, the header's score boxes
     on top) */
  if (mode[0] === "rrs" || mode[0] === "rrsph") {
    const k = Number(mode[1] || 2), run = mode.includes("run"), full = mode.includes("full"), d = rrsDemo(k), hp = headPubRoulette(d);
    if (mode[0] === "rrsph") return <PhoneHead pub={hp}><HighNoonPhone d={d} hold={!run} under={!full} /></PhoneHead>;
    return <TvStage><div className="relative flex flex-col h-full">{k === 2 ? <Hud pub={hp as Pub} size="tv" code="ABCD" /> : <HudMany pub={hp as PubMany} size="tv" code="ABCD" />}</div>
      <HighNoonTv d={d} sound={mode.includes("snd")} hold={!run} under={!full} /></TvStage>;
  }
  /* (3 Dec) Secret Stakes' casino table, at its end: skt:k on the TV, sktph:k on a phone with no TV (Team A's); the widest
     names; :run, played (:snd, with its sounds); :full, the scene's switch off (the whole screen, the header's score boxes
     on top) */
  if (mode[0] === "skt" || mode[0] === "sktph") {
    const k = Number(mode[1] || 2), run = mode.includes("run"), full = mode.includes("full"), d = sktDemo(k), hp = headPubStakes(d);
    if (mode[0] === "sktph") return <PhoneHead pub={hp}><StakesTablePhone d={d} hold={!run} under={!full} /></PhoneHead>;
    return <TvStage><div className="relative flex flex-col h-full">{k === 2 ? <Hud pub={hp as Pub} size="tv" code="ABCD" /> : <HudMany pub={hp as PubMany} size="tv" code="ABCD" />}</div>
      <StakesTableTv d={d} sound={mode.includes("snd")} hold={!run} under={!full} /></TvStage>;
  }
  /* (3 Dec) Guess the Flag's medal night, at its end: fgs:k on the TV, fgsph:k on a phone with no TV (Team A's); the
     widest names; :run, played (:snd, with its sounds); :full, the scene's switch off; :tie, the 2 teams tied */
  if (mode[0] === "fgs" || mode[0] === "fgsph") {
    const k = Number(mode[1] || 2), run = mode.includes("run"), full = mode.includes("full"), d = fgsDemo(k, mode.includes("tie")), hp = headPubFlag(d);
    if (mode[0] === "fgsph") return <PhoneHead pub={hp}><FlagNightPhone d={d} hold={!run} under={!full} /></PhoneHead>;
    return <TvStage><div className="relative flex flex-col h-full">{k === 2 ? <Hud pub={hp as Pub} size="tv" code="ABCD" /> : <HudMany pub={hp as PubMany} size="tv" code="ABCD" />}</div>
      <FlagNightTv d={d} sound={mode.includes("snd")} hold={!run} under={!full} /></TvStage>;
  }
  /* (3 Dec) Guess the Airport's departures hall, at its end: aps:k on the TV, apsph:k on a phone with no TV (Team A's);
     the widest names; :run, played (:snd, with its sounds); :full, the scene's switch off; :tie, the 2 teams tied */
  /* (3 Dec) What Do You See?'s gallery, at its end: gls:k on the TV, glsph:k on a phone with no TV (Team A's); the widest
     names, real pictures (one a dark canvas); :run, played (:snd, with its sounds); :full, the switch off; :tie, 2 tied */
  /* (3 Dec) Drop the Pin's skydive, at its end: pns:k on the TV, pnsph:k on a phone with no TV (Team A's); the widest names;
     :run, played (:snd, with its sounds); :full, the switch off; :tie, the 2 teams tied */
  /* (3 Dec) Closest To Wins' darts pub, at its end: dps:k on the TV, dpsph:k on a phone with no TV (Team A's); the widest names;
     :run, played (:snd, with its sounds); :full, the switch off; :tie, the 2 teams tied */
  /* (3 Dec) The Auction's auction house, at its end (2 teams only): ahs on the TV, ahsph on a phone with no TV (Team A's); the
     widest names; :run, played (:snd, with its sounds); :full, the switch off; :2 / :3, the lots played (3: won 2-1, the
     default; 2: stopped at 2-0; :sweep, 3-0, the rest played for fun) */
  if (mode[0] === "ahs" || mode[0] === "ahsph") {
    const run = mode.includes("run"), full = mode.includes("full");
    const lots: (0 | 1)[] = mode.includes("sweep") ? [1, 1, 1] : mode.includes("2") ? [1, 1] : [1, 0, 1];
    const wins = [lots.filter((b) => b === 0).length, lots.filter((b) => b === 1).length], award = [0, 2];
    const hp = { screen: "auctionResult", step: 9, r: 5, N: 6, mode: "host", theme: null, teams: [0, 1].map((t) => ({ name: t ? "MMMMMMMMMMMM" : "WWWWWWWWWWWW", score: [18, 21][t] + award[t] })),
      pips: Array.from({ length: 8 }, (_, i) => ({ kind: i % 2 ? "mini" : "std", state: i < 7 ? "done" : "now" })),
      mini: { key: "auction", title: "The Auction", wins, pts: 2, of: 3, leg: 3 },
      auction: { cat: "", bid: 0, by: null, turn: 0, count: 0, leg: 3, n: 3, wins, winner: 1, award, lots } } as unknown as Pub;
    const d = auctionOfTwo(hp)!;
    if (mode[0] === "ahsph") return <PhoneHead pub={hp}><AuctionHousePhone d={d} hold={!run} under={!full} /></PhoneHead>;
    return <TvStage><div className="relative flex flex-col h-full"><Hud pub={hp} size="tv" code="ABCD" /></div>
      <AuctionHouseTv d={d} sound={mode.includes("snd")} hold={!run} under={!full} /></TvStage>;
  }
  /* (3 Dec) Fool Me Twice's interrogation room, at its end: irs:k on the TV, irsph:k on a phone with no TV (Team A's); the
     widest names; :run, played (:snd, with its sounds); :full, the switch off; :tie, the 2 teams tied */
  /* (4 Dec) Battle of the Captains' pirate ship, at its end (2 teams only): pss on the TV, pssph on a phone with no TV (Team
     A's); the widest names; :run, played (:snd, with its sounds); :full, the switch off; :tb, won on the tie-breaker (5 each);
     :tie, tied and called there (half the points each) */
  if (mode[0] === "pss" || mode[0] === "pssph") {
    const run = mode.includes("run"), full = mode.includes("full"), tb = mode.includes("tb"), tie = mode.includes("tie");
    const marks = tb || tie ? [[1, 0, 1, 1, 0, 0, 1, 0, 1, 0], [0, 1, 1, 0, 1, 0, 0, 1, 1, 0]] : [[1, 0, 1, 1, 0, 0, 1, 0, 1, 0], [1, 1, 0, 1, 1, 0, 1, 1, 0, 1]];
    const score = marks.map((r) => r.filter(Boolean).length), winner = tie ? null : 1, award = tie ? [1, 1] : [0, 3];
    const hp = { screen: "battleSummary", step: 9, r: 5, N: 6, mode: "host", theme: null, teams: [0, 1].map((t) => ({ name: t ? "MMMMMMMMMMMM" : "WWWWWWWWWWWW", score: [18, 21][t] + award[t] })),
      pips: Array.from({ length: 8 }, (_, i) => ({ kind: i % 2 ? "mini" : "std", state: i < 7 ? "done" : "now" })),
      mini: { key: "battle", title: "Battle of the Captains", wins: score, pts: 3, of: 10, leg: 10 },
      battle: { cap: 1, i: 10, n: 10, score, winner, award, marks: marks.map((r) => r.map(Boolean)), note: tie ? "Tied: called there, 1 point each." : undefined,
        predict: mode.includes("pr") ? "Alexandrinaa & Bartholomew called WWWWWWWWWWWW's 5 spot on · Maximilianoo closest for MMMMMMMMMMMM: 6 (they got 7)" : undefined } } as unknown as Pub;
    const d = battleOfTwo(hp)!;
    if (mode[0] === "pssph") return <PhoneHead pub={hp}><PirateShipPhone d={d} hold={!run} under={!full} /></PhoneHead>;
    return <TvStage><div className="relative flex flex-col h-full"><Hud pub={hp} size="tv" code="ABCD" /></div>
      <PirateShipTv d={d} sound={mode.includes("snd")} hold={!run} under={!full} /></TvStage>;
  }
  if (mode[0] === "irs" || mode[0] === "irsph") {
    const k = Number(mode[1] || 2), run = mode.includes("run"), full = mode.includes("full"), d = irsDemo(k, mode.includes("tie")), hp = headPubFool(d);
    if (mode[0] === "irsph") return <PhoneHead pub={hp}><InterrogationPhone d={d} hold={!run} under={!full} /></PhoneHead>;
    return <TvStage><div className="relative flex flex-col h-full">{k === 2 ? <Hud pub={hp as Pub} size="tv" code="ABCD" /> : <HudMany pub={hp as PubMany} size="tv" code="ABCD" />}</div>
      <InterrogationTv d={d} sound={mode.includes("snd")} hold={!run} under={!full} /></TvStage>;
  }
  if (mode[0] === "dps" || mode[0] === "dpsph") {
    const k = Number(mode[1] || 2), run = mode.includes("run"), full = mode.includes("full"), d = fgsDemo(k, mode.includes("tie")), hp = headPubFlag(d, "closest");
    /* (3 Dec, the options for many teams: :row, :chalk, :doors) */
    const lay = (["row", "chalk", "doors"] as const).find((x) => mode.includes(x));
    if (mode[0] === "dpsph") return <PhoneHead pub={hp}><DartsPubPhone d={d} hold={!run} under={!full} lay={lay} /></PhoneHead>;
    return <TvStage><div className="relative flex flex-col h-full">{k === 2 ? <Hud pub={hp as Pub} size="tv" code="ABCD" /> : <HudMany pub={hp as PubMany} size="tv" code="ABCD" />}</div>
      <DartsPubTv d={d} sound={mode.includes("snd")} hold={!run} under={!full} lay={lay} /></TvStage>;
  }
  if (mode[0] === "pns" || mode[0] === "pnsph") {
    const k = Number(mode[1] || 2), run = mode.includes("run"), full = mode.includes("full"), d = fgsDemo(k, mode.includes("tie")), hp = headPubFlag(d, "pin");
    if (mode[0] === "pnsph") return <PhoneHead pub={hp}><PinNightPhone d={d} hold={!run} under={!full} /></PhoneHead>;
    return <TvStage><div className="relative flex flex-col h-full">{k === 2 ? <Hud pub={hp as Pub} size="tv" code="ABCD" /> : <HudMany pub={hp as PubMany} size="tv" code="ABCD" />}</div>
      <PinNightTv d={d} sound={mode.includes("snd")} hold={!run} under={!full} /></TvStage>;
  }
  /* (4 Dec) Guess the Map's expedition map, at its end: exs:k on the TV, exsph:k on a phone with no TV (Team A's); the widest
     names; :run, played (:snd, with its sounds); :full, the switch off; :tie, the 2 teams tied */
  if (mode[0] === "exs" || mode[0] === "exsph") {
    const k = Number(mode[1] || 2), run = mode.includes("run"), full = mode.includes("full"), d = exsDemo(k, mode.includes("tie")), hp = headPubMap(d);
    if (mode[0] === "exsph") return <PhoneHead pub={hp}><MapNightPhone d={d} hold={!run} under={!full} /></PhoneHead>;
    return <TvStage><div className="relative flex flex-col h-full">{k === 2 ? <Hud pub={hp as Pub} size="tv" code="ABCD" /> : <HudMany pub={hp as PubMany} size="tv" code="ABCD" />}</div>
      <MapNightTv d={d} sound={mode.includes("snd")} hold={!run} under={!full} /></TvStage>;
  }
  /* (4 Dec) Don't Say the Same as Me's fortune teller's tent, at its end: fts:k on the TV, ftsph:k on a phone with no TV
     (Team A's); the widest names, long answers; :run, played (:snd, with its sounds); :full, the switch off; :tie, the 2
     teams tied; :long, a tie-break's extra questions (8 cards) */
  if (mode[0] === "fts" || mode[0] === "ftsph") {
    const k = Number(mode[1] || 2), run = mode.includes("run"), full = mode.includes("full"), d = ftsDemo(k, mode.includes("tie"), mode.includes("long")), hp = headPubSay(d);
    if (mode[0] === "ftsph") return <PhoneHead pub={hp}><FortuneTentPhone d={d} hold={!run} under={!full} /></PhoneHead>;
    return <TvStage><div className="relative flex flex-col h-full">{k === 2 ? <Hud pub={hp as Pub} size="tv" code="ABCD" /> : <HudMany pub={hp as PubMany} size="tv" code="ABCD" />}</div>
      <FortuneTentTv d={d} sound={mode.includes("snd")} hold={!run} under={!full} /></TvStage>;
  }
  if (mode[0] === "gls" || mode[0] === "glsph") {
    const k = Number(mode[1] || 2), run = mode.includes("run"), full = mode.includes("full"), d = glsDemo(k, mode.includes("tie")), hp = headPubFlag(d, "see", d.got);
    if (mode[0] === "glsph") return <PhoneHead pub={hp}><GalleryNightPhone d={d} hold={!run} under={!full} /></PhoneHead>;
    return <TvStage><div className="relative flex flex-col h-full">{k === 2 ? <Hud pub={hp as Pub} size="tv" code="ABCD" /> : <HudMany pub={hp as PubMany} size="tv" code="ABCD" />}</div>
      <GalleryNightTv d={d} sound={mode.includes("snd")} hold={!run} under={!full} /></TvStage>;
  }
  if (mode[0] === "aps" || mode[0] === "apsph") {
    const k = Number(mode[1] || 2), run = mode.includes("run"), full = mode.includes("full"), d = fgsDemo(k, mode.includes("tie")), hp = headPubFlag(d, "airport");
    if (mode[0] === "apsph") return <PhoneHead pub={hp}><AirportNightPhone d={d} hold={!run} under={!full} /></PhoneHead>;
    return <TvStage><div className="relative flex flex-col h-full">{k === 2 ? <Hud pub={hp as Pub} size="tv" code="ABCD" /> : <HudMany pub={hp as PubMany} size="tv" code="ABCD" />}</div>
      <AirportNightTv d={d} sound={mode.includes("snd")} hold={!run} under={!full} /></TvStage>;
  }
  /* (3 Dec) Standard Trivia's game-show studio, at the end of a round (2 teams) or of its rounds (3 to 8): qzs:k on the TV,
     qzsph:k on a phone with no TV (Team A's); the widest names; :run, played (:snd, with its sounds); :full, the scene's
     switch off (the whole screen, the header's score boxes on top) */
  if (mode[0] === "qzs" || mode[0] === "qzsph") {
    const k = Number(mode[1] || 2), run = mode.includes("run"), full = mode.includes("full"), hp = headPubQuiz(k);
    const d = k === 2 ? quizOfTwo(hp as Pub)! : quizOfMany(hp as PubMany)!;
    if (mode[0] === "qzsph") return <PhoneHead pub={hp}><QuizShowPhone d={d} hold={!run} under={!full} /></PhoneHead>;
    return <TvStage><div className="relative flex flex-col h-full">{k === 2 ? <Hud pub={hp as Pub} size="tv" code="ABCD" /> : <HudMany pub={hp as PubMany} size="tv" code="ABCD" />}</div>
      <QuizShowTv d={d} sound={mode.includes("snd")} hold={!run} under={!full} /></TvStage>;
  }
  /* (3 Dec) Majority Rules' election night, at its end: mjs:k on the TV, mjsph:k on a phone with no TV (Team A's); the
     widest names, two teams tied; :run, played (:snd, with its sounds); :full, the scene's switch off (the whole screen,
     the header's score boxes on top) */
  if (mode[0] === "mjs" || mode[0] === "mjsph") {
    const k = Number(mode[1] || 2), run = mode.includes("run"), full = mode.includes("full"), d = mjsDemo(k), hp = headPubElection(d);
    if (mode[0] === "mjsph") return <PhoneHead pub={hp}><ElectionPhone d={d} hold={!run} under={!full} /></PhoneHead>;
    return <TvStage><div className="relative flex flex-col h-full">{k === 2 ? <Hud pub={hp as Pub} size="tv" code="ABCD" /> : <HudMany pub={hp as PubMany} size="tv" code="ABCD" />}</div>
      <ElectionTv d={d} sound={mode.includes("snd")} hold={!run} under={!full} /></TvStage>;
  }
  /* (2 Dec) the Cocktail or Dish's cocktail bar, at its end: dish:k on the TV, dishph:k on a phone with no TV (Team A's);
     the widest names; :run, played */
  if (mode[0] === "dish" || mode[0] === "dishph") {
    const k = Number(mode[1] || 2), E = { got: [5, 4, 4, 3, 3, 2, 1, 0], pts: [35, 28, 24, 19, 16, 10, 5, 0], award: [10, 8, 6, 5, 4, 3, 3, 3], before: [48, 52, 41, 44, 37, 39, 30, 27] };
    const got = k === 2 ? [3, 1] : E.got.slice(0, k), award = k === 2 ? [2, 0] : E.award.slice(0, k), before = k === 2 ? [9, 7] : E.before.slice(0, k);
    const teams = Array.from({ length: k }, (_, t) => ({ name: t % 2 ? "MMMMMMMMMMMM" : "WWWWWWWWWWWW", color: MANY_COLORS[t], total: before[t] + award[t] }));
    const d: DishBarData = { teams, got, of: 5, places: got.map((_, t) => t + 1), award, two: k === 2, line: { text: `${teams[0].name} +${award[0]}`, color: teams[0].color } };
    /* (dish:k:run, dishph:k:run: played, not held, for a recording) */
    const run = mode[2] === "run";
    /* (under the game's own header, as in a game: the TV's, or the phone's, 2 Dec) */
    const hp = headPub(teams, "summary", { got, award, places: d.places, pts: E.pts.slice(0, k) });
    if (mode[0] === "dishph") return <PhoneHead pub={hp}><DishBarPhone d={d} me={0} hold={!run} /></PhoneHead>;
    return <TvStage><div className="relative flex flex-col h-full">{k === 2 ? <Hud pub={hp as Pub} size="tv" code="ABCD" /> : <HudMany pub={hp as PubMany} size="tv" code="ABCD" />}</div>
      <DishBarTv d={d} sound={run} hold={!run} /></TvStage>;
  }
  if (mode[0] === "lobby") {
    const k = Number(mode[1]);
    const names = ["The Quizzical Owls", "Lions", "Brainy Bunch", "Team D", "Smarty Pants", "Les Gros Malins", "Quizteama Aguilera", "Agatha Quiztie"].slice(0, k);
    const ppl = ["Nour", "Karim", "Joe", "Maya", "Rami", "Lea", "Tarek", "Zeina", "Sami", "Rita", "Hadi", "Yara", "Omar", "Dana", "Fadi", "Lina"];
    const mem = ppl.slice(0, Math.min(16, k * 2 + 2)).map((n, i) => ({ room: "ABCD", user_id: "u" + i, name: n, team: (i === 0 ? null : (i - 1) % k) as 0 | null,
      role: (i === 0 ? "host" : i <= k ? "captain" : "player") as never, avatar: null, joined_at: "" }));
    /* (one captain and one player away, asleep: 28 Nov) */
    return <TvStage><TvLobby room={{ code: "ABCD", tv_id: "x", status: "lobby", mode: null, state: { teamNames: names, away: [mem[1]?.user_id, mem[k + 1]?.user_id].filter(Boolean) as string[] }, version: 1 }} members={mem} code="ABCD" k={k}
      joinUrl={JOIN.url} site="quizmebaby.app" status={<div className="min-w-0">Hosted by <b>Nour</b>. Ready: <b>Nour</b> starts the game.<br /><span className="text-14 text-[var(--color-ink-3)]">No sound? Use Cast tab, or pick your speaker in the laptop&rsquo;s sound settings.</span></div>}
      controls={<button type="button" className="btn btn-sm btn-ghost">Settings</button>} /></TvStage>;
  }
  /* the captain's phone in the lobby: the team's card with its mascot, and the mascot pick (28 Nov); pick:k, the widest name */
  /* a player's phone, before picking a team: Pick a side, each team's button with its mascot (28 Nov); side:k, the widest
     names */
  if (mode[0] === "side") {
    const k = Number(mode[1] || 2), names = Array.from({ length: k }, (_, t) => (t % 2 ? "MMMMMMMMMMMM" : "WWWWWWWWWWWW"));
    const room = { code: "ABCD", tv_id: "x", status: "lobby" as const, mode: null, state: { teamNames: names, teamCount: k }, version: 1 };
    return (
      <main className="screen mq mq-room"><section className="flex flex-col gap-3 enter">
        <h1 className="mq-h1 text-center">Pick a side</h1>
        {k > 2 ? <PickMany room={room} k={k} busy={false} pick={() => {}} members={[]} /> : (<>
          <button className="mq-pick" style={{ ["--c" as string]: "var(--color-a)" }}><Mascot kind={0} color={MANY_COLORS[0]} size={56} /><span className="tn"><bdi>{names[0]}</bdi></span><small>Nobody yet</small></button>
          <span className="mq-vs" aria-hidden>vs</span>
          <button className="mq-pick" style={{ ["--c" as string]: "var(--color-b)" }}><Mascot kind={1} color={MANY_COLORS[1]} size={56} delay={0.6} /><span className="tn"><bdi>{names[1]}</bdi></span><small>Captain: Lea</small></button></>)}
      </section></main>);
  }
  if (mode[0] === "pick") {
    const t = Math.max(0, Number(mode[1] || 2) - 1), c = MANY_COLORS[t];
    return (
      <main className="screen"><section className="flex flex-col gap-3" style={{ ["--tint" as string]: c }}>
        <div className="mq-team" style={{ ["--c" as string]: c }}>
          <Mascot kind={t} color={c} size={58} className="mq-team-msc" />
          <div className="eyebrow">You&rsquo;re on</div>
          <div className="tn"><bdi>WWWWWWWWWWWW</bdi></div>
          <ul className="mq-mates" aria-label="Your team"><li className="capt me"><b className="arm-c" aria-label="Captain">C</b><bdi className="truncate">Rami</bdi><span className="you">You</span></li>
            <li><bdi className="truncate">Karim</bdi></li></ul>
        </div>
        <div className="card flex flex-col gap-3">
          <div className="flex items-center gap-2"><b className="arm-c lg" aria-hidden>C</b><span className="eyebrow" style={{ color: "var(--color-gold)" }}>You&rsquo;re the captain</span></div>
          <label className="field-label !mb-0" htmlFor="tname">Name your team</label>
          <form className="flex gap-2" onSubmit={(e) => e.preventDefault()}>{/* (pick:4: a team still on its first name, the box empty, its name as the hint: 28 Nov) */}
            <input id="tname" className="input" defaultValue={t === 3 ? "" : "WWWWWWWWWWWW"} placeholder={"Team " + "ABCDEFGH"[t]} /><button type="submit" className="btn shrink-0">Save</button></form>
          {/* (another team has picked the fifth: it's greyed out here) */}
          <MascotPick value={t} color={c} onPick={() => {}} taken={new Set([4])} />
          <button type="button" className="btn btn-sm btn-ghost self-start">Step down</button>
        </div>
      </section></main>);
  }
  if (mode[0] === "setup") {
    const k = Number(mode[1]), host = mode[2] !== "cap", tv = { settings: DEFAULTS, custom: [], played: 0 };
    /* (#setup:<teams>:<role>:xp: Expert switched on for the question rounds and the flags, 15 Nov) */
    if (mode[3] === "xp" && typeof window !== "undefined" && !localStorage.getItem("qmb.setup.XPXP")) localStorage.setItem("qmb.setup.XPXP", JSON.stringify({ at: Date.now(), v: {
      "two.difficulty": "mixed", "two.flagLevels": ["veasy", "easy", "medium", "hard", "expert"], "many.quizLevels": ["easy", "medium", "hard", "expert"], "many.flagLevels": ["veasy", "easy", "medium", "hard", "expert"] } }));
    /* (#setup:<teams>:<role>:rep, Geography three times, History twice, Music: Repeat a theme, 15 Nov; :repo with its window open) */
    const rep = mode[3] === "rep" || mode[3] === "repo";
    if (rep && typeof window !== "undefined" && !localStorage.getItem("qmb.setup.REPT")) { const t = ["Geography", "History", "Geography", "Music", "History", "Geography"];
      localStorage.setItem("qmb.setup.REPT", JSON.stringify({ at: Date.now(), v: { "two.themes": t, "two.rounds": 6, "many.themes": t, "many.rounds": 6 } })); }
    /* (#setup:<teams>:<role>:extra, Secret Stakes switched on with the Battle: what each game's line says, 21 Nov) */
    if (mode[3] === "extra" && typeof window !== "undefined" && !localStorage.getItem("qmb.setup.STKS")) localStorage.setItem("qmb.setup.STKS", JSON.stringify({ at: Date.now(), v: {
      "two.minis": ["flag", "closest", "auction", "see", "roulette", "battle", "stakes"] } }));
    /* (#setup:<teams>:<role>:losers, the losers pick switched on: only its two counts, 30 Nov) */
    if (mode[3] === "losers" && typeof window !== "undefined" && !localStorage.getItem("qmb.setup.LSRS")) localStorage.setItem("qmb.setup.LSRS", JSON.stringify({ at: Date.now(), v: {
      "two.losers": true, "many.losers": true } }));
    const code = mode[3] === "xp" ? "XPXP" : rep ? "REPT" : mode[3] === "extra" ? "STKS" : mode[3] === "losers" ? "LSRS" : "ABCD";
    /* (…:notv: the same Setup in a game with no TV, the game run on a phone) */
    return (
      <NoTv.Provider value={mode.includes("notv")}>
      <main className="screen">
        <footer className="mt-auto flex flex-col gap-2">
          {k > 2 ? <SetupMany code={code} k={k} busy={false} why="" tv={tv} onStart={() => {}} repeatOpen={mode[3] === "repo"} />
            : <Setup code={code} ready busy={false} why="" isHost={host} tv={host ? tv : undefined} timers={{}} onStart={() => {}} repeatOpen={mode[3] === "repo"} />}
        </footer>
      </main>
      </NoTv.Provider>);
  }
  if (!rec) return null;
  /* #intro:notv:<key>: the night's plan on a phone, as the room page shows it before the first game (with no TV, it comes
     in a line at a time: 30 Nov) */
  if (mode[0] === "intro") { const I = rec.pub.intro; return I ? <NoTv.Provider value={mode.includes("notv")}><main className="screen"><NightIntroPhone intro={I} busy={false} who="The host starts the game." /></main></NoTv.Provider> : null; }

  const { pub, secret } = rec, many = Array.isArray(pub.teams) && !("r" in pub);
  /* (2 Dec) the Comeback's montage at its end, over the Comeback's announcement: #cbs:<n>:<key> on the TV, #cbsph:<n>:<key>
     on a phone with no TV; n: that many teams in it, the lowest scores (0: the night's own) */
  /* (#tvgo:<key>: the TV as it comes up, the montage playing first; #cbsphgo:<n>:<key>: the phone's, playing: for the
     recordings) */
  if (mode[0] === "tvgo") { try { sessionStorage.removeItem("qmb-cb:" + JOIN.code); } catch { /* none */ }
    return <TvStage>{many ? <TvMany pub={pub} join={JOIN} host="Nour" /> : <TvGame pub={pub} onExit={() => {}} onAgain={() => {}} join={JOIN} />}</TvStage>; }
  if ((mode[0] === "cbs" || mode[0] === "cbsph" || mode[0] === "cbsphgo") && pub.comeback) {
    try { sessionStorage.setItem("qmb-cb:" + JOIN.code, "1"); } catch { /* none */ }
    const n = Number(mode[1]) || 0, T = (pub.teams as { name: string; score: number; color?: string }[]).map((t, i) => ({ name: t.name, color: t.color || MANY_COLORS[i] }));
    const inIt: number[] = n ? (pub.teams as { score: number }[]).map((t, i) => [t.score, i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, n).map((x) => x[1]).reverse() : pub.comeback.teams;
    return mode[0] === "cbs" ? <TvStage>{many ? <TvMany pub={pub} join={JOIN} host="Nour" /> : <TvGame pub={pub} onExit={() => {}} onAgain={() => {}} join={JOIN} />}
      <ComebackShowTv teams={T} inIt={inIt} hold /></TvStage> : <main className="screen"><ComebackShowScreen teams={T} inIt={inIt} hold={mode[0] === "cbsph"} /></main>;
  }
  /* (the TV's own screens as they stay: the Comeback's montage, seen; it has its own pictures, #cbs above) */
  if (mode[0] === "tv") try { sessionStorage.setItem("qmb-cb:" + JOIN.code, "1"); } catch { /* none */ }
  const key = mode[mode.length - 1] || "";
  if (mode[0] === "tv") return <HnWay.Provider value={sktWay}><SktWay.Provider value={sktWay}><TvStage>{many ? <TvMany pub={pub} join={JOIN} host="Nour" sound={snd} />
    : <TvGame pub={pub} onExit={() => {}} onAgain={() => {}} join={JOIN} sound={snd} host={key.startsWith("h.") || key.startsWith("hw.") ? "Nour" : undefined} />}</TvStage></SktWay.Provider></HnWay.Provider>;

  const role = mode[1], noTv = mode[0] === "pn";
  const me = { room: "ABCD", user_id: "me", name: role === "host" ? "Nour" : role === "cap" ? "Rami" : "Maya", team: (role === "host" ? null : 0) as 0 | null,
    role: (role === "cap" ? "captain" : role === "host" ? "host" : "player") as never, avatar: null, joined_at: "" };
  const members = [me, { ...me, user_id: "x1", name: "Karim", role: "player" as never, team: 0 as const }, { ...me, user_id: "x2", name: "Lea", role: "captain" as never, team: 1 as 0 },
    { ...me, user_id: "x3", name: "Joe", role: "player" as never, team: 1 as 0 }];
  const send = () => {};
  /* Fool Me Twice, 3-8 teams: the captain's phone holds the lie it sent (team A's), so its picks leave it out and ask
     who'll fall for it, as in a real game */
  if (many && role === "cap" && pub.fool?.opts && typeof window !== "undefined") { const lie = secret?.typed?.[0]; try { if (lie) localStorage.setItem("qmb.fool.lie.ABCD." + pub.qid, lie); } catch { /* none */ } }
  return (
    <HnWay.Provider value={sktWay}><SktWay.Provider value={sktWay}><NoTv.Provider value={noTv}><OnPhone.Provider value>
      <main className="screen split">
        <div className="side">
          <header className="flex items-center justify-between gap-3">
            <button type="button" className="chip me-chip">{me.team != null && <Mascot kind={0} color={MANY_COLORS[0]} size={26} className="chip-msc" />}<span className="truncate"><bdi>{me.name}</bdi></span></button>
            <span className="eyebrow whitespace-nowrap">ABCD</span>
          </header>
          {many ? <HudMany pub={pub} size="phone" me={me.team} host={role === "host"} /> : <Hud pub={pub} size="phone" me={me.team} />}
          {sideways && <div className="side-slot" ref={setSideSlot} />}
        </div>
        <SideSlot.Provider value={sideways ? sideSlot : null}>
        <div className="main">
          <MyTeam.Provider value={role !== "host" ? (me.team ?? null) : null}>
          {many ? <PhoneMany pub={pub} me={me} code="ABCD" members={members} />
            : role === "host" ? <HostGame pub={pub} secret={secret} send={send} busy={false} />
            : role === "cap" ? <CaptainGame pub={pub} me={me} members={members} code="ABCD" />
            : <PlayerGame pub={pub} me={me} members={members} code="ABCD" />}
          </MyTeam.Provider>
        </div>
        </SideSlot.Provider>
      </main>
    </OnPhone.Provider></NoTv.Provider></SktWay.Provider></HnWay.Provider>
  );
}

/* (2 Dec) the game's own header for the moments drawn here: the 2-team night's (Pub) or the 3-8's (PubMany), at a game's
   result (the Cocktail or Dish's) or the last game's intro */
type HeadTeam = { name: string; color: string; total: number };
const KEYS8 = ["quiz", "flag", "quiz", "map", "quiz", "say", "dish", "quiz"];
function headPub(teams: HeadTeam[], at: "summary" | "intro", r?: { got: number[]; award: number[]; places: number[]; pts: number[] }): Pub | PubMany {
  const k = teams.length;
  if (k === 2) return { screen: at === "summary" ? "dishSummary" : "roundIntro", step: 9, r: 5, N: 6, mode: "host", theme: "Music", teams: teams.map((t) => ({ name: t.name, score: t.total })),
    pips: Array.from({ length: 8 }, (_, i) => ({ kind: i % 2 ? "mini" : "std", state: i < 6 ? "done" : i === 6 ? "now" : "todo" })),
    mini: at === "summary" ? { key: "dish", title: "Guess the Cocktail or Dish", wins: r!.got, pts: r!.award[0], of: 5, leg: 5 } : null,
    summary: at === "summary" ? { wins: r!.got, winner: 0, award: r!.award } : null } as unknown as Pub;
  return { screen: at, step: 9, teams: teams.map((t) => ({ name: t.name, color: t.color, score: t.total })),
    game: at === "summary" ? { key: "dish", title: "Guess the Cocktail or Dish", leg: 5, of: 5, wins: r!.got, pts: r!.pts, index: 6, count: 8, keys: KEYS8 }
      : { key: "quiz", title: "Standard Trivia", leg: 1, of: 5, wins: teams.map(() => 0), pts: teams.map(() => 0), index: 7, count: 8, keys: KEYS8 },
    summary: at === "summary" ? { wins: r!.got, pts: r!.pts, places: r!.places, award: r!.award } : undefined } as unknown as PubMany;
}
/* (3 Dec) Secret Stakes' result for the casino table: three bets a team (2 teams: one Medium bet is 1; 3 to 8: 3), every
   level, won, lost and Easy's 0, two teams tied on the most */
function sktDemo(k: number): StakesTableData {
  const L = (level: string, delta: number, theme = "Music") => ({ theme, level, ok: delta > 0, delta });
  const R2 = [[L("medium", 1), L("hard", -2, "History"), L("expert", 3, "Science")], [L("hard", -2, "Sports"), L("medium", -1, "Movies"), L("easy", 0, "Food & Drink")]];
  const R8 = [[L("hard", 6), L("expert", 9), L("easy", 0)], [L("hard", 6), L("medium", -3), L("easy", 0)], [L("medium", -3), L("hard", -6), L("easy", 0)], [L("expert", 9), L("medium", 3), L("medium", 3)],
    [L("medium", 3), L("medium", -3), L("hard", 6)], [L("medium", 3), L("medium", -3), L("easy", 0)], [L("expert", -9), L("easy", 0), L("easy", 0)], [L("easy", 0), L("easy", 0), L("easy", 0)]];
  const rounds = k === 2 ? R2 : R8.slice(0, k), net = rounds.map((r) => r.reduce((a, x) => a + x.delta, 0)), before = [48, 52, 41, 44, 37, 39, 30, 27];
  return { teams: rounds.map((_, t) => ({ name: t % 2 ? "MMMMMMMMMMMM" : "WWWWWWWWWWWW", color: MANY_COLORS[t], total: (k === 2 ? [20, 12][t] : before[t]) + net[t] })), rounds, net, unit: k === 2 ? 1 : 3, two: k === 2 };
}
function headPubStakes(d: StakesTableData): Pub | PubMany {
  const k = d.teams.length, sk = { round: 3, rounds: 3, unit: d.unit, themes: [], locked: d.teams.map(() => true), sum: { net: d.net, rounds: d.rounds } };
  if (k === 2) return { screen: "stakesSummary", step: 9, r: 5, N: 6, mode: "host", theme: null, teams: d.teams.map((t) => ({ name: t.name, score: t.total })),
    pips: Array.from({ length: 8 }, (_, i) => ({ kind: i % 2 ? "mini" : "std", state: i < 7 ? "done" : "now" })),
    mini: { key: "stakes", title: "Secret Stakes", wins: [0, 0], pts: 0, of: 3, leg: 3 }, summary: { wins: [0, 0], winner: null, award: [0, 0] }, stakes: sk } as unknown as Pub;
  return { screen: "summary", step: 9, teams: d.teams.map((t) => ({ name: t.name, color: t.color, score: t.total })),
    game: { key: "stakes", title: "Secret Stakes", leg: 3, of: 3, wins: d.teams.map(() => 0), pts: d.teams.map(() => 0), index: 7, count: 8, keys: KEYS8 },
    summary: { wins: d.teams.map(() => 0), pts: d.teams.map(() => 0), places: d.teams.map(() => 1), award: d.teams.map(() => 0), noAward: true }, stakes: sk } as unknown as PubMany;
}
/* (3 Dec) Guess the Flag's result for medal night: 2 teams, the flags each got (Team B's win; :tie, tied); 3 to 8, each
   team's points, two teams tied for 2nd, paid by place */
function fgsDemo(k: number, tie = false): FlagNightData {
  if (k === 2) {
    const num = tie ? [3, 3] : [2, 4], places = tie ? [1, 1] : [2, 1], award = tie ? [2, 2] : [0, 2];
    return { teams: [0, 1].map((t) => ({ name: t % 2 ? "MMMMMMMMMMMM" : "WWWWWWWWWWWW", color: MANY_COLORS[t], total: [18, 21][t] + award[t] })), num, places, award, two: true };
  }
  const P = [7, 5, 5, 4, 3, 2, 1, 0].slice(0, k), places = P.map((v) => 1 + P.filter((x) => x > v).length), award = places.map((p) => PLACE_PTS[p - 1] ?? 0);
  const before = [48, 52, 41, 44, 37, 39, 30, 27];
  return { teams: P.map((_, t) => ({ name: t % 2 ? "MMMMMMMMMMMM" : "WWWWWWWWWWWW", color: MANY_COLORS[t], total: before[t] + award[t] })), num: P, places, award, two: false };
}
/* (3 Dec) What Do You See?'s result for the gallery: the pictures each team got (real ones; Team A's last, a dark canvas) */
const SEE_PICS = ["002367469d091fc5", "00622e90b30c21c0", "00e2eb0c418cf6e1", "011c533af245cdfe", "015917236e248cca", "017d319c16b57e50", "0276f11b24db07d1", "02ea45900b92ff09",
  "03253e48abbc1623", "0336bd1678118ce1", "052dcb089a7629ae", "05ccbba31287e075", "073fbfae98082e60", "07bcf54e4361f6a6", "0837aeb9b9d63e3d"];
function glsDemo(k: number, tie = false): GalleryNightData {
  const f = fgsDemo(k, tie), wins = k === 2 ? f.num : [4, 3, 3, 2, 2, 1, 1, 0].slice(0, k);
  let n = 0;
  const got = wins.map((w, t) => Array.from({ length: w }, (_, i) => (t === 0 && i === w - 1 ? "" : SEE_PICS[n++ % SEE_PICS.length])).filter(Boolean));
  return { ...f, got, frames: wins.slice() };
}
/* (4 Dec) Guess the Map's result for the expedition map: three maps; 2 teams, 1 and 3 right (tied: 2 each); 3 to 8, every
   count from 0 to 3, the places by the points (the faster right answers first) */
function exsDemo(k: number, tie = false): MapNightData {
  if (k === 2) {
    const got = tie ? [2, 2] : [1, 3], places = tie ? [1, 1] : [2, 1], award = tie ? [2, 2] : [0, 2];
    return { teams: [0, 1].map((t) => ({ name: t % 2 ? "MMMMMMMMMMMM" : "WWWWWWWWWWWW", color: MANY_COLORS[t], total: [18, 21][t] + award[t] })), got, of: 3, places, award, two: true };
  }
  const got = [3, 2, 3, 1, 2, 0, 1, 2].slice(0, k), pts = [17, 12, 15, 6, 10, 0, 5, 9].slice(0, k), places = pts.map((v) => 1 + pts.filter((x) => x > v).length), award = places.map((p) => PLACE_PTS[p - 1] ?? 0);
  const before = [48, 52, 41, 44, 37, 39, 30, 27];
  return { teams: got.map((_, t) => ({ name: t % 2 ? "MMMMMMMMMMMM" : "WWWWWWWWWWWW", color: MANY_COLORS[t], total: before[t] + award[t] })), got, of: 3, places, award, two: false };
}
function headPubMap(d: MapNightData): Pub | PubMany {
  const k = d.teams.length;
  if (k === 2) return { screen: "mapSummary", step: 9, r: 5, N: 6, mode: "host", theme: null, teams: d.teams.map((t) => ({ name: t.name, score: t.total })),
    pips: Array.from({ length: 8 }, (_, i) => ({ kind: i % 2 ? "mini" : "std", state: i < 7 ? "done" : "now" })),
    mini: { key: "map", title: "Guess the Map", wins: d.got, pts: 2, of: 3, leg: 3 },
    summary: { wins: d.got, winner: d.places[0] === d.places[1] ? null : d.places[0] === 1 ? 0 : 1, needsHost: false, note: "", award: d.award } } as unknown as Pub;
  return { screen: "summary", step: 9, teams: d.teams.map((t) => ({ name: t.name, color: t.color, score: t.total })),
    game: { key: "map", title: "Guess the Map", leg: 3, of: 3, wins: d.got, pts: d.got, index: 3, count: 8, keys: KEYS8 },
    summary: { wins: d.got, pts: d.got, places: d.places, award: d.award } } as unknown as PubMany;
}
/* (4 Dec) Don't Say the Same as Me's result for the fortune teller's tent: six questions (a tie-break: eight); each team's
   answers, long ones among them, scored or not; 2 teams 2 and 4 (tied: 3 each); 3 to 8, the places by the count */
const FT_WORDS = ["Leonardo DiCaprio", "Kilimanjaro", "Pineapple", "The Great Gatsby", "Saxophone", "Marie Curie", "Wolf", "Antarctica", "Rhubarb crumble", "Usain Bolt", "Cappuccino", "Mercury"];
function ftsDemo(k: number, tie = false, long = false): FortuneData {
  const n = long ? 8 : 6;
  const oks2 = tie ? [[1, 0, 1, 0, 1, 0, 1, 0], [0, 1, 1, 0, 0, 1, 0, 1]] : [[0, 1, 0, 0, 1, 0, 1, 0], [1, 1, 0, 1, 1, 0, 1, 1]];
  const ok8 = [[1, 1, 0, 1, 1, 0, 1, 1], [1, 0, 0, 1, 0, 1, 0, 0], [1, 1, 1, 0, 1, 1, 0, 1], [0, 0, 1, 0, 0, 0, 1, 0], [0, 1, 0, 1, 1, 0, 0, 1], [0, 0, 0, 0, 0, 0, 0, 0], [1, 0, 0, 0, 1, 0, 1, 0], [0, 1, 1, 1, 0, 1, 0, 0]];
  const oks = (k === 2 ? oks2 : ok8.slice(0, k)).map((r) => r.slice(0, n));
  const words = oks.map((r, t) => r.map((o, q) => ({ w: FT_WORDS[(q * 3 + t * 5) % FT_WORDS.length], ok: !!o })));
  const wins = oks.map((r) => r.filter(Boolean).length), places = wins.map((v) => 1 + wins.filter((x) => x > v).length);
  const award = k === 2 ? (places[0] === places[1] ? [0, 0] : places.map((p) => (p === 1 ? 2 : 0))) : places.map((p, t) => (wins[t] === 0 ? 0 : PLACE_PTS[p - 1] ?? 0));
  const before = [48, 52, 41, 44, 37, 39, 30, 27];
  return { teams: oks.map((_, t) => ({ name: t % 2 ? "MMMMMMMMMMMM" : "WWWWWWWWWWWW", color: MANY_COLORS[t], total: before[t] + award[t] })), words, places, award, two: k === 2 };
}
function headPubSay(d: FortuneData): Pub | PubMany {
  const k = d.teams.length, wins = d.words.map((L) => L.filter((x) => x.ok).length);
  if (k === 2) return { screen: "saySummary", step: 9, r: 5, N: 6, mode: "host", theme: null, teams: d.teams.map((t) => ({ name: t.name, score: t.total })),
    pips: Array.from({ length: 8 }, (_, i) => ({ kind: i % 2 ? "mini" : "std", state: i < 7 ? "done" : "now" })),
    mini: { key: "saysame", title: "Don't Say the Same as Me", wins, pts: 2, of: 6, leg: 6 },
    summary: { wins, winner: d.places[0] === d.places[1] ? null : d.places[0] === 1 ? 0 : 1, needsHost: false, note: "", award: d.award, words: d.words } } as unknown as Pub;
  return { screen: "summary", step: 9, teams: d.teams.map((t) => ({ name: t.name, color: t.color, score: t.total })),
    game: { key: "say", title: "Don't Say the Same as Me", leg: 6, of: 6, wins, pts: wins, index: 3, count: 8, keys: KEYS8 },
    summary: { wins, pts: wins, places: d.places, award: d.award, words: d.words } } as unknown as PubMany;
}
/* (3 Dec) Fool Me Twice's result for the interrogation room: five facts (2 teams) or four, each team's points fact by fact */
function irsDemo(k: number, tie = false): InterrogationData {
  const per2 = tie ? [[1, 0], [0, 2], [2, 1], [0, 1], [1, 0]] : [[1, 0], [0, 2], [0, 1], [2, 1], [0, 2]];
  const per8 = [[2, 0, 1, 0, 1, 0, 0, 1], [1, 2, 0, 1, 0, 2, 0, 0], [0, 1, 2, 2, 0, 0, 1, 0], [2, 1, 0, 0, 1, 0, 0, 1]];
  const per = k === 2 ? per2 : per8.map((r) => r.slice(0, k));
  const tally: number[][] = []; per.forEach((r, i) => tally.push(r.map((v, t) => (i ? tally[i - 1][t] : 0) + v)));
  const fin = tally[tally.length - 1], places = fin.map((v) => 1 + fin.filter((x) => x > v).length);
  const award = k === 2 ? places.map((p) => (tie ? 2 : p === 1 ? 2 : 0)) : places.map((p) => PLACE_PTS[p - 1] ?? 0), before = k === 2 ? [18, 21] : [48, 52, 41, 44, 37, 39, 30, 27];
  const pick = (a: number[]) => Array.from({ length: k }, (_, t) => a[t % a.length]);
  const sum = { tally, truths: pick([3, 2, 4, 1, 2, 3, 1, 0]), fooled: pick([2, 3, 1, 2, 0, 1, 2, 1]), falls: pick([1, 2, 3, 0, 2, 1, 4, 2]), called: pick([1, 0, 2, 1, 0, 1, 0, 1]) };
  return { teams: fin.map((_, t) => ({ name: t % 2 ? "MMMMMMMMMMMM" : "WWWWWWWWWWWW", color: MANY_COLORS[t], total: before[t] + award[t] })), sum, places, award, two: k === 2 };
}
function headPubFool(d: InterrogationData): Pub | PubMany {
  const k = d.teams.length, fin = d.sum.tally[d.sum.tally.length - 1];
  if (k === 2) return { screen: "foolSummary", step: 9, r: 5, N: 6, mode: "host", theme: null, teams: d.teams.map((t) => ({ name: t.name, score: t.total })),
    pips: Array.from({ length: 8 }, (_, i) => ({ kind: i % 2 ? "mini" : "std", state: i < 7 ? "done" : "now" })),
    mini: { key: "fool", title: "Fool Me Twice", wins: fin, pts: 2, of: 5, leg: 5 },
    summary: { wins: fin, winner: d.places[0] === d.places[1] ? null : d.places[0] === 1 ? 0 : 1, needsHost: false, note: "", award: d.award, fool: d.sum } } as unknown as Pub;
  return { screen: "summary", step: 9, teams: d.teams.map((t) => ({ name: t.name, color: t.color, score: t.total })),
    game: { key: "fool", title: "Fool Me Twice", leg: 4, of: 4, wins: fin, pts: fin, index: 3, count: 8, keys: KEYS8 },
    summary: { wins: fin, pts: fin, places: d.places, award: d.award, fool: d.sum } } as unknown as PubMany;
}
function headPubFlag(d: FlagNightData, key: "flag" | "airport" | "see" | "pin" | "closest" = "flag", got?: string[][]): Pub | PubMany {
  const title = key === "flag" ? "Guess the Flag" : key === "airport" ? "Guess the Airport" : key === "pin" ? "Drop the Pin" : key === "closest" ? "Closest To Wins" : "What Do You See?";
  const k = d.teams.length;
  if (k === 2) return { screen: key === "closest" ? "miniSummary" : key + "Summary", step: 9, r: 5, N: 6, mode: "host", theme: null, teams: d.teams.map((t) => ({ name: t.name, score: t.total })),
    pips: Array.from({ length: 8 }, (_, i) => ({ kind: i % 2 ? "mini" : "std", state: i < 7 ? "done" : "now" })),
    mini: { key, title, wins: d.num, pts: 2, of: 6, leg: 6 },
    summary: { wins: d.num, winner: d.places[0] === d.places[1] ? null : d.places[0] === 1 ? 0 : 1, needsHost: false, note: "", award: d.award, got } } as unknown as Pub;
  return { screen: "summary", step: 9, teams: d.teams.map((t) => ({ name: t.name, color: t.color, score: t.total })),
    game: { key, title, leg: 6, of: 6, wins: d.num, pts: d.num, index: 3, count: 8, keys: KEYS8 },
    summary: { wins: d.num, pts: d.num, places: d.places, award: d.award, got } } as unknown as PubMany;
}
/* (3 Dec) Russian Roulette's result for High Noon: three spins a team, every kind of shot (a can's 2 and 3, a miss, the
   bullet's +5 and its backfire, −3); 2 teams: a winner; 3 to 8: two teams tied for a place, and a tie-breaker's spins
   (five shots) with 8 */
function rrsDemo(k: number): HighNoonData {
  const S2 = [[3, 5, 0], [2, -3, 3]];
  const S8 = [[3, 5, 0, 2, 3], [2, 2, 3, 2, 0], [5, 0, 2], [-3, 3, 3], [0, 0, 2], [3, 0, -3], [0, 0, 0], [2, 3, 0]];
  const spins = k === 2 ? S2 : k === 8 ? S8 : S8.slice(0, k).map((r) => r.slice(0, 3));
  const pts = spins.map((r) => r.reduce((a, b) => a + b, 0));
  const places = pts.map((p) => 1 + pts.filter((q) => q > p).length), pay = [0, 6, 4, 2];
  const award = k === 2 ? places.map((p) => (p === 1 ? 3 : 0)) : places.map((p) => pay[p] ?? 0), before = k === 2 ? [17, 20] : [48, 52, 41, 44, 37, 39, 30, 27];
  return { teams: spins.map((_, t) => ({ name: t % 2 ? "MMMMMMMMMMMM" : "WWWWWWWWWWWW", color: MANY_COLORS[t], total: before[t] + award[t] })), spins, pts, places, award, two: k === 2 };
}
function headPubRoulette(d: HighNoonData): Pub | PubMany {
  const k = d.teams.length;
  if (k === 2) return { screen: "rouletteSummary", step: 9, r: 5, N: 6, mode: "host", theme: null, teams: d.teams.map((t) => ({ name: t.name, score: t.total })),
    pips: Array.from({ length: 8 }, (_, i) => ({ kind: i % 2 ? "mini" : "std", state: i < 7 ? "done" : "now" })),
    mini: { key: "roulette", title: "Russian Roulette", wins: d.pts, pts: 3, of: 3, leg: 3 }, summary: { wins: d.pts, winner: d.places[0] === 1 ? 0 : 1, award: d.award, spins: d.spins } } as unknown as Pub;
  return { screen: "summary", step: 9, teams: d.teams.map((t) => ({ name: t.name, color: t.color, score: t.total })),
    game: { key: "roulette", title: "Russian Roulette", leg: 3, of: 3, wins: d.pts, pts: d.pts, index: 7, count: 8, keys: KEYS8 },
    summary: { wins: d.pts, pts: d.pts, places: d.places, award: d.award, spins: d.spins } } as unknown as PubMany;
}
/* (3 Dec) Standard Trivia's result for the game-show studio: 2 teams, a round's score (3 to 1); 3 to 8, its rounds'
   result, two teams tied for second and two on 0 */
function headPubQuiz(k: number): Pub | PubMany {
  const name = (t: number) => (t % 2 ? "MMMMMMMMMMMM" : "WWWWWWWWWWWW");
  if (k === 2) return { screen: "roundScore", step: 9, r: 1, N: 6, mode: "host", theme: null, teams: [{ name: name(0), score: 14 }, { name: name(1), score: 9 }], roundPts: [3, 1],
    pips: Array.from({ length: 8 }, (_, i) => ({ kind: i % 2 ? "mini" : "std", state: i < 3 ? "done" : i === 3 ? "now" : "next" })) } as unknown as Pub;
  const pts = [5, 4, 4, 3, 2, 2, 0, 0].slice(0, k), places = [1, 2, 2, 4, 5, 5, 7, 7].slice(0, k), award = [10, 7, 7, 5, 3, 3, 0, 0].slice(0, k), before = [48, 52, 41, 44, 37, 39, 30, 27];
  return { screen: "summary", step: 9, teams: pts.map((_, t) => ({ name: name(t), color: MANY_COLORS[t], score: before[t] + award[t] })),
    game: { key: "quiz", title: "Rounds 1 and 2", leg: 5, of: 5, wins: pts, pts, index: 1, count: 8, keys: KEYS8 },
    summary: { wins: pts, pts, places, award } } as unknown as PubMany;
}
/* (3 Dec) Majority Rules' result for election night: every share from all to none, two teams tied (2nd), the longest
   names in the game's line */
function mjsDemo(k: number): ElectionData {
  const sh8 = [0.85, 0.7, 0.7, 0.55, 0.45, 0.3, 0.15, 0], pl8 = [1, 2, 2, 4, 5, 6, 7, 8], aw8 = [10, 8, 8, 5, 4, 3, 3, 3], before = [48, 52, 41, 44, 37, 39, 30, 27];
  const shares = k === 2 ? [0.65, 0.4] : sh8.slice(0, k), places = k === 2 ? [1, 2] : pl8.slice(0, k), award = k === 2 ? [5, 0] : aw8.slice(0, k);
  return { title: "Majority Rules", teams: shares.map((_, t) => ({ name: t % 2 ? "MMMMMMMMMMMM" : "WWWWWWWWWWWW", color: MANY_COLORS[t], total: (k === 2 ? [20, 12][t] : before[t]) + award[t] })),
    shares, places, award, two: k === 2, line: "Most right: Maximilianoo, Christopherr & Alexandraaa, 9 of 10. Least right: Bartholomeww 2 of 10." };
}
function headPubElection(d: ElectionData): Pub | PubMany {
  const k = d.teams.length, pc = d.shares.map((x) => Math.round(x * 100));
  if (k === 2) return { screen: "majoritySummary", step: 9, r: 5, N: 6, mode: "host", theme: null, teams: d.teams.map((t) => ({ name: t.name, score: t.total })),
    pips: Array.from({ length: 8 }, (_, i) => ({ kind: i % 2 ? "mini" : "std", state: i < 7 ? "done" : "now" })),
    mini: { key: "majority", title: "Majority Rules", wins: pc, pct: true, pts: 5, of: 10, leg: 10 }, summary: { wins: pc, winner: 0, award: d.award, who: d.line } } as unknown as Pub;
  return { screen: "summary", step: 9, teams: d.teams.map((t) => ({ name: t.name, color: t.color, score: t.total })),
    game: { key: "majority", title: "Majority Rules", leg: 10, of: 10, wins: pc, pts: pc, shares: d.shares, index: 7, count: 8, keys: KEYS8 },
    summary: { wins: pc, pts: pc, shares: d.shares, places: d.places, award: d.award, line: d.line } } as unknown as PubMany;
}
/* a phone with no TV, its own header on top as in a game (your name, the room, the scores bar; held sideways, the column on
   the left), the moment over the rest */
function PhoneHead({ pub, children }: { pub: Pub | PubMany; children: React.ReactNode }) {
  const many = !("r" in pub), held = typeof location !== "undefined" && location.hash.endsWith(":held");
  /* (held: once the scene has played, as in a game) */
  const [late, setLate] = useState(false);
  useEffect(() => { if (!held) return; const t = setTimeout(() => setLate(true), 10500); return () => clearTimeout(t); }, [held]);
  useHeldRoom(late);
  return (
    <NoTv.Provider value><OnPhone.Provider value><MyTeam.Provider value={0}>
      <main className="screen split">
        <div className="side">
          <header className="flex items-center justify-between gap-3">
            <button type="button" className="chip me-chip"><Mascot kind={0} color={MANY_COLORS[0]} size={26} className="chip-msc" /><span className="truncate"><bdi>Maximilianoo</bdi></span></button>
            <span className="eyebrow whitespace-nowrap">ABCD</span>
          </header>
          {many ? <HudMany pub={pub as PubMany} size="phone" me={0} /> : <Hud pub={pub as Pub} size="phone" me={0} />}
        </div>
        <div className="main">{children}
          {/* (":held" at the end: the scene held after it plays, with the real reaction taps and a Next, as in a game) */}
          {late && <><GameEndReact on k="fx" code="ABCD" name="Maximilianoo" /><button type="button" className="btn btn-gold btn-lg btn-block mt-auto dock">Next</button></>}</div>
      </main>
    </MyTeam.Provider></OnPhone.Provider></NoTv.Provider>);
}

