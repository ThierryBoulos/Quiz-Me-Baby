# Quiz Me Baby: rebuilding the setup from scratch

About an hour, start to finish. Everything the game needs is in this repository
plus three free accounts: GitHub, Vercel and Supabase.

## What runs where

| Piece | Where | What it is |
|---|---|---|
| Classic | deleted (21 Nov 2026; in the git history) | Retired as a game on 3 Nov 2026: `/classic` redirects home. The maps it drew: `bank/maps.js` |
| Party | `party/` (Next.js) on Vercel | The TV (`/tv/CODE`), the phones (`/join`, `/room/CODE`), `/api/health`, `/api/bank` |
| Game server | Supabase project (EU, Ireland) | Rooms, members, the action log, secrets; anonymous sign-ins |
| Shared rules | `engine/core.js` | The game's rules (dealing, every move, answer checking), run by the TV, or by a phone when there's no TV; tests in `engine/*.test.js` |
| Question bank | `bank/bank.js` (out of `classic.html` since 21 Nov 2026); exported to `party/data/bank.json` (full, server only) and `party/public/bank.json` (no answers) by `node scripts/export-bank.js` | |

## 1. Supabase (15 min)

1. Create a project (region: EU West / Ireland). Free plan is fine.
2. **Authentication → Sign In / Providers → Anonymous sign-ins: on.**
3. **Authentication → Rate limits → Anonymous sign-ins: 300 per hour** (everyone at a
   party shares one internet address; the default 30 locks people out).
4. **SQL Editor**: run every file in `supabase/migrations/`, one at a time, in name order
   (oldest first). One of them, `20261016b_wave1_cleanup.sql`, turns on pg_cron and schedules
   the nightly clean-up at 04:17 UTC.
5. **Database → Publications → supabase_realtime**: the tables `rooms`, `members`,
   `actions` and `secrets` must be in it (the first migration adds them; check).
6. Copy the project URL and the publishable key (Settings → API).

## 2. The code (5 min)

If the Supabase project is new, put its URL and publishable key in
`party/lib/supabase.ts` (the fallbacks at the top) and in `party/app/api/bank/route.ts`,
or set them on Vercel as `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_KEY`.

## 3. Vercel (10 min)

1. New project from the GitHub repository. **Root directory: `party`.** Framework: Next.js
   (detected). Build command and output: the defaults.
2. Environment variables (all optional):
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_KEY`: a different Supabase project.
   - `NEXT_PUBLIC_SITE_URL`: the site's address, for the WhatsApp preview picture
     (defaults to `https://quiz-me-baby-eta.vercel.app`).
   - `QMB_FLAG_KEY`: the key that hides flag file names (any string). If you set it,
     every deploy uses it for both the files and `/api/bank`.
3. Deploy. Every push to `main` deploys again. A TV or phone left open across a
   deploy reloads itself at the next calm screen.
4. Check `https://<site>/api/health` answers `{"ok":true,"supabase":"ok",…}`.

## 4. GitHub (5 min)

- `.github/workflows/check.yml` runs the types, the lint rules, the engine tests and
  the question-bank checker on every push.
- `.github/workflows/ping.yml` calls `/api/health` every 30 minutes, which keeps a
  Free Supabase project from pausing after a quiet week, and once a day asks for
  `?deep=1` (a sign-in and one RPC, as a phone does). **Change the URL in it** if
  the site's address changes. A red run emails the repository owner. GitHub switches
  a schedule off after 60 days without a push, so `party/vercel.json` runs the deep
  check once a day from Vercel as well.
- `party/deploy.json`: `"urgent": true` makes open TVs and phones reload at the next
  calm moment even mid-night (a changed save format); otherwise a new build waits for
  the night to end. Set it back to false in the next commit.
- The TV leaves its last errors in `rooms.state.errs`; rooms are kept 3 days.

## 5. Try it (10 min)

1. Open the site on a laptop or TV: **Create game**.
2. Two phones: scan the QR, pick Team A and Team B, **Make me captain** on each.
3. Team A's captain taps **Start the game**.
4. Play a round; check the TV moves on, scores, and the end screen's **Exit**.

## Everyday jobs

- **Change a question:** edit the bank in `bank/bank.js`, following `docs/CONTENT-RULES.md`.
  Bump `BUILD.v` and `SEED_VERSION` in `bank/bank.js`, then
  `node scripts/export-bank.js` and `cd party && npm test`. Commit all of it.
- **Something broke on the night:** `/api/health` first. Then Supabase → Logs.
  A paused Free project: Supabase dashboard → the project → **Resume**.
- **Database change:** a new file in `supabase/migrations/` (never edit an old one) and a
  paste-ready copy in `docs/sql/`. Nothing runs without the owner's yes. Then Claude runs it
  with the Supabase tool; if that tool isn't working, paste the `docs/sql/` copy into
  Supabase → SQL Editor and run it.
- **Tests:** `cd party && npm test` runs everything: the engine tests, the bank, type-scale
  and map checks, 75 whole two-team nights with and without a host, with a TV and with none (`sim/run.mjs`), the 3 to 8
  team nights (`sim/many.mjs`), the lobby (`sim/lobby.mjs`), and the chaos and odd-input
  nights (`sim/chaos.mjs`, `sim/weird.mjs`). A night with no TV runs the same game on a phone,
  so these cover it too. Each night is compared with its saved trace in `party/sim/golden`. A
  night that differs when it shouldn't is a bug; when a change is meant to alter play, look at
  the difference (`node sim/run.mjs <n>` prints a night) and save the new traces with
  `node sim/run.mjs --update` (`node sim/many.mjs --update` for 3 to 8 teams). Commit them with
  the change. Each two-team night runs in a process of its own, four at a time, so a night gives the same trace
  alone (`node sim/run.mjs 60`) as in the full run; a new night with no saved trace fails until it's saved (19 Nov).
  The 3 to 8 team TV checks (`sim/manytv.mjs`) run every team count from 3 to 8, with a TV and with none.
- **The night's full check (3am Dubai, 1 Dec):** `cd party && scripts/night.sh` does the next part not yet done
  tonight and stops: `npm test`, the TV screens, the sizes, then the phones one size at a time (360, 393, 440 wide,
  sideways). Run it again until it says "all done"; after a machine restart it carries on from the part that
  stopped. `scripts/night.sh status` shows tonight's parts; the reports are in `party/sim/.out/night/<date>/`.
- **Bots in a real room (when the owner asks for a room full of bots):** the owner opens the
  room (Create game on the TV, or Play without TV) and says the code; `cd party && npm run bots -- ABCD`
  puts a bot captain and a bot player on every team that has no captain, and they play the
  whole night to the final screen, answering in about 3 seconds (the owner's pick). The bots
  join as phones do and send the same taps, so the game can't tell them apart.
  - `--host`: a bot host too (it starts the night, taps Next, makes the calls). Without it,
    the owner is the host, or with no host the bot on Team A starts the night.
  - `--teams 8`: 3 to 8 teams (they need a host: the owner, or `--host`, which sets the number).
  - `--players 2` players per team; `--delay 5` seconds per answer; `--rounds 4`,
    `--minis flag,roulette` for what a bot starts (every game by default).
  - The bots only take empty seats: the owner joins first to be a captain. Ctrl+C (or stopping
    the task) takes them out of the room; anything left over goes in the nightly clean-up.
  - This plays on the live site, with the owner's yes for a few games at a time (11 Nov).
- **Screen check (after changing any screen):** `cd party && npm run screens` plays a few
  nights (2 teams with and without a host, 3, 5 and 8 teams), keeps every screen they reach,
  and opens each one in a browser: on the TV, and on phones from 360 wide (Galaxy) to 440
  (iPhone Pro Max) and held sideways, as the host, a captain and a player, with a TV and with
  none. It lists anything off the edge, cut off, sideways scroll, or text on top of text, and
  saves a picture of every screen in `party/sim/.out/screens/` (never committed). A whole run
  takes about an hour; a part takes minutes: `npm run screens -- tv` (or `phones`, `sizes`),
  with a filter such as `npm run screens -- phones roulette`. It needs Playwright's Chromium,
  like the bank export. The page it uses (`party/app/screens/`) is only in the check's own
  build (`party/.next-screens`): a normal build, `npm run dev` and every deploy don't have it,
  and nothing it opens can reach the internet. Since 12 Nov a phone held sideways is drawn
  with its left column as in a room, and anything below that column's bottom edge is listed
  as `SIDE` (that column scrolls with no bar, so a player doesn't see it); only the sideways
  phone: `SCREENS_PHONES=sideways npm run screens -- phones`. Other team counts than 3, 5 and 8
  (pictures of a room of four): `SCREENS_TEAMS=4,8 npm run screens -- tv`.

### Undo the live lines (16 Nov)

If the faster live lines break something, or use too much of Supabase: set `LIVE_LINES = false` in
`party/lib/liveLines.ts`, test, push (the game is then as before 16 Nov). To remove the database side too, paste
`docs/sql/2026-11-16-rollback.sql` into Supabase > SQL editor and run it. Details: `docs/LIVE-LINES.md`.
