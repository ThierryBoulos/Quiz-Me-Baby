"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ensureSession, rpc } from "@/lib/supabase";
import { seedRoom } from "@/lib/room";
import { BUILD } from "@/lib/build";
import { friendly } from "@/lib/errors";
import { MqStage, SLOGAN, Sign, useLights } from "@/components/Marquee";

/* HOME — the marquee (the owner, 1 Nov): the name lit up on a theatre sign with the slogan on its letter
   board, Create game and Join a game saying what they do, How to play and Settings as quiet links, the colophon.
   Create game turns this device into the TV and opens a room; whether it's hosted
   or not sorts itself out from who joins. */
export default function Home() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  /* the opening music (1 Dec, the owner): on a TV or a laptop (the screen that will run the game), not on the phones
     coming to join; it starts with the first tap or key, as browsers want, and goes when the page does */
  /* (no music on the home screen: the owner, 2 Dec; its music is the lobby's now) */
  /* opening a room quicker (the owner, 2 Dec: 3 to 4 s): the sign-in and the TV page's code are fetched while the home
     screen is up, not after the tap */
  useEffect(() => { void ensureSession().catch(() => {}); router.prefetch("/tv/WARM"); }, [router]);

  async function play() {
    setBusy(true); setErr(null);
    try {
      const me = await ensureSession();
      const c = await rpc<string>("qmb_create_room");
      seedRoom(c, me);
      router.push("/tv/" + c);
    } catch (e) {
      setErr(friendly(e));
      setBusy(false);
    }
  }

  const lights = useLights(150);
  return (
    <main className={"mq mq-home" + lights}>
      <MqStage floor />
      <h1 className="sr-only">Quiz Me Baby: quiz night done right</h1>
      <Sign slogan={SLOGAN} neon className="mq-hero">Quiz Me<br className="mq-br" /><span className="mq-sp"> </span>Baby!</Sign>
      <div className="mq-menu mq-rise">
        <button className="btn btn-gold btn-lg btn-block btn-two shine" disabled={busy} onClick={play}>
          {busy ? "Opening the room…" : <>Create game<small>This screen becomes the TV</small></>}</button>
        <Link className="btn btn-lg btn-block btn-two" href="/join">Join a game<small>Got a code? Play on your phone</small></Link>
        {err && <p className="field-error text-center" role="alert">Couldn&rsquo;t open a room. {err}</p>}
      </div>
      <div className="mq-foot mq-rise">
        <div className="mq-links"><Link href="/how-to-play"><span>How to play</span></Link><Link href="/settings"><span>Settings</span></Link></div>
        <p className="colophon">
          {/* (1 Dec, the owner: no "Built by", no build code) */}
          {BUILD.author} <span className="sep">·</span> © {BUILD.year} <span className="sep">·</span> {BUILD.date}
        </p>
      </div>
    </main>
  );
}
