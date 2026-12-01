"use client";
/* The lobby, while players join and teams form (1 Dec, the owner): the lobby music, and now and then one of the MC's
   lobby lines (data/voice/mc-lines.json: "Choose your team wisely…"), about one every 40 seconds once someone has
   joined. "Don't forget to choose your team name" only while a team still has its first name (Team A…); "Captains,
   be ready" once every team has a captain. Where the game's sounds play (the TV; with no TV, the phone that will run
   the game). Renders nothing. */
import { useEffect, useRef } from "react";
import { nextMc } from "@/lib/mcLines";
import { mcPlay, musicPlay, musicStop } from "@/lib/mcVoice";

export function LobbyAudio({ on, players, firstNames, allCaptains }: { on: boolean; players: number; firstNames: boolean; allCaptains: boolean }) {
  const said = useRef<string[]>([]), live = useRef({ players, firstNames, allCaptains });
  live.current = { players, firstNames, allCaptains };
  useEffect(() => {
    if (!on) return;
    musicPlay("lobby");
    let n = 0;
    const say = () => {
      const L = live.current; if (!L.players) return;
      const pool = L.allCaptains && n % 3 === 2 ? "lobbyCaptains" : L.firstNames && n % 3 === 1 ? "lobbyName" : "lobby";
      const id = nextMc(pool, () => said.current, Math.random) ?? nextMc("lobby", () => said.current, Math.random);
      if (id) mcPlay([id], 0); n++;
    };
    const first = setTimeout(say, 9000), t = setInterval(say, 40000);
    return () => { clearTimeout(first); clearInterval(t); musicStop("lobby"); };
  }, [on]);
  return null;
}
