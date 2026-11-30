/* THE LOSERS PICK (30 Nov, the owner: "light testing", once after it's built, not in every full sweep): a few whole
   2-team nights with the losers pick, with a host, with none, with no TV; each must end, with as many picks as Setup
   asked for.   node sim/losers.mjs [--trace] */
import { bundleNight } from "./bundle.mjs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
const here = dirname(fileURLToPath(import.meta.url)), out = join(here, ".out/night.mjs");
await bundleNight(out);
const NIGHTS = [
  { seed: 501, minis: [], losers: { games: 6, rounds: 3 } },
  { seed: 502, minis: [], losers: { games: 5, rounds: 2 }, host: true },
  { seed: 503, minis: [], losers: { games: 13, rounds: 0 }, phone: true },
  { seed: 504, minis: [], losers: { games: 0, rounds: 4 }, host: true, phone: true },
];
let bad = 0;
for (const n of NIGHTS) {
  const night = (await import(pathToFileURL(out).href + "?n=" + n.seed)).night;
  const r = await night({ ...n, rounds: 1 });
  const picks = r.trace.filter((l) => / losersPicked \|/.test(l)).length, want = n.losers.games + n.losers.rounds;
  const ok = (r.outcome === "final" || r.outcome === "sudden-cap") && picks === want;
  if (!ok) bad++;
  console.log(`losers night ${n.seed} (${n.host ? "host" : "no host"}${n.phone ? ", no TV" : ""}, ${n.losers.games} games + ${n.losers.rounds} rounds): ${r.outcome}, ${r.score}, ${picks} picks, ${r.minutes.toFixed(1)} min — ${ok ? "ok" : "WRONG"}`);
  if (process.argv.includes("--trace") || !ok) console.log(r.trace.filter((l) => /losers|Intro|Summary|final|comeback|toast/i.test(l)).slice(0, 200).join("\n"));
}
process.exit(bad ? 1 : 0);
