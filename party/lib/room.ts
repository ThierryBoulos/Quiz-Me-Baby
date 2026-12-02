"use client";
import { hearPubLine, pubCount } from "./liveLines";
import { useEffect, useRef, useState, useCallback } from "react";
import { joinLive, note, sb } from "./supabase";

export type Role = "player" | "captain" | "host";
export type Member = { room: string; user_id: string; name: string; team: 0 | 1 | null; role: Role; avatar: string | null; joined_at: string };
export type RoomState = { teamNames?: string[]; [k: string]: unknown };
export type Room = { code: string; tv_id: string; status: "lobby" | "playing" | "done"; mode: "classic" | "host" | "nohost" | "many" | null; state: RoomState; version: number };

export const CODE_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
export const cleanCode = (s: string) => s.toUpperCase().split("").filter((c) => CODE_ALPHABET.includes(c)).join("").slice(0, 4);
/* names always start with a capital ("sanofi" shows as "Sanofi") */
/* a team's name: 12 characters at most, every setup (28 Nov, the owner: two fewer than the 14 it was, so names fit
   better across the screens) */
export const TEAM_MAX = 12;
/* (2 Dec, the owner: only a word typed all in capitals is fixed, players and teams: "NOUR" shows as "Nour", "TEAM
   SPIRIT" as "Team Spirit"; "LeBron", "McKenzie" and short ones like "DJ" or "AJ" stay as typed) */
const unshout = (s: string) => s.replace(/\p{L}{3,}/gu, (w) => (w === w.toUpperCase() && w !== w.toLowerCase() ? w.charAt(0) + w.slice(1).toLowerCase() : w));
export const cap1 = (s: string) => { if (!s) return s; const t = unshout(s); return t.charAt(0).toUpperCase() + t.slice(1); };
export const teamName = (room: Room | null, t: number) => cap1(((room?.state?.teamNames as string[] | undefined) || [])[t] || "Team " + "ABCDEFGH"[t]);

/* The room and its line-up, kept live: Supabase pushes every change and the
   phone uses what the push carries. A poll sits underneath as a safety net:
   every 25 s while the live connection is up, every 3 s while it's down, and
   not at all while the screen is off (it catches up the moment it's back).
   A feed that looks up but brings nothing (a read finds a newer view than any
   push did, and none follows) is joined again, with the 3 s poll meanwhile. */
const POLL_LIVE = 25000, POLL_DOWN = 3000;
/* the room just created on this device: the TV page shows its lobby at once, without waiting for its first read (the
   owner, 2 Dec: opening a room took 3 to 4 s); the read that follows replaces it */
const SEED = "qmb.newroom";
export function seedRoom(code: string, tv: string) { try { sessionStorage.setItem(SEED, JSON.stringify({ code, tv, at: Date.now() })); } catch { /* fine */ } }
function seeded(code: string): Room | null {
  try {
    const s = JSON.parse(sessionStorage.getItem(SEED) || "null");
    if (!s || s.code !== code || Date.now() - s.at > 60000) return null;
    return { code, tv_id: s.tv, status: "lobby", mode: null, state: {}, version: 0 };
  } catch { return null; }
}
export function useRoom(code: string) {
  const [room, setRoom] = useState<Room | null>(() => (typeof window === "undefined" ? null : seeded(code)));
  const [members, setMembers] = useState<Member[]>([]);
  const [missing, setMissing] = useState(false);
  const alive = useRef(true);

  /* The TV stamps every write it makes (state.pubAt, and each view's pub.at); a slower poll answer
     that arrives after a newer push never rolls the screen back. By pubAt, not pub.at: Play again
     takes the view away (back to the lobby), and a room with no view read as older than the final
     screen, so the phones stayed on it (21 Oct: "The TV hasn't answered"). */
  const stamp = (r: Room | null) => { const st = r?.state as { pubAt?: number; pub?: { at?: number } } | undefined; return st?.pubAt ?? st?.pub?.at ?? 0; };
  const takeRoom = useCallback((r: Room | null) => setRoom((cur) => (r && cur && stamp(r) < stamp(cur) ? cur : r)), []);
  const pushed = useRef(0);                            // the newest view a push brought
  const onRead = useRef<(r: Room | null) => void>(() => {});
  const pullMembers = useCallback(async () => {
    const m = await sb().from("members").select("*").eq("room", code).order("joined_at");
    if (alive.current && !m.error) setMembers(((m.data || []) as Member[]).map((x) => ({ ...x, name: cap1(x.name) })));
  }, [code]);
  const pull = useCallback(async () => {
    const [r] = await Promise.all([sb().from("rooms").select("*").eq("code", code).maybeSingle(), pullMembers()]);
    if (!alive.current) return;
    if (!r.error) { takeRoom(r.data as Room | null); setMissing(!r.data); onRead.current(r.data as Room | null); }
  }, [code, pullMembers, takeRoom]);

  useEffect(() => {
    alive.current = true;
    void pull();
    let live = false, last = Date.now(), quietUntil = 0;
    const open = () => joinLive(() => sb()
      .channel("room:" + code)
      /* the push carries the new row: use it straight away (no second trip to the server) */
      .on("postgres_changes", { event: "*", schema: "public", table: "rooms", filter: "code=eq." + code }, (e) => {
        const n = e.new as Room | undefined;
        if (n && n.code === code && n.state) { pubCount.note(String(stamp(n)), "db"); pushed.current = Math.max(pushed.current, stamp(n)); takeRoom(n); setMissing(false); } else void pull();
      })
      /* someone joined, moved, became captain or left: apply that one row, not the whole list again */
      .on("postgres_changes", { event: "*", schema: "public", table: "members", filter: "room=eq." + code }, (e) => {
        const n = e.new as Member | undefined, o = e.old as Partial<Member> | undefined;
        if (e.eventType === "DELETE" && o?.user_id) setMembers((cur) => cur.filter((m) => m.user_id !== o.user_id));
        else if (n?.user_id) setMembers((cur) => {
          const row = { ...n, name: cap1(n.name) }, i = cur.findIndex((m) => m.user_id === n.user_id);
          const next = i < 0 ? [...cur, row] : cur.map((m, k) => (k === i ? row : m));
          return next.sort((a, b) => (a.joined_at < b.joined_at ? -1 : a.joined_at > b.joined_at ? 1 : 0));
        });
        else void pullMembers();
      })
      .subscribe((status) => {
        const was = live;
        live = status === "SUBSCRIBED";
        if (live && !was) void pull();                  // (re)connected: catch up on anything missed meanwhile
      }));
    let close = open();
    /* the TV's screens on the room's live line too (lib/liveLines.ts): a newer one is shown at once, the database's
       copy of it is then nothing new; everything else in the room (status, players) still comes from the database */
    const closeLine = hearPubLine(code, (pub, at) => {
      pubCount.note(String(at), "line");
      setRoom((cur) => (!cur || at <= stamp(cur) ? cur : { ...cur, state: { ...(cur.state || {}), pub, pubAt: at } }));
    });
    /* a read that found a newer view than any push: if no push brings it in the next moment, the feed is quiet */
    onRead.current = (r) => {
      const s = stamp(r);
      if (!live || !s || s <= pushed.current) return;
      setTimeout(() => { if (alive.current && pushed.current < s && Date.now() > quietUntil) { quietUntil = Date.now() + 60000; live = false; close(); close = open(); } }, 2500);
    };
    const tick = setInterval(() => {
      if (document.visibilityState !== "visible") return;
      if (Date.now() - last >= (live && Date.now() > quietUntil ? POLL_LIVE : POLL_DOWN)) { last = Date.now(); void pull(); }
    }, 1000);
    const wake = () => { if (document.visibilityState === "visible") { last = Date.now(); void pull(); } };
    document.addEventListener("visibilitychange", wake);
    return () => { alive.current = false; onRead.current = () => {}; clearInterval(tick); document.removeEventListener("visibilitychange", wake); close(); closeLine(); };
  }, [code, pull, pullMembers, takeRoom]);

  return { room, members, missing, refresh: pull };
}

/* "I'm here": while its page is open and on screen, each phone is present on the
   room's realtime channel (Supabase presence, nothing written anywhere), so the TV
   can tell a captain who has gone (phone off, page closed) from one who is just
   slow. Out of sight, it steps off; back on screen, it steps on again. Only when
   that channel is down does the phone fall back to the old way: a note in the
   action log every 15 seconds. Nobody is ever removed for it; a captain who's been
   gone a minute hands the armband to a teammate who's still here. A fresh page
   says "hello" in the log (a reload: they're back). */
export type AwayMeta = { away?: { qid?: string } | null; back?: { qid?: string; ms: number } | null };
export const presenceChannel = (code: string) => "here:" + code;
/* listen: this phone also runs the game (no TV): its channel keeps the list of who's here, for the game to read */
export function usePresence(code: string, me: string | null, listen = false) {
  useEffect(() => {
    if (!me) return;
    note(code, { hello: 1 });
    let live = false;
    /* (enabled: 2 Dec. Without it the realtime server drops this phone's track() unless the channel also listens for
       presence, which only the phone running a no-TV game does: the TV then heard nobody, every captain looked away
       and, with 3 to 8 teams, the night said the host had gone quiet 20 seconds into any quiet stretch) */
    const ch = sb().channel(presenceChannel(code), { config: { presence: { key: me, enabled: true } } });
    if (listen) ch.on("presence", { event: "sync" }, () => {});
    const show = () => {
      if (!live) return;
      if (document.visibilityState === "visible") void ch.track({ on: 1 }).catch(() => {});
      else void ch.untrack().catch(() => {});
    };
    ch.subscribe((status) => { live = status === "SUBSCRIBED"; show(); });
    const beat = () => { if (document.visibilityState === "visible" && !live) note(code, { here: 1 }); };
    const t = setInterval(beat, 15000);
    document.addEventListener("visibilitychange", show);
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", show); void sb().removeChannel(ch); };
  }, [code, me, listen]);
  return useCallback((m: AwayMeta) => note(code, m as Record<string, unknown>), [code]);
}

/* Leaving the game screen during a question (another app, another tab, a
   search) is reported to the TV, which flags it for the room and the host.
   Not during Call a Friend for your own team: that one is allowed. */
export function useAwayWatch(report: (m: AwayMeta) => void, live: boolean, qid?: string) {
  const now = useRef({ live, qid });
  now.current = { live, qid };
  useEffect(() => {
    let since = 0, q: string | undefined;
    const vis = () => {
      if (document.visibilityState === "hidden") {
        if (now.current.live && !since) { since = Date.now(); q = now.current.qid; report({ away: { qid: q } }); }
      } else if (since) {
        report({ back: { qid: q, ms: Date.now() - since } }); since = 0;
      }
    };
    document.addEventListener("visibilitychange", vis);
    return () => document.removeEventListener("visibilitychange", vis);
  }, [report]);
}

/* who starts the game: the host, or with no host Team A's captain */
export function starter(members: Member[]): Member | null {
  return members.find((m) => m.role === "host") || members.find((m) => m.role === "captain" && m.team === 0) || null;
}
/* the game can start once both teams have a captain; with no host the app
   checks the answers */
export function readyToStart(members: Member[]) {
  return [0, 1].every((t) => members.some((m) => m.team === t && m.role === "captain"));
}
export function notReadyWhy(members: Member[]) {
  if (![0, 1].every((t) => members.some((m) => m.team === t && m.role === "captain"))) return "Each team needs a captain first.";
  return "";
}
