/* The settings check (sim/settings-check.jsx): every setting, in every setup, does what it says.
   Run: node sim/settings-check.mjs            every part
        node sim/settings-check.mjs many       only the parts whose name has "many" (cleanUp, twoTeamClocks, twoTeamEdges,
                                               twoTeamSwitches, twoTeamSetup, twoTeamLobby, manyClocks, manyEdges,
                                               manySwitches, manyLobby, rules, sound) */
import { build } from "esbuild";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, ".out/settings-check.mjs");
await build({
  entryPoints: [join(here, "settings-check.jsx")], outfile: out, bundle: true, platform: "node", format: "esm", jsx: "automatic",
  packages: "external", logLevel: "error", define: { "process.env.NEXT_PUBLIC_BUILD": '"sim"' }, alias: { "@": join(here, "..") },
  plugins: [{ name: "fake-supabase", setup(b) {
    b.onResolve({ filter: /^(\.{1,2}\/)+(lib\/)?supabase$|^@\/lib\/supabase$/ }, () => ({ path: join(here, "fakeSupabase.js") }));
    b.onResolve({ filter: /^@supabase\// }, (a) => ({ errors: [{ text: `the simulator must not load ${a.path} (from ${a.importer})` }] }));
  } }],
});
const { run } = await import(pathToFileURL(out).href);
const lines = await run(process.argv[2]);
console.log(lines.join("\n"));
const bad = lines.filter((l) => l.startsWith("FAIL")).length, ok = lines.filter((l) => l.startsWith("ok")).length;
console.log(`settings-check: ${ok} ok, ${bad} FAIL`);
process.exit(bad ? 1 : 0);
