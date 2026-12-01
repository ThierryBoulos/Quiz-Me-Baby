/* The MC's lines that have a sound file (docs/VOICE.md): writes lib/mcMade.ts, the line names and their words, from
   data/voice/mc-lines.json and public/voice/mc/. Run after making lines:  node scripts/mc-made.mjs */
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const party = join(dirname(fileURLToPath(import.meta.url)), "..");
const lines = JSON.parse(readFileSync(join(party, "data/voice/mc-lines.json"), "utf8")).lines;
const files = new Set(readdirSync(join(party, "public/voice/mc")).filter((f) => /^mc-[a-z0-9-]+\.mp3$/.test(f)).map((f) => f.slice(0, -4)));
const made = lines.filter((l) => files.has(l.id) && !l.needsName).map((l) => [l.id, l.line]);
writeFileSync(join(party, "lib/mcMade.ts"), `/* The MC's lines that have a sound file, and their words (written by scripts/mc-made.mjs: don't edit by hand) */\nexport const MC_MADE: Record<string, string> = {\n${made.map(([i, t]) => `  ${JSON.stringify(i)}: ${JSON.stringify(t)},`).join("\n")}\n};\n`);
console.log(made.length, "MC lines with a file");
