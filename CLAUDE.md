# Quiz Me Baby

Party trivia game. The live app is `party/` (Next.js, Supabase); `engine/core.js` is its game engine. The question
bank is `bank/bank.js`; the maps are drawn by `bank/maps.js` (`node scripts/export-maps.js`). The old one-screen app,
`classic.html`, was retired on 3 Nov and deleted on 21 Nov (the tidy-up's Phase 1; it's in the git history);
`/classic` redirects home.

- **Every setup, every time (the owner, 8 and 11 Nov).** It's one game. Whatever the owner asks for (a feature, a
  setting, a fix, a test, a change to a mini-game or a theme) and every change made is done and checked in every setup:
  2 teams with a host, 2 teams with no host, 3 to 8 teams (they always have a host), each with a TV and with no TV.
  The checks cover them too: simulated nights and screen checks in each setup it touches. Where something doesn't
  apply (the Auction is 2 teams only), say so; where it can't work the same way, say what happens there instead.
  **Never propose leaving a setup out (15 Nov)**, unless it really doesn't make sense there; then say why.
  **Every report ends with one line on them (21 Nov, replacing the six lines of 15 Nov):** "Tested across the six
  setups: nothing to declare", or the issue and the fix or plan. Name a setup only where something doesn't apply or
  works differently there. The setup screens are one shared piece where they can be (`components/LevelChips.tsx`), so a
  change lands in every setup at once; the screen check runs every setup by itself (a filter matching one setup's
  screen runs it in all of them).
- **Reports: testing in one line (21 Nov, the owner).** Don't list the tests, counts or screens checked. Say "Tested
  across the six setups: nothing to declare", or what the issue was and the fix (or the plan). No list of the six.
- **The owner's wording (8 Nov).** How to Play (`party/components/Rules.tsx`) is the owner's own text: never reword
  it. When a change to the game makes it wrong, or it looks wrong, tell the owner exactly how you'd change it (the
  sentence as it is, the sentence you'd write) and wait for a yes. In everything else written for players, follow the
  owner's style: their words, their tone; don't invent new phrasing of your own. **Ties are "tied" (12 Nov):** "tied
  teams", "Tied at 3 each", never "level", "levelled" or "level teams"; "level" only ever means Easy, Medium, Hard,
  Expert. Keep it simple.
- **Suggesting changes (28 Nov, the owner: "this is how you should be doing your work going forward").** For each
  idea, at least 3 options, each shown as a before (today, recorded from the real game) and an after (a drawing that
  plays), checked with 2 and 8 teams and the longest names; one idea at a time. Be creative: new moments, not only
  the same change again. Once the owner picks, build it on today's screens (only what was picked changes, the rest
  stays as it is) and show it recorded, before and after. **Real headers (2 Dec, the owner: "remember this for the rest of the videos we make"):** a drawing or a
  new moment never draws its own scores bar or score chips: it sits under the game's real header, the 2-team one or the
  3-8 one (with no TV, the phone's own), and points fly into that header's totals. **Result scenes (3 Dec, the
  owner):** each game's result is a full animated mascot scene, cinematic, with the detail of the Cocktail or Dish
  bar; one file that plays under the header or full screen with only the score boxes on top; nothing in front of a
  mascot in its own colour; **8 seconds at most** (the owner, for Secret Stakes: "have this as a rule as well").
- **Working lean (3 Dec, the owner: "going forward we do 1 game at a time so that we spend less token and make it
  faster").** One game at a time, never several builds in parallel. Recordings for the owner: 3 only, the TV with 2
  teams, the TV with 8 teams, and 1 phone. New sounds: one take, not three. Small feedback (add, remove, reorder):
  show a screenshot, not a recording, about 5 minutes per comment. The six-setups checks still apply.
- **Writing or changing content?** Read `docs/CONTENT-RULES.md` first and follow it; add the owner's new rulings
  there.
- **Showing the owner new content**: never a summary or table. Each item numbered and written out exactly: question,
  answer, accepted answers, notes, and the 4 options for Majority Rules (rulebook §0). The owner accepts, rejects or
  comments by number.
- **Commercial-phase and security to-dos**: `docs/COMMERCIAL.md`.
- **Live lines (16 Nov, the owner: "keep the way back handy")**: taps and screens also go on a faster live line;
  everything about them is in `docs/LIVE-LINES.md`. The way back: `LIVE_LINES = false` in `party/lib/liveLines.ts`
  (game only), and `docs/sql/2026-11-16-rollback.sql` (the database). The SQL that added them:
  `docs/sql/2026-11-16-apply.sql`. Read each game's count (in the doc) before deciding whether to keep them.
- **Push only when the owner says "push".** Commit locally meanwhile. Asked to push without it, answer only
  "Not pushed yet." (21 Nov).
- **Database changes need the owner's approval**: write the SQL to `supabase/migrations/` and a paste-ready copy to
  `docs/sql/`, and ask. Once the owner says yes, run it yourself with the Supabase tool; if the tool fails, the owner
  pastes the `docs/sql/` copy into Supabase's SQL Editor.
- **Every screen fits (11 Nov).** The TV on any screen shape (16:9, 16:10, a laptop's browser window); phones from
  360 wide (Galaxy) to 440 (iPhone Pro Max), and held sideways. Nothing off the edge, nothing cut off, no text on top
  of text, no sideways scroll. After changing a screen, check just those screens (`cd party && npm run screens -- tv
  roulette`, a part and a filter); the whole check (about an hour) only when the owner asks.
- **A room full of bots, on request (11 Nov).** When the owner asks for bot captains, players or a bot host in a
  room: `cd party && npm run bots -- CODE` (`--host`, `--teams 3-8`, `--players n`; docs/RUNBOOK.md). It's the live
  site: a few games at a time (the owner's yes), and only in rooms the owner opened. Just start it: no reading its
  code or testing it first, unless the owner asks (11 Nov).
- **The big tests run at night (29 Nov, the owner: "during the day we only focus on building").** By day: type checks,
  the quick checks of the one game touched, the screen check of just the screens changed, and the recordings. Keep a
  list of every change made in the day (`docs/TONIGHT.md`). The full run (`npm test` and the whole screen check) is at
  3am Dubai time (a scheduled task), or when the owner says "test tonight" before bed; fix what it finds overnight,
  commit, don't push. In the morning, a short overview of what was fixed; the owner says "push".
- Tests: `cd party && npm test` (engine tests, bank/map/type checks, simulated nights: 2 teams with and without a
  host, 3 to 8 teams, the lobby). Screens: `npm run screens` (docs/RUNBOOK.md, "Everyday jobs").
