/* The screen check (11 Nov, the owner: every screen fits). Plays a few nights in the simulator (2 teams with and
   without a host, 3, 5 and 8 teams), keeps every screen they reach, and opens each one in a browser as the game
   draws it: on the TV, and on phones (host, captain, player; with a TV in the room and with none). It lists what
   spills off the edge, what's cut off, sideways scroll and text on top of text, and keeps a picture of every screen.
     npm run screens                     everything (about an hour: try a part or a filter first)
     npm run screens -- tv               only part of it: tv (every TV screen and the lobby), phones, sizes
                                         (a few screens on common TVs, laptops and browser windows)
     npm run screens -- phones roulette  only the screens whose name matches "roulette"
                                         (and the same screens in every other setup: a filter never
                                         checks one setup alone, 15 Nov)
   The report and the pictures: sim/.out/screens/ (never committed). Needs Playwright's Chromium.
   It builds the game once with QMB_SCREENS=1 (the only build with app/screens in it, kept in .next-screens, never
   deployed) and serves it on this machine. Nothing it opens can reach the internet: every request that isn't to
   this machine is refused, so no real room is ever touched. */
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url)), party = join(here, "../.."), out = join(party, "sim/.out/screens");
const PARTS = ["tv", "phones", "sizes"];
const args = process.argv.slice(2), parts = args.filter((a) => PARTS.includes(a)), filter = args.find((a) => !PARTS.includes(a));
const want = (p) => !parts.length || parts.includes(p), match = (k) => !filter || new RegExp(filter, "i").test(k);
const PORT = Number(process.env.SCREENS_PORT) || 3199, BASE = `http://127.0.0.1:${PORT}`;

let chromium;
try { ({ chromium } = createRequire(import.meta.url)("playwright")); }
catch { console.error("The screen check needs Playwright and its Chromium (as scripts/export-bank.js does)."); process.exit(2); }

/* 1. the nights: every screen they reach (sim/screens/dump.mjs, in a process of its own) */
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
if (spawnSync(process.execPath, [join(here, "dump.mjs")], { cwd: party, stdio: ["ignore", "ignore", "inherit"] }).status !== 0) { console.error("The nights didn't play."); process.exit(2); }
const pubs = JSON.parse(readFileSync(join(out, "pubs.json"), "utf8"));
/* each (screen, game) once: its last moment (".z"), or its only one */
const keys = Object.keys(pubs).filter((k) => k.endsWith(".z") || !pubs[k.slice(0, -2) + ".z"]);
console.log(`${Object.keys(pubs).length} moments kept from the nights; ${keys.length} screens to check`);
/* EVERY SETUP, BY ITSELF (the owner, 15 Nov): a filter that matches a screen in one setup runs the same screen in all
   of them: 2 teams with no host (nh, nh2, nhf) and with a host (h, hf), 3, 4, 5 and 8 teams (m3, m4, m5, m8; 4 added 28 Nov, the owner: "need to test the 4 team setup"); the phones each with a TV
   and with none. The same screen: the same name after the setup ("flagQ.flag.z" in nh and h), or the same game and
   moment (2 teams' "flagSummary.flag", 3-8's "summary.flag") */
const sigOf = (k) => { const [, scr = "", game = ""] = k.split("."); const g = game === "saysame" ? "say" : game;
  return g ? g + ":" + scr.toLowerCase().replace(new RegExp("^" + g), "") : ""; };
const restOf = (k) => k.split(".").slice(1).join(".");
const hit = keys.filter(match), rests = new Set(hit.map(restOf)), sigs = new Set(hit.map(sigOf).filter(Boolean));
const inPlay = keys.filter((k) => match(k) || rests.has(restOf(k)) || sigs.has(sigOf(k)));
if (filter && inPlay.length > hit.length) console.log(`"${filter}" matched ${hit.length} screens; ${inPlay.length - hit.length} more are the same screens in the other setups, checked too`);
/* the Setup before the start: every setup (2 teams with a host, 2 teams with no host: Team A's captain; 3, 5 and 8
   teams), each with a TV and with none, each as it starts and with Expert on (xp), a theme repeated (rep), the Repeat
   window open (repo). A filter matching one runs that kind in every setup */
const SETUP_BASES = ["2:host", "2:cap", "3:host", "4:host", "5:host", "8:host"], SETUP_KINDS = ["", "xp", "rep", "repo", "extra", "losers"];
const setupHash = (b, kind, notv) => `setup:${b}${kind ? ":" + kind : ""}${notv ? ":notv" : ""}`;
const setupJobs = SETUP_KINDS.filter((kind) => !filter || SETUP_BASES.some((b) => [false, true].some((n) => match(setupHash(b, kind, n)))))
  .flatMap((kind) => SETUP_BASES.flatMap((b) => [false, true].map((n) => setupHash(b, kind, n))));

/* 2. the game, built once for the check (QMB_SCREENS=1: with app/screens, in .next-screens) and served on this machine.
   Next writes its build folder into tsconfig.json and next-env.d.ts; they're put back as they were at the end */
const keep = ["tsconfig.json", "next-env.d.ts"].map((f) => { try { return [f, readFileSync(join(party, f), "utf8")]; } catch { return [f, null]; } });
const env = { ...process.env, QMB_SCREENS: "1", NEXT_TELEMETRY_DISABLED: "1" }, next = join(party, "node_modules/.bin/next");
let server = null, stopped = false;
const stop = () => {
  if (stopped) return; stopped = true;
  if (server) try { process.kill(-server.pid, "SIGTERM"); } catch { /* gone already */ }
  for (const [f, t] of keep) if (t !== null) writeFileSync(join(party, f), t); else rmSync(join(party, f), { force: true });
};
process.on("exit", stop);
process.on("SIGINT", () => { stop(); process.exit(130); });
spawnSync(process.execPath, [join(party, "scripts/hash-flags.mjs")], { cwd: party, stdio: "ignore" });
const made = spawnSync(next, ["build"], { cwd: party, env, encoding: "utf8", maxBuffer: 64 << 20 });
writeFileSync(join(out, "build.log"), (made.stdout || "") + (made.stderr || ""));
if (made.status !== 0) { console.error("The build failed:\n" + ((made.stdout || "") + (made.stderr || "")).slice(-3000)); process.exit(2); }
server = spawn(next, ["start", "-p", String(PORT), "-H", "127.0.0.1"], { cwd: party, env, detached: true, stdio: ["ignore", "pipe", "pipe"] });
let log = "";
server.stdout.on("data", (d) => { log += d; });
server.stderr.on("data", (d) => { log += d; });
for (let t = 0; ; t++) {
  try { if ((await fetch(BASE + "/screens/pubs")).ok) break; } catch { /* not up yet */ }
  if (t > 60 || server.exitCode !== null) { console.error("The server didn't start:\n" + log.slice(-2000)); process.exit(2); }
  await new Promise((r) => setTimeout(r, 1000));
}

/* 3. the checks, in the page (the ones tuned on this week's sweeps, 10-11 Nov) */
/* the TV: what spills off the 1280x720 stage, what's cut off inside it, text on top of other text */
const TV_MEASURE = () => {
  const st = document.querySelector(".tv-stage"); if (!st) return ["no stage"];
  const S = st.getBoundingClientRect(), k = S.width / 1280, bad = [];
  /* the night's intro covers the whole stage: what's behind it doesn't show */
  /* (the Comeback's montage covers the stage under its score bar: 2 Dec) */
  const scope = st.querySelector(".night-intro, .lr-tv") || st.querySelector(".cbs-tv") || st;
  /* not part of the layout: lights, effects, celebrations, the plane that flies off the
     airport board, the split-flap letters' halves */
  /* (What Do You See?'s picture is enlarged inside its frame on purpose, the frame cropping it: the frame is checked, not the picture) */
  /* (and the points flying up into the totals: they pass over whatever lies between, as in every game) */
  /* (and the openings: the curtains slide off the stage and the spotlights reach past it, on purpose, then go: 28 Nov) */
  /* (and the last round's background, fuse and bomb, and its title while it slams in from big: last:k and lastph:k
     check the title at rest: 2 Dec) */
  const skip = (el) => el.closest(".fgs-fly,.fgs-fw,.fgs-flash,.fgs-beam,.fgs-mast,.hn-fly,.hn-pop,.hn-bang,.hn-burst,.hn-dust,.hn-smk,.hn-curl,.hn-flash,.hn-tumble,.qzs-x,.el-fly,.el-fall,.el-beam,.el-spot,.el-pool,.gl-fly,.gl-beam,.gl-pool,.gl-glow,.gl-press,.ex-fly,.ex-deco,.ex-glow,.ex-ring,.ex-chart,.ex-rose,.ex-trail,.ex-pin,.ex-tent,.pn-fly,.pn-plane,.dp-fly,.dp-air,.ir-fly,.ir-lamp,.ir-glow,.ir-head,.ir-wires,.ir-roll,.ir-mach,.ps-fly,.ps-spark,.ps-coin,.ps-glit,.ps-glow,.ps-rays,.ps-thrown,.ps-sw,.ps-chest,.ps-deck,.roll-out,.ah-fly,.ah-glit,.ap-fly,.ap-plane,.ap-sky,.ah-bang,.ah-spot,.ah-light,.ah-lot,.ah-chand,.ah-arm,.ah-armw,.ah-pad,.dp-spark,.dp-glow,.dp-rainw,.dp-hit,.dp-board,.dp-lamp,.dp-pint,.pn-shadow,.pn-dust,.pn-bull,.pn-tgt,.pn-sock,.el-drop,.el-nets,.skt-fly,.skt-cone,.skt-mv,.skt-pool,.skt-spot,.db-fly,.db-conf,.db-champw,.lr .bgA,.lr .lr-up,.lr .flash,.lr:not(.still) .ttl,.op-curtains,.op-lights,.msc-walk,.moment,.rider,.rider-tpl,.fly-many,.peek,.hud-plus,.fly,.tv-glow,.confetti,.confetti-late,.win-flash,.win-ring,.lead-banner,.tv-cover,[aria-hidden=\"true\"] svg,.mq-beam,.mq-world,.mq-dust,.mq-floor,.ko-deco,.ko-m .cone,.ko-conf,.plane-ico,.lectern-spot,.see-frame img,.fool-flap-b,.bgx,.cbs .sun,.cbs .floor,.cbs-pk,.sdo .rope,.sdo .bar,.sdo .strip,.sdo:not(.hold)")
    || (el.tagName === "svg" && el.closest("svg") !== el);
  const name = (el) => (el.className && typeof el.className === "string" ? "." + el.className.trim().split(/\s+/).slice(0, 3).join(".") : el.tagName.toLowerCase()) + ' "' + (el.textContent || "").trim().slice(0, 40) + '"';
  for (const el of scope.querySelectorAll("*")) {
    if (el.closest("svg") && el.tagName !== "svg") continue;
    if (skip(el)) continue;
    const cs = getComputedStyle(el); if (cs.visibility === "hidden" || cs.display === "none" || +cs.opacity === 0) continue;
    const r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue;
    const o = { l: (S.left - r.left) / k, r: (r.right - S.right) / k, t: (S.top - r.top) / k, b: (r.bottom - S.bottom) / k };
    const m = Math.max(o.l, o.r, o.t, o.b);
    /* (text inside a box that ends it in "…": the hidden part never shows, so it isn't off the screen; the box is checked) */
    const inEllipsis = (() => { for (let p = el.parentElement, i = 0; p && i < 3; p = p.parentElement, i++) { const ps = getComputedStyle(p); if (ps.textOverflow === "ellipsis" && /(hidden|clip)/.test(ps.overflow + ps.overflowX)) return true; } return false; })();
    if (m > 3 && !inEllipsis) bad.push("OFF " + Math.round(m) + "px " + ["l", "r", "t", "b"].filter((x) => o[x] > 3).join("") + " " + name(el));
    /* (an ellipsis or a line clamp is meant: a long name ends in "…") */
    if (/(hidden|clip)/.test(cs.overflow + cs.overflowX + cs.overflowY) && el.children.length + (el.textContent || "").length > 0 && cs.textOverflow !== "ellipsis" && !(cs.webkitLineClamp > 0)
      && !/line-clamp|flap-|roll-win/.test(el.className || "") && (el.scrollHeight > el.clientHeight + 3 || el.scrollWidth > el.clientWidth + 3)
      && !el.matches(".tv-stage,.tv-wrap,.spot,.picker,.see-frame,.twerk,.skt,.skt-tvw,.fgs,.fgs-tvw,.hn,.hn-tvw,.qzs,.qzs-tvw,.el,.el-tvw,.el-clip,.gl,.gl-tvw,.pn,.pn-tvw,.ex,.ex-tvw,.dp,.dp-tvw,.ir,.ir-tvw,.ir-bk,.ah,.ah-tvw,.ps,.ps-tvw,.ap,.ap-tvw") && el.clientHeight > 0
      /* (the display font's letters stand a few pixels taller than their line: not a cut) */
      && !(el.matches(".display, .display *") && el.scrollWidth <= el.clientWidth + 3 && el.scrollHeight - el.clientHeight <= 10))
      bad.push("CLIP " + (el.scrollWidth - el.clientWidth) + "x" + (el.scrollHeight - el.clientHeight) + " " + name(el));
  }
  /* a button on top of a card or of text (Play again on an award card: the owner, 11 Nov) */
  const shownEl = (el) => { const cs = getComputedStyle(el); return cs.visibility !== "hidden" && cs.display !== "none" && +cs.opacity > 0.05; };
  const btns = [...scope.querySelectorAll("button")].filter((b) => shownEl(b) && !skip(b));
  const under = [...scope.querySelectorAll(".card, .win-sign, .board, .ruler")].filter((c) => shownEl(c) && !skip(c));
  for (const b of btns) { const a = b.getBoundingClientRect();
    for (const c of under) { if (c.contains(b) || b.contains(c)) continue; const r = c.getBoundingClientRect();
      const w = Math.min(a.right, r.right) - Math.max(a.left, r.left), h = Math.min(a.bottom, r.bottom) - Math.max(a.top, r.top);
      if (w > 2 && h > 2) bad.push("BUTTON ON " + Math.round(h / k) + "px " + name(b) + " / " + name(c)); } }
  /* text on top of text: two bits of text (neither inside the other) whose boxes cross by a fair part; the two faces
     of a flip card take turns, so they don't count */
  const txt = [...scope.querySelectorAll("*")].filter((el) => !el.closest("svg") && !skip(el) && !el.closest(".face.back")
    && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1))
    .filter((el) => { const cs = getComputedStyle(el); return cs.visibility !== "hidden" && cs.display !== "none" && +cs.opacity > 0.05 && !el.closest(".tv-foot"); });
  /* (what shows of each: a name cut short with "…" counts only as far as it shows) */
  const cutBy = (el) => { for (let e = el.parentElement; e && e !== st; e = e.parentElement) if (/(hidden|clip)/.test(getComputedStyle(e).overflowX)) return e.getBoundingClientRect(); return null; };
  /* (the display font's letters sit in the middle of a taller box: only that part counts) */
  const ink = (el, a) => (el.closest(".display") ? { left: a.left, right: a.right, top: a.top + 0.18 * a.height, bottom: a.bottom - 0.08 * a.height } : a);
  /* (each line of a bit of text that wraps on its own, as the phones' check does: a sentence running on after a name
     isn't one big box over it, 16 Nov) */
  const rs = txt.map((el) => { const d = getComputedStyle(el).display, c = cutBy(el);
    return (d === "inline" || d === "contents" ? [...el.getClientRects()] : [el.getBoundingClientRect()]).map((r) => { const a = ink(el, r);
      return c ? { left: Math.max(a.left, c.left), right: Math.min(a.right, c.right), top: Math.max(a.top, c.top), bottom: Math.min(a.bottom, c.bottom) } : a; }); });
  for (let i = 0; i < txt.length; i++) for (let j = i + 1; j < txt.length; j++) {
    if (txt[i].contains(txt[j]) || txt[j].contains(txt[i])) continue;
    let worst = 0;
    for (const a of rs[i]) for (const c of rs[j]) {
      const w = Math.min(a.right, c.right) - Math.max(a.left, c.left), h = Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top);
      if (w <= 2 || h <= 2) continue;
      const small = Math.min((a.right - a.left) * (a.bottom - a.top), (c.right - c.left) * (c.bottom - c.top));
      if (small > 0) worst = Math.max(worst, w * h / small); }
    if (worst > 0.15) bad.push("OVER " + Math.round(100 * worst) + "% " + name(txt[i]) + " / " + name(txt[j]));
  }
  return [...new Set(bad)].slice(0, 12);
};
/* a phone: sideways scroll, past the screen's edge, cut off, text on top of text (the pinned bars aside) */
const PHONE_MEASURE = () => {
  const bad = [], W = innerWidth;
  if (document.documentElement.scrollWidth > W + 1) bad.push("SIDEWAYS " + (document.documentElement.scrollWidth - W) + "px");
  /* held sideways, the left column holds what you look at (the picture, the flag, the recipe, the clock): it scrolls
     with no bar, so anything below its bottom edge is cut off for the player (12 Nov) */
  const side = document.querySelector(".screen.split > .side");
  if (side && getComputedStyle(side).display !== "contents" && side.scrollHeight > side.clientHeight + 3) bad.push("SIDE " + (side.scrollHeight - side.clientHeight) + "px below the left column");
  const name = (el) => (el.className && typeof el.className === "string" ? "." + el.className.trim().split(/\s+/).slice(0, 3).join(".") : el.tagName.toLowerCase()) + ' "' + (el.textContent || "").trim().slice(0, 40) + '"';
  /* (the night's intro, or a window over the setup (Timers, Repeat a theme): only it shows, so only it counts) */
  const cover = document.querySelector(".db-ph, .ah-ph, .ps-ph, .ap-ph, .gl-ph, .pn-ph, .ex-ph, .dp-ph, .ir-ph, .skt-ph, .fgs-ph, .hn-ph, .qzs-ph, .el-ph, .night-intro, [role=dialog][aria-modal=true], .cbs-ph, .lr-ph");
  const skip = (el) => el.closest(".roll-out,.ah-fly,.ah-glit,.ap-fly,.fgs-fly,.fgs-fw,.fgs-flash,.fgs-beam,.fgs-mast,.hn-fly,.hn-pop,.hn-bang,.hn-burst,.hn-dust,.hn-smk,.hn-curl,.hn-flash,.hn-tumble,.qzs-x,.el-fly,.el-fall,.el-beam,.el-spot,.el-pool,.gl-fly,.gl-beam,.gl-pool,.gl-glow,.gl-press,.ex-fly,.ex-deco,.ex-glow,.ex-ring,.ex-chart,.ex-rose,.ex-trail,.ex-pin,.ex-tent,.pn-fly,.pn-plane,.dp-fly,.dp-air,.ir-fly,.ir-lamp,.ir-glow,.ir-head,.ir-wires,.ir-roll,.ir-mach,.ps-fly,.ps-spark,.ps-coin,.ps-glit,.ps-glow,.ps-rays,.ps-thrown,.ps-sw,.ps-chest,.ps-deck,.dp-spark,.dp-glow,.dp-rainw,.dp-hit,.dp-board,.dp-lamp,.dp-pint,.pn-shadow,.pn-dust,.pn-bull,.pn-tgt,.pn-sock,.el-drop,.el-nets,.skt-fly,.skt-cone,.skt-mv,.skt-pool,.skt-spot,.db-fly,.db-conf,.db-champw,.lr .bgA,.lr .lr-up,.lr .flash,.lr:not(.still) .ttl,.confetti,.confetti-back,.win-flash,.win-ring,.ko-deco,.ko-m .cone,.ko-conf,svg *,canvas,.face.back,.plane-ico,.lectern-spot,.see-frame img,.fool-flap-b,.bgx,.cbs .sun,.cbs .floor,.cbs-pk,.sdo .rope,.sdo .bar,.sdo .strip,.sdo:not(.hold)") || (cover && !cover.contains(el)) || [...(function* () { for (let e = el; e; e = e.parentElement) yield e; })()].some((e) => getComputedStyle(e).position === "sticky");
  const scroller = (el) => { for (let e = el.parentElement; e; e = e.parentElement) { const cs = getComputedStyle(e); if (/(auto|scroll|hidden|clip)/.test(cs.overflowX)) return e; } return null; };
  for (const el of document.querySelectorAll("main *")) {
    if (skip(el)) continue; const cs = getComputedStyle(el); if (cs.visibility === "hidden" || cs.display === "none" || +cs.opacity === 0 || cs.position === "fixed") continue;
    const r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue;
    if ((r.right > W + 2 || r.left < -2) && !scroller(el)) bad.push("OFF " + Math.round(Math.max(r.right - W, -r.left)) + "px " + name(el));
    /* (the lead change's twerk: a whole-screen picture that crops what moves past its edges, on purpose: 2 Dec) */
    if (/(hidden|clip)/.test(cs.overflow + cs.overflowX + cs.overflowY) && (el.textContent || "").trim() && cs.textOverflow !== "ellipsis" && !(cs.webkitLineClamp > 0) && !/clamp|truncate|line-clamp|roll-win|flap-|pk-body|\btwerk\b|\bskt\b|skt-ph|\bfgs\b|fgs-ph|\bhn\b|hn-ph|\bqzs\b|qzs-ph|(^| )el( |$)|el-ph|el-clip|(^| )gl( |$)|gl-ph|(^| )pn( |$)|pn-ph|\bex\b|ex-ph|(^| )dp( |$)|dp-ph|(^| )ir( |$)|ir-ph|ir-bk|(^| )ah( |$)|ah-ph|(^| )ps( |$)|ps-ph|(^| )ap( |$)|ap-ph/.test(el.className || "")
      && el.clientHeight > 0 && (el.scrollHeight > el.clientHeight + 3 || el.scrollWidth > el.clientWidth + 3)) bad.push("CLIP " + (el.scrollWidth - el.clientWidth) + "x" + (el.scrollHeight - el.clientHeight) + " " + name(el));
  }
  /* a word spilling over the edge of its button or chip (28 Nov, the owner: "Medium" ran over its level chip's
     border on a phone): each bit of text inside one must stay within its border */
  for (const el of document.querySelectorAll("main button, main .chip, main .badge")) {
    if (skip(el)) continue; const cs = getComputedStyle(el); if (cs.display === "none" || cs.visibility === "hidden") continue;
    const r = el.getBoundingClientRect(); if (r.width < 2) continue;
    const L = r.left + parseFloat(cs.borderLeftWidth) - 1, R = r.right - parseFloat(cs.borderRightWidth) + 1;
    const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let spill = 0;
    for (let n = tw.nextNode(); n; n = tw.nextNode()) { if (!n.textContent.trim() || n.parentElement.closest("svg")) continue;
      /* (only what shows: a name cut short with "…" by a box inside the button is inside it) */
      let cl = -Infinity, cr = Infinity;
      for (let e = n.parentElement; e && e !== el.parentElement; e = e.parentElement) { const s = getComputedStyle(e); if (/(hidden|clip)/.test(s.overflowX + s.overflow)) { const b = e.getBoundingClientRect(); cl = Math.max(cl, b.left); cr = Math.min(cr, b.right); } }
      const rg = document.createRange(); rg.selectNodeContents(n);
      for (const x of rg.getClientRects()) if (x.width > 0) spill = Math.max(spill, L - Math.max(x.left, cl), Math.min(x.right, cr) - R); }
    if (spill > 0) bad.push("SPILL " + Math.round(spill) + "px " + name(el));
  }
  const txt = [...document.querySelectorAll("main *")].filter((el) => !skip(el) && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 0))
    .filter((el) => { const cs = getComputedStyle(el); return cs.visibility !== "hidden" && cs.display !== "none" && +cs.opacity > 0.05; });
  const ink = (el, a) => (el.closest(".display") ? { left: a.left, right: a.right, top: a.top + 0.18 * a.height, bottom: a.bottom - 0.08 * a.height } : a);
  /* each line of a bit of text on its own (a sentence that wraps isn't one big box), as far as it shows */
  /* (inside something that scrolls or cuts, either way: only what shows of it) */
  const clipBox = txt.map((el) => { let c = null;
    for (let e = el.parentElement; e; e = e.parentElement) { if (!/(auto|scroll|hidden|clip)/.test(getComputedStyle(e).overflowX + getComputedStyle(e).overflowY)) continue;
      const r = e.getBoundingClientRect(); c = c ? { left: Math.max(c.left, r.left), right: Math.min(c.right, r.right), top: Math.max(c.top, r.top), bottom: Math.min(c.bottom, r.bottom) } : r; }
    return c; });
  const cut = (a, c) => (c ? { left: Math.max(a.left, c.left), right: Math.min(a.right, c.right), top: Math.max(a.top, c.top), bottom: Math.min(a.bottom, c.bottom) } : a);
  const boxes = txt.map((el, i) => { const d = getComputedStyle(el).display, inl = d === "inline" || d === "contents";
    return (inl ? [...el.getClientRects()] : [el.getBoundingClientRect()]).map((r) => cut(ink(el, r), clipBox[i])).filter((r) => r.right - r.left > 1 && r.bottom - r.top > 1); });
  for (let i = 0; i < txt.length; i++) for (let j = i + 1; j < txt.length; j++) {
    if (txt[i].contains(txt[j]) || txt[j].contains(txt[i])) continue;
    let worst = 0;
    for (const a of boxes[i]) for (const c of boxes[j]) {
      const ww = Math.min(a.right, c.right) - Math.max(a.left, c.left), hh = Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top);
      if (ww <= 2 || hh <= 3) continue;
      worst = Math.max(worst, ww * hh / Math.min((a.right - a.left) * (a.bottom - a.top), (c.right - c.left) * (c.bottom - c.top)));
    }
    if (worst > 0.25) bad.push("OVER " + Math.round(100 * worst) + "% " + name(txt[i]) + " / " + name(txt[j]));
  }
  /* the scores pinned at the top (skipped above, as pinned): no plate over another, none past the edge (27 Nov, the big
     test: on a 360-wide phone a long name's plate covered the other team's score) */
  for (const row of document.querySelectorAll(".hud-in")) {
    const P = [...row.querySelectorAll(":scope > .hud-team")].filter((el) => getComputedStyle(el).display !== "none").map((el) => [el, el.getBoundingClientRect()]);
    for (const [el, r] of P) if (r.right > W + 2 || r.left < -2) bad.push("OFF " + Math.round(Math.max(r.right - W, -r.left)) + "px " + name(el));
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const a = P[i][1], c = P[j][1];
      const ww = Math.min(a.right, c.right) - Math.max(a.left, c.left), hh = Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top);
      if (ww > 1 && hh > 1) bad.push("OVER " + Math.round(ww) + "px " + name(P[i][0]) + " / " + name(P[j][0])); }
  }
  return [...new Set(bad)].slice(0, 10);
};
/* (Secret Stakes' reveal brings its rows in one by one: with 8 teams the last lands at about 7 s) */
/* (Fool Me Twice's reveal plays its cards one at a time first, up to about 16 s with 8 teams: 30 Nov) */
/* (the end of a night: the recap at about 7 s, then up to 8 awards, 1.7 s apart, onto their shelf: 30 Nov) */
/* (sudden death's card: after the standoff's 5 s and the card's opening, 2 Dec; the standoff playing is never measured, its held
   pictures sd:n:k and sdph:n:k are) */
const waitFor = (k) => (/\.final/.test(k) ? 26000 : /^[a-z]+\d*w?\.(sudden|intro\.sudden)\./.test(k) ? 9500 : /foolReveal|reveal\.fool/.test(k) ? 45000 : /stakesSummary|summary\.stakes|flagSummary|summary\.flag|majoritySummary|summary\.majority/.test(k) ? 11500 : /roundScore|summary\.quiz|^qzs/.test(k) ? 9000 : /[Rr]eveal\.(stakes|roulette)/.test(k) ? 8000 : /Reveal|reveal|suddenMiss|Result|Summary|summary|roundScore|Review|decided|\.intro/.test(k) ? 6000 : /^lobby/.test(k) ? 3500 : 2500);
const file = (s) => s.replace(/[^a-z0-9]+/gi, "_");
/* the Comeback's montage at its end (2 Dec), over each setup's announcement: the night's own teams in it, and with 8
   teams one, three and seven in it too (cbs: the TV, cbsph: a phone with no TV) */
const cbsJobs = (m) => inPlay.filter((k) => /^\w+\.(comebackIntro|intro\.comeback)\./.test(k))
  .flatMap((k) => (/^m8/.test(k) ? [0, 1, 3, 7] : [0]).map((n) => `${m}:${n}:${k}`));
/* FASTER (28 Nov, the owner: "make the checks faster", motion still on): a screen is measured as soon as everything on
   it has finished moving (every animation with an end has ended, twice in a row), not after a fixed wait; never sooner
   than a short floor (things a timer brings in: a mascot's mood at an answer, ~2 s), never later than the old wait.
   The end of a night keeps its fixed wait (its recap comes up on a timer, 7 s in). SCREENS_SLOW=1: the old waits. */
const floorFor = (k) => (/[Rr]eveal|answer|suddenMiss|Result|Summary|summary|roundScore|decided|steal/.test(k) ? 2200 : /^lobby|^pick|^side/.test(k) ? 1200 : 900);
const settle = async (p, k, max) => {
  if (process.env.SCREENS_SLOW === "1" || /\.final/.test(k)) return p.waitForTimeout(max);
  const t0 = Date.now(); await p.waitForTimeout(Math.min(floorFor(k), max)); let calm = 0;
  while (Date.now() - t0 < max) {
    const busy = await p.evaluate(() => !!document.querySelector(".fc-stage") || document.getAnimations().some((a) => a.playState === "running" && Number.isFinite(a.effect?.getComputedTiming?.().endTime ?? Infinity))).catch(() => false);
    calm = busy ? 0 : calm + 1; if (calm >= 2) return;
    await p.waitForTimeout(150);
  }
};

const browser = await chromium.launch();
const report = {}, errors = [];
/* only this machine: nothing reaches Supabase or anywhere else */
const offline = async (ctx) => ctx.route((u) => !/^(127\.0\.0\.1|localhost)$/.test(u.hostname), (r) => r.abort());
/* n at a time; a line every 25 screens (SCREENS_VERBOSE=1: every one, with its time) */
const pool = async (jobs, n, work) => {
  const q = jobs.slice(), loud = process.env.SCREENS_VERBOSE === "1";
  let done = 0;
  await Promise.all(Array.from({ length: n }, async () => { while (q.length) { const j = q.shift(), t = Date.now();
    try { await work(j); } catch (e) { errors.push(j.id + ": " + String(e).slice(0, 160)); }
    done++; if (loud || done % 25 === 0 || done === jobs.length) console.log(`  ${done}/${jobs.length}` + (loud ? ` ${j.id} ${Date.now() - t}ms` : "")); } }));
};
const page = async (j, opt) => {
  const ctx = await browser.newContext({ deviceScaleFactor: 1, ...opt }); await offline(ctx);
  /* no sound files fetched (2 Dec night): a moment's music or the MC, fetched as a page closes, crashed Playwright
     ("Invalid InterceptionId", the Comeback's montage); a silent Audio in their place: the screens are what's checked */
  await ctx.addInitScript(() => { window.Audio = class { constructor() { this.volume = 1; this.loop = false; this.paused = true; } setAttribute() {} play() { this.paused = false; return Promise.resolve(); } pause() { this.paused = true; } }; });
  /* SCREENS_MOTION=off: the screens with Settings' motion switch off (19 Nov: the Gotcha with motion off) */
  if (process.env.SCREENS_MOTION === "off") await ctx.addInitScript(() => { try { localStorage.setItem("qmb.motion", "off"); } catch { /* */ } });
  /* SCREENS_FLAP=a: Fool Me Twice's flip board held on the label side with motion off, so that side gets checked too */
  if (process.env.SCREENS_FLAP) await ctx.addInitScript((f) => { try { localStorage.setItem("qmb.flap", f); } catch { /* */ } }, process.env.SCREENS_FLAP);
  const p = await ctx.newPage(); p.on("pageerror", (e) => errors.push(j.id + ": " + String(e).slice(0, 200)));
  await p.goto(BASE + "/screens#" + encodeURIComponent(j.hash), { timeout: 180000 });
  return { ctx, p };
};

/* (Secret Stakes' casino table with no TV, 3 Dec: 2 to 8 teams, and full screen) */
const SKTPH = [...[2, 3, 4, 5, 6, 7, 8].map((t) => `sktph:${t}`), "sktph:2::full", "sktph:8::full"];
/* (Guess the Flag's medal night with no TV, 3 Dec: 2 teams (and tied), 3 to 8, and full screen) */
const FGSPH = [...[2, 3, 4, 5, 6, 7, 8].map((t) => `fgsph:${t}`), "fgsph:2:tie", "fgsph:2::full", "fgsph:8::full"];
/* (3 Dec) Russian Roulette's High Noon, the same way */
const RRSPH = [...[2, 3, 4, 5, 6, 7, 8].map((t) => `rrsph:${t}`), "rrsph:2::full", "rrsph:8::full"];
/* (Standard Trivia's game-show studio with no TV, 3 Dec: 2 to 8 teams, and full screen) */
const QZSPH = [...[2, 3, 4, 5, 6, 7, 8].map((t) => `qzsph:${t}`), "qzsph:2::full", "qzsph:8::full"];
const AHSPH = ["ahsph", "ahsph:2", "ahsph:sweep", "ahsph::full"];   // (The Auction's auction house, 2 teams only, 3 Dec)
const PSSPH = ["pssph", "pssph:tb", "pssph:tie", "pssph:pr", "pssph::full"];   // (Battle of the Captains' pirate ship, 2 teams only, 4 Dec)
const IRSPH = [...[2, 3, 4, 5, 6, 7, 8].map((t) => `irsph:${t}`), "irsph:2:tie", "irsph:2::full", "irsph:8::full"];
const DPSPH = [...[2, 3, 4, 5, 6, 7, 8].map((t) => `dpsph:${t}`), "dpsph:2:tie", "dpsph:2::full", "dpsph:8::full"];
const PNSPH = [...[2, 3, 4, 5, 6, 7, 8].map((t) => `pnsph:${t}`), "pnsph:2:tie", "pnsph:2::full", "pnsph:8::full"];
const FTSPH = [...[2, 3, 4, 5, 6, 7, 8].map((t) => `ftsph:${t}`), "ftsph:2:tie", "ftsph:2:long", "ftsph:8:long", "ftsph:2::full", "ftsph:8::full"];   // (Don't Say the Same as Me's fortune teller's tent, 4 Dec)
const EXSPH = [...[2, 3, 4, 5, 6, 7, 8].map((t) => `exsph:${t}`), "exsph:2:tie", "exsph:2::full", "exsph:8::full"];   // (Guess the Map's expedition map, 4 Dec)
const GLSPH = [...[2, 3, 4, 5, 6, 7, 8].map((t) => `glsph:${t}`), "glsph:2:tie", "glsph:2::full", "glsph:8::full"];
const APSPH = [...[2, 3, 4, 5, 6, 7, 8].map((t) => `apsph:${t}`), "apsph:2:tie", "apsph:2::full", "apsph:8::full"];
const MJSPH = [...[2, 3, 4, 5, 6, 7, 8].map((t) => `mjsph:${t}`), "mjsph:2::full", "mjsph:8::full"];
if (want("tv")) {
  /* (the lobby: a filter matching one team count runs them all) */
  const lobbies = [2, 3, 4, 5, 8].map((t) => `lobby:${t}`), kicks = [2, 3, 8].map((t) => `kick:${t}`), twerks = [2, 3, 8].map((t) => `twerk:${t}`), lasts = [2, 3, 5, 8].map((t) => `last:${t}`), dishes = [2, 3, 5, 8].map((t) => `dish:${t}`);
  /* (Secret Stakes' casino table, 3 Dec: at its end, 2 to 8 teams; and full screen, the switch off) */
  const skts = [...[2, 3, 4, 5, 6, 7, 8].map((t) => `skt:${t}`), "skt:2::full", "skt:8::full"];
  /* (Guess the Flag's medal night, 3 Dec: at its end, 2 teams (and tied) to 8; and full screen) */
  const fgss = [...[2, 3, 4, 5, 6, 7, 8].map((t) => `fgs:${t}`), "fgs:2:tie", "fgs:2::full", "fgs:8::full"];
  const rrss = [...[2, 3, 4, 5, 6, 7, 8].map((t) => `rrs:${t}`), "rrs:2::full", "rrs:8::full"];
  /* (Standard Trivia's game-show studio, 3 Dec: at its end, 2 to 8 teams; and full screen, the switch off) */
  const qzss = [...[2, 3, 4, 5, 6, 7, 8].map((t) => `qzs:${t}`), "qzs:2::full", "qzs:8::full"];
  /* (Guess the Airport's departures hall, 3 Dec: at its end, 2 teams (and tied) to 8; and full screen) */
  const ahss = ["ahs", "ahs:2", "ahs:sweep", "ahs::full"];   // (The Auction's auction house, 2 teams only, 3 Dec)
  const psss = ["pss", "pss:tb", "pss:tie", "pss:pr", "pss::full"];   // (Battle of the Captains' pirate ship, 2 teams only, 4 Dec)
  const irss = [...[2, 3, 4, 5, 6, 7, 8].map((t) => `irs:${t}`), "irs:2:tie", "irs:2::full", "irs:8::full"];   // (Fool Me Twice's interrogation room, 3 Dec)
  const dpss = [...[2, 3, 4, 5, 6, 7, 8].map((t) => `dps:${t}`), "dps:2:tie", "dps:2::full", "dps:8::full"];   // (Closest To Wins' darts pub, 3 Dec)
  const pnss = [...[2, 3, 4, 5, 6, 7, 8].map((t) => `pns:${t}`), "pns:2:tie", "pns:2::full", "pns:8::full"];   // (Drop the Pin's skydive, 3 Dec)
  const ftss = [...[2, 3, 4, 5, 6, 7, 8].map((t) => `fts:${t}`), "fts:2:tie", "fts:2:long", "fts:8:long", "fts:2::full", "fts:8::full"];   // (Don't Say the Same as Me's fortune teller's tent, 4 Dec)
  const exss = [...[2, 3, 4, 5, 6, 7, 8].map((t) => `exs:${t}`), "exs:2:tie", "exs:2::full", "exs:8::full"];   // (Guess the Map's expedition map, 4 Dec)
  const glss = [...[2, 3, 4, 5, 6, 7, 8].map((t) => `gls:${t}`), "gls:2:tie", "gls:2::full", "gls:8::full"];   // (What Do You See?'s gallery, 3 Dec)
  const apss = [...[2, 3, 4, 5, 6, 7, 8].map((t) => `aps:${t}`), "aps:2:tie", "aps:2::full", "aps:8::full"];
  const mjss = [...[2, 3, 4, 5, 6, 7, 8].map((t) => `mjs:${t}`), "mjs:2::full", "mjs:8::full"];
  /* (2 Dec) sudden death's standoff, at its end: n teams, the first k tied */
  const sds = ["sd:2:2", "sd:3:3", "sd:8:2", "sd:8:3", "sd:8:4", "sd:8:8"];
  const jobs = [...(lobbies.some(match) ? lobbies : []), ...(kicks.some(match) ? kicks : []), ...(twerks.some(match) ? twerks : []), ...(sds.some(match) ? sds : []), ...(lasts.some(match) ? lasts : []), ...(dishes.some(match) ? dishes : []), ...(skts.some(match) ? skts : []), ...(fgss.some(match) ? fgss : []), ...(rrss.some(match) ? rrss : []), ...(qzss.some(match) ? qzss : []), ...(mjss.some(match) ? mjss : []), ...(apss.some(match) ? apss : []), ...(glss.some(match) ? glss : []), ...(pnss.some(match) ? pnss : []), ...(exss.some(match) ? exss : []), ...(ftss.some(match) ? ftss : []), ...(dpss.some(match) ? dpss : []), ...(irss.some(match) ? irss : []), ...(ahss.some(match) ? ahss : []), ...(psss.some(match) ? psss : []), ...inPlay.map((k) => `tv:${k}`), ...cbsJobs("cbs")].map((h) => ({ id: "tv " + h, hash: h, key: h.replace(/^tv:/, "") }));
  mkdirSync(join(out, "tv"), { recursive: true });
  await pool(jobs, 5, async (j) => {
    const { ctx, p } = await page(j, { viewport: { width: 1440, height: 900 } });
    if (process.env.SCREENS_AT) { await p.waitForTimeout(Number(process.env.SCREENS_AT)); await p.screenshot({ path: join(out, "tv", file(j.key) + "_at" + process.env.SCREENS_AT + ".png") }); }
    await settle(p, j.key, waitFor(j.key));
    report[j.id] = await p.evaluate(TV_MEASURE);
    await p.screenshot({ path: join(out, "tv", file(j.key) + ".png") }); await ctx.close();
  });
  console.log(`TV: ${jobs.length} screens checked`);
}

if (want("phones")) {
  /* (2 teams: the captain and a player with no host, the host with one; 3 and 8 teams: all three (5 is on the TV)) */
  /* (the phones: 3 and 8 teams; with SCREENS_TEAMS, the counts asked for too, so a room of 4 to 7 is pictured on the
     phones as well: 24 Nov, the score header's two rows) */
  /* (sudden death with a host, a buzzer since 2 Dec: the captain's and the player's phones too) */
  const roles = (k) => (/^nh/.test(k) ? ["cap", "player"] : /^hsd\w*\./.test(k) ? ["host", "cap", "player"] : /^h\w*\./.test(k) ? ["host"] : (process.env.SCREENS_TEAMS ? /^m\dw?\./ : /^m[348]w?\./).test(k) ? ["host", "cap", "player"] : []);
  /* the narrowest (Galaxy S), the widest (iPhone Pro Max) and held sideways, the browser's bars showing: the iPhones
     between (393, 402) fit when both ends do. SCREENS_PHONES=all adds the iPhone at 393 */
  /* (SCREENS_PHONES=sideways: only the phone held sideways) */
  /* (SCREENS_PHONES=galaxy: only the narrowest phone, where a squeeze shows first: 29 Nov) */
  /* (SCREENS_PHONES=iphone or promax: only that one, so a long night's check can go a phone at a time: 1 Dec) */
  const PHONES = process.env.SCREENS_PHONES === "sideways" ? [["sideways", 852, 340]] : process.env.SCREENS_PHONES === "galaxy" ? [["galaxy", 360, 780]]
    : process.env.SCREENS_PHONES === "iphone" ? [["iphone", 393, 852]] : process.env.SCREENS_PHONES === "promax" ? [["promax", 440, 956]]
    : [["galaxy", 360, 780], ...(process.env.SCREENS_PHONES === "all" ? [["iphone", 393, 852]] : []), ["promax", 440, 956], ["sideways", 852, 340]];
  const jobs = [];
  /* (the worst case, sim/screens/dump.mjs: the narrowest phone and sideways; the widest is never harder) */
  for (const [dev, w, h] of PHONES) for (const k of inPlay) if (!/^[a-z]+\d*w\./.test(k) || dev === "galaxy" || dev === "sideways") for (const r of roles(k)) for (const tvIn of ["ph", "pn"])
    jobs.push({ id: `${dev} ${tvIn === "ph" ? "tv" : "no-tv"} ${r} ${k}`, hash: `${tvIn}:${r}:${k}`, key: k, dev, w, h });
  /* the Setup before the start, in every setup (setupJobs, above) */
  for (const [dev, w, h] of PHONES) for (const s of setupJobs)
    jobs.push({ id: `${dev} ${s}`, hash: s, key: s, dev, w, h });
  /* the lobby's new phone screens (28 Nov): the captain's mascot pick, and Pick a side, with 2 and 8 teams */
  for (const [dev, w, h] of PHONES) for (const s of ["pick:2", "pick:4", "pick:8", "side:2", "side:4", "side:8", "panel:host", "panel:host:sound", "panel:host:host", "panel:cap", "panel:cap:host", "panel:many", "panel:many:host", "agree:a", "agree:b", "kickph:2", "kickph:8", "twerkph:2", "twerkph:3", "twerkph:8", "sdph:2:2", "sdph:3:3", "sdph:8:2", "sdph:8:3", "sdph:8:4", "sdph:8:8", "lastph:2", "lastph:3", "lastph:5", "lastph:8", "dishph:2", "dishph:3", "dishph:8", ...SKTPH, ...FGSPH, ...RRSPH, ...QZSPH, ...MJSPH, ...APSPH, ...GLSPH, ...PNSPH, ...EXSPH, ...FTSPH, ...DPSPH, ...AHSPH, ...PSSPH, ...IRSPH].filter((x) => !filter || SKTPH.some(match) && SKTPH.includes(x) || FGSPH.some(match) && FGSPH.includes(x) || RRSPH.some(match) && RRSPH.includes(x) || QZSPH.some(match) && QZSPH.includes(x) || MJSPH.some(match) && MJSPH.includes(x) || APSPH.some(match) && APSPH.includes(x) || GLSPH.some(match) && GLSPH.includes(x) || PNSPH.some(match) && PNSPH.includes(x) || EXSPH.some(match) && EXSPH.includes(x) || FTSPH.some(match) && FTSPH.includes(x) || DPSPH.some(match) && DPSPH.includes(x) || IRSPH.some(match) && IRSPH.includes(x) || PSSPH.some(match) && PSSPH.includes(x) || match(x)))
    jobs.push({ id: `${dev} ${s}`, hash: s, key: s, dev, w, h });
  for (const [dev, w, h] of PHONES) for (const s of cbsJobs("cbsph")) jobs.push({ id: `${dev} no-tv ${s}`, hash: s, key: s, dev, w, h });
  for (const [dev] of PHONES) mkdirSync(join(out, dev), { recursive: true });
  await pool(jobs, 7, async (j) => {
    const { ctx, p } = await page(j, { viewport: { width: j.w, height: j.h }, hasTouch: true, isMobile: true });
    await settle(p, j.key, Math.min(waitFor(j.key), /foolReveal|reveal\.fool/.test(j.key) ? 45000 : /\.final/.test(j.key) ? 26000 : /stakesSummary|summary\.stakes|flagSummary|summary\.flag|majoritySummary|summary\.majority/.test(j.key) ? 11500 : 9000));   // (Fool Me Twice: its cards first, 30 Nov)
    report[j.id] = await p.evaluate(PHONE_MEASURE);
    await p.screenshot({ path: join(out, j.dev, file(j.hash) + ".png"), fullPage: true }); await ctx.close();
  });
  console.log(`Phones: ${jobs.length} screens checked (${PHONES.map((x) => x[0] + " " + x[1] + "x" + x[2]).join(", ")}; with a TV and with none)`);
}

if (want("sizes")) {
  /* the TV's stage on common screens: whole, in the middle, as big as it fits (the bands round it keep the background) */
  const SIZES = [["tv-1080", 1920, 1080], ["tv-4k", 3840, 2160], ["laptop-1366", 1366, 768], ["windows-chrome", 1536, 730], ["macbook-air-chrome", 1470, 830],
    ["macbook-pro-14-chrome", 1512, 860], ["16x10-full", 1440, 900], ["surface-3x2", 1504, 1003]];
  const few = ["lobby:8", "lobby:2", ...["nh.ask.z", "nh.rouletteQ.roulette.hold.lap1.a", "m8.q.majority.z", "m8.reveal.pin.z", "nh.final.a", "m8.final.sudden.a"].filter((k) => pubs[k]).map((k) => "tv:" + k)].filter(match);
  const jobs = SIZES.flatMap(([dev, w, h]) => few.map((s) => ({ id: `${dev} ${s}`, hash: s, key: s, dev, w, h })));
  mkdirSync(join(out, "sizes"), { recursive: true });
  await pool(jobs, 3, async (j) => {
    const { ctx, p } = await page(j, { viewport: { width: j.w, height: j.h } });
    await p.waitForTimeout(waitFor(j.key));
    report[j.id] = await p.evaluate(() => {
      const st = document.querySelector(".tv-stage")?.getBoundingClientRect(); if (!st) return ["no stage"];
      const W = innerWidth, H = innerHeight, fit = Math.min(W / 1280, H / 720), bad = [];
      if (st.left < -1 || st.top < -1 || st.right > W + 1 || st.bottom > H + 1) bad.push("OFF the screen: stage at " + [st.left, st.top, st.right, st.bottom].map(Math.round).join(","));
      if (Math.abs(st.left - (W - st.right)) > 2 || Math.abs(st.top - (H - st.bottom)) > 2) bad.push("NOT CENTRED");
      if (st.width < 1280 * fit - 2) bad.push("SMALL: " + Math.round(st.width) + " wide, could be " + Math.round(1280 * fit));
      return bad;
    });
    await p.screenshot({ path: join(out, "sizes", file(j.dev + "__" + j.key) + ".png") }); await ctx.close();
  });
  console.log(`Sizes: ${jobs.length} screens checked (${SIZES.map((x) => x[1] + "x" + x[2]).join(", ")})`);
}
await browser.close();
stop();

/* 4. the report */
const flagged = Object.entries(report).filter(([, v]) => v.length).sort(([a], [b]) => a.localeCompare(b));
const text = [`${Object.keys(report).length} screens checked, ${flagged.length} flagged, ${errors.length} errors.`, "",
  ...flagged.map(([k, v]) => k + "\n   " + v.join("\n   ")), ...(errors.length ? ["", "Errors:", ...errors] : [])].join("\n");
writeFileSync(join(out, "report.txt"), text + "\n");
writeFileSync(join(out, "report.json"), JSON.stringify(report, null, 1));
writeFileSync(join(out, "server.log"), log);
console.log(text.split("\n").slice(0, 120).join("\n"));
console.log(`\nReport and pictures: ${out}`);
process.exit(flagged.length || errors.length ? 1 : 0);
