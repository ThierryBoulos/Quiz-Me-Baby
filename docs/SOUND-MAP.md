# The sound map

The owner, 2 Dec: "a very clear mapping of which sound and music and animation goes where, so nothing overlaps between
the sounds, the MC and the music, and everything is timed perfectly with what's moving on the screen; which MC line goes
when there's a massacre versus not."

The map is `party/data/voice/soundmap.json`. It is shown as a tab on the MC lines review page. This page says how to read
it and what it found. It was built by hand from the code on 2 Dec; the same evening the owner's picked sounds went into
the game and the clashes it found were put right ("What changed on the evening of 2 Dec", below), and the map's "today"
layers were brought up to date.

## How to read it

The night is split into 39 moments, in the order they come: the lobby, the kick-off, Let's go, a question, the clock,
an answer, a steal, a mini-game's reveal, a result, the leaderboard, the twerk, the Comeback, the last round, sudden
death, the winner, the end of the night (half-time is gone: the owner, 2 Dec night). Each moment has:

- **when**: what makes it happen.
- **length_s**: how long it lasts, in seconds (empty when it depends on the game).
- **setups**: which setups it's in (2 teams with a host, 2 teams with no host, 3 to 8 teams; TV and no TV).
- **beats**: what moves on the screen and when, in seconds from the start of the moment.
- **layers**: four layers: **music**, **effects** (the short sounds), **tick** (the clock's last 10 seconds) and
  **mc** (the MC's lines). Each layer has two lists:
  - **today**: what the game plays now, and when (t, in seconds from the start of the moment).
  - **picked**: what belongs to this moment. For the sounds and music, the owner's picks from the sounds page (the
    option, its file, its length, the owner's note). For the MC, the lines written or made for this moment that
    nothing says yet. Each one says its status: "wired in", "picked, not wired in yet" (and why), "not picked yet"
    (with all its options), or "removed by the owner".
- **fixed**: the clashes put right on the evening of 2 Dec (and that night, marked "2 Dec night"), and how.
- **clashes**: the overlaps still there, from the timings: two layers starting within about 300 ms of each other, the MC
  over a sound or music at full level, the tick against "Ten seconds!", a sound that plays before or after what it
  belongs to on the screen.
- **notes**: what changes with 2 teams or 3 to 8, a host or no host, a TV or no TV.

For the MC, each entry says **under which conditions** the line is said (massacre or not, first right, nobody got it,
a steal, tied, a lead change…), and lists every line it can pick from, word for word, with **made** (its sound file is in
`party/public/voice/mc/<id>.mp3`) and its length in seconds. A line that isn't made is skipped by the game, so that
moment is silent until it is.

## Things that hold everywhere

- **Where it plays.** With a TV, every sound is on the TV and the phones are quiet. With no TV, only the phone running
  the game plays; every other phone is quiet. Nothing found plays on two screens at once. A few small sounds are on the
  TV only and so missing with no TV: the lobby's tap when a player joins, the Lead change banner's whoosh and the
  coins as a total counts up (2 teams), the points' chime on a result and the pours of the old glasses (3 to 8 teams).
- **What the sounds are.** Every effect the owner picked plays its file (`party/public/sounds/<id>.<option>.mp3`),
  through the same mixer as the rest: Settings' Sounds and effects switch, the volume, the sounds-and-music slider,
  iPhones too, and only where the game's sounds play. The files are fetched once, at the first tap. Their levels are
  evened out by `python3 party/scripts/sfx-picks.py`, which writes `party/lib/sfxPicks.ts` from the sounds page's picks:
  run it after the owner picks. A built-in tone plays only where nothing is picked; a sound the owner removed plays
  nothing. The wrong answer: F and E take turns. A phone flagged (it left the game screen) gets the soft tap, never the
  wrong answer's "nope" (2 Dec night).
- **The MC never talks over himself, and never too often (2 Dec night, the owner: "too many and too close").** At most
  one line in any 4 seconds, and two in any 10 (`lib/mcVoice.ts`, MC_GAP, MC_WINDOW). A line isn't said late: when two
  come together the one that matters most is said and the other left out (a lead change, a steal, then right, time's
  up, nobody or everybody, a round's score, last place, then wrong and "Ten seconds!", then a roast and the lobby's
  lines); the lines that must be heard wait for their turn instead: the welcome, a round's number, a game won or tied,
  the Comeback, the last round, sudden death and the standoff, the night's end, the kick-off's. A roast now takes the
  wrong answer's place (one line, then the rimshot), and a steal is one line, "Steal time!", its outcome a second line
  only when it comes 4 s or more later. No wrong-answer line while a call is being contested. A line is only said when
  it's new: lines older than 4 s when a screen first sees them (a reload, a new night, a phone taking over) are not
  said again.
- **When the MC speaks.** A beat after his screen is seen, and after that screen's own sounds: an answer card 1.9 s
  (2.9 s where points land, 3.7 s after a steal), a game's result 3.4 s (3 to 8 teams 2.6 s), a reveal with the
  tumbleweed or the confetti 3 s, a game's title 2.6 s (the night's welcome 3 s, as the opening sting ends), time's up
  1.8 s, anything else 0.9 s. Never under one of the night's moments (the leaderboard and the twerk, the last round, the Comeback's montage, the standoff, the cocktail bar, the winner's moment): his screen's lines wait for it to
  go, then come 0.9 s after.
- **Music under the MC.** The music dips to 30% while he speaks (the kick-off and twerk music to 45%).
- **The research recommendation** (no music under the rules, the question or the reveal; music dips under the MC; the
  tick only in the last 10 seconds): the owner's thinking music plays under a running clock, at 40% of the music level
  (just under the MC and the sounds; it was 12%, far too low: the owner, 2 Dec night), and is gone before the last 10 seconds, at the reveal and while paused; nothing under the rules (with no
  TV, the phone reading How to Play stops its lobby music).

## Massacre or not: which line, when

| When | 2 teams | 3 to 8 teams |
|---|---|---|
| A mini-game won by one team (also the Auction and the Battle) | a massacre (below): "That's a massacre!"; closer: "Game over. Did that hurt? It looked like it hurt." | the same; a massacre with 3 to 8: every other team got no points this game, or the winner twice the next best and 3 ahead |
| A mini-game tied | "Tied! Points for everyone, glory for nobody." | the same |
| Russian Roulette with nobody above 0 | the tied line | the tied line |
| A round of questions ends | totals 5 or more apart: "That's not a gap. That's a canyon."; 1 apart: one of the two close lines; tied: "Tied! It's anybody's night."; 2 to 4 apart: nothing | nothing |
| The Comeback's announcement | "Okay, we can now call this a massacre… Someone in this room actually went to school." (made 3 Dec) | the same |

**The rule (2 Dec evening).** A won mini-game always pays 2 and 0, so the points can't tell a thrashing from a close
game; the game's own score can: its legs (Fool Me Twice's and Russian Roulette's points; the Battle's answers). It's a
massacre when the losing team got nothing at all (2-0, 3-0, 5-0) or lost by 3 or more (4-1, 5-2); anything closer
(3-2, 3-1, 2-1) is "Game over. Did that hurt? It looked like it hurt." Before, every won 2-team game was "a massacre",
even 3 legs to 2, and with 3 to 8 teams "That's a massacre!" was never said.

## What changed on the night of 2 Dec (the owner's notes on the sounds)

- **The thinking music** under a running clock: 40% of the music level, up from 12% (far too low); it still dips
  under the MC, goes before the last 10 seconds and fades at the reveal.
- **The clock's tick**: one tick for all of the last 10 seconds, the one that played in the last 3 (s-tick-last C);
  the other tick (s-tick A) is gone.
- **The MC, not too many, not too close**: one line in any 4 seconds, two in any 10; the one that matters more is
  said, the other left out, never said late. A steal: "Steal time!" alone (no wrong-answer line or roast before it),
  and its outcome only 4 s or more after it. A roast takes the wrong line's place.
- **Never a "nope" on a flag or a contest**: a flagged phone gets the soft tap, not the wrong answer's sound; while a
  call is contested no wrong-answer line is said.
- **"Plot twist, new leaders!" on the first screen**: the TV said again whatever lines it had last, when its screen
  came up (a new night after Play again, a reload, a phone taking over with no TV). Lines are now only said when
  they're new (4 s at most), a new night starts with none, and a new leader is only said where points are won: not on
  a game's opening or its leaderboard (the twerk says it there), not on the final, not when the scores are set by hand
  or a game is skipped.
- **Half-time is gone**, with its music, its lines and its screen checks. The Comeback's montage, which waited for it,
  now starts the moment the leaderboard at its intro goes: the same point in the night, without half-time.
- **The last round** starts 1 s before the leaderboard there goes, over it: the last round first, then the game's
  title (the title used to show first).
- **The standoff's shot**: a cartoon western revolver shot (s-shot, made with ElevenLabs: A, B, C on the sounds page;
  A picked: the sharpest crack, one shot, the shortest tail) at the exact moment the mascots fire, 2.98 s.

## What changed on the evening of 2 Dec

**The owner's picks, in the game.** Effects: the show's opening sting (the night's first game), the title's sting and
the spotlights' sweep, right, wrong (F and E taking turns), the drumroll (its hit on the stamp), the tick and the last 3
seconds' tick, time's up, the points' chime and the coins, a game won, the tumbleweed's and the confetti's sounds, the
lead change banner's, the buzzer, the gavel, the bets, Double Points, Call a Friend, Fool Me Twice's cards, its LIE!
stamps and the truth's trumpet, the thief, the barrel's spin, the click and the bang, the pours, the Battle's bell, the
rimshot after a roast, the soft tap. Music: the leaderboard's, the winner's moment's (in place of the fanfare), the
thinking music, sudden death's, the standoff's, the last round's, the Comeback montage's (A).
Removed, nothing plays: the fanfare, the lobby's tap as a player joins, and the rest the owner removed.
**Not wired in yet** (each says why in the map): a team climbing the leaderboard (it would land with the board's music
as the rows move), the pins landing, the departure board's flaps, the jinx, an answer dropping away, the Comeback's
"made it", the mascots' and the crowd's sounds (each would land on a moment that already has its sound and the MC:
where each goes, and how rarely, is for the owner to pick).

**The clashes below, put right** (the numbers are the list's): 1 and 2, a game's opening, its sound and its round line
wait until it's seen; 3, the board has its own music (the shuffle only with Music off), the last-place line after the
crown, and none when every team is tied; 4, a right-answer sound on the stamp and the MC after the stamp and the chime,
the banner's sound half a second after the chime; 5 and 7, the moments' sounds first, the MC after them, no tumbleweed
sound after a WRONG stamp; 6, the first tick waits for "Ten seconds!"; 8, the leg's line said at the reveal, its sound
on Next left out; 10, the sudden death line after the standoff; 11, "The last round!" 0.6 s after the bang; 12, the
fanfare gone, the winner's music in its place, the MC after the moment, the end music after him; 13, the cocktail
bar's sounds with its own winner and points, the MC after it; 14, the losers music after the leaderboard; 15, no music
under How to Play. Put right that night: 9 (the steal: one line, "Steal time!"). Still there: 16.

## The main clashes found (2 Dec, before the evening's changes)

1. **The next game's title sound and round number play under the leaderboard.** After every result, the next game's
   title comes up and the leaderboard covers it at once for 7.6 s. The title's stab (0 s), "Round three!" (0.9 s)
   and the curtains or spotlights all happen underneath, unseen; when the leaderboard goes, the title just sits there,
   silent. Only the night's last game waits (for the last round's moment), and sudden death with 3 to 8 teams.
2. **2 teams: the first game's stab plays at Start**, together with the kick-off music, because the first game's
   title is already under the kick-off. With 3 to 8 teams the first game has no stab at all.
3. **The leaderboard's bell rings early.** "Shuffle and ding": the ticks at 2.2 s, the bell at 3.0 s, but the crown
   lands at 3.6 s, which is exactly when the last-place line starts, under the bell. A last-place line is said at
   every leaderboard, even when the teams are tied.
4. **The answer card (2 teams): the MC lands on the stamp.** The drumroll's hit and the RIGHT or WRONG stamp at
   0.82 s, the MC at 0.9 s. There is no right-answer tone at all on a round's right answer today, only the drumroll's
   hit and then the points' chime at 2.07 s, which lands while the MC is still talking. A lead change adds the banner's
   whoosh at the same 2.07 s.
5. **The moments' own pictures and the MC start together.** The tumbleweed, the confetti and the thief all come in
   at 0.9 s, the same instant as the MC. The thief's "Sneaky" tone and the MC's stolen line start at exactly
   the same time.
6. **"Ten seconds!" and the tick at 10 start at the same instant**; the line covers the ticks at 10 and 9.
7. **Time's up with no host (2 teams)**: the bells (0 to 2 s), the drumroll at 1.0 s, the wrong tone at 1.82 s,
   the MC and the tumbleweed at 1.9 s, then two or three lines in a row.
8. **A mini-game's "Nobody got it" / "Both got it" line comes on the next question.** With 2 teams the leg is
   called when Next is tapped, and the next question comes up at once, so the right-answer tone and the MC's line land
   on the new question with its clock running. With 3 to 8 teams the right-answer tone does the same.
9. **The steal (2 teams, a host)**: the wrong line, sometimes a roast, then "Steal time!": up to about 10 s of talking
   over the start of the steal's clock.
10. **Sudden death**: 2 teams: the sudden death line (7.6 or 8.8 s long) starts 0.9 s into the 5 s standoff and runs
    over the draw and the sign; 3 to 8 teams: it's said under the leaderboard, before the standoff even starts. The
    standoff's own "This town ain't big enough…" lines (made 3 Dec, about 3.5 s) start at 0.2 s, under its music.
11. **The last round**: the bang at 3.3 s, "The last round!" at 3.4 s, 100 ms apart.
12. **The winner's moment**: the fanfare the owner asked to remove still plays (0 to 4.6 s); the MC starts at 4.5 s
    and his three lines run to about 16.6 s, over the chart and the awards; the end music comes in at 14 s under him.
13. **The Cocktail or Dish (2 teams)**: the points' chime at 2.55 s, about 2 s before the bar's points actually land;
    the win tone, the pours and the MC all at once.
14. **The losers pick**: its music starts at once under the leaderboard, with the leaderboard's sounds and line over it.
15. **How to Play with no TV**: the phone running the game keeps its lobby music and lobby lines going under the rules.
16. **Unsure, worth a recording**: "Time's up! Somewhere, a snail is laughing." has a file only 0.94 s long: it may be
    cut off. (The Comeback's montage under the leaderboard: put right on 2 Dec night, it starts as the board goes.)

## Silent today, by design or because something isn't made

- The lifelines: the game asks for a lifeline line but none are wired in (they're made and waiting).
- With 3 to 8 teams the MC says nothing on a single right or wrong answer: only nobody or everybody at a reveal.
- Many made MC lines are waiting for a moment to be wired in: the games' titles, the themes, the first flag or map,
  Russian Roulette's, Fool Me Twice's, Majority Rules', the Auction's, the buzzer's. Each is listed under its moment's
  "picked".

## The plan (4 Dec): every sound and every MC line placed
The owner: every sound and every line gets its place, the MC not too often and at the right moment, lines taking
turns, and music under the quizzes. It is in `party/data/voice/soundmap.json`, under `plan`, and on the MC page's
Sound map tab:
- `rules`: when the MC speaks (never too close; who wins a moment; right and wrong on every other answer; roasts;
  one filler a round; a game's opening, two lines at most; one line a leg in the mini-games; taking turns; never under
  a scene). Each says whether it is in the game today or still to build.
- `lines`: all 237 lines, each with its moment, when, how often and its status. `sounds`: every sound, the same way,
  with the reason for each one left out.
- `music`: the quiz bed (the thinking music made into a 2-minute loop, low, under every round and mini-game; it dips
  under the MC and the stamps, and fades out before the scenes and the night's moments). To build.
- `short`: the owner's short list: what I recommend leaving out, and the questions only the owner can answer.
- `scenes`: each result scene's sounds, second by second, with 2 and 8 teams.
Fixed on the way (4 Dec): the Battle's clash is a real sound now (s-clang); a level asked of a built-in sound is kept
(the Fool clicks, the Drop the Pin whoosh played full); Secret Stakes and Majority Rules no longer get the game's win
sound on top of their scene's own; Secret Stakes with 5 to 8 teams and the Auction with 4 or 5 lots end by 8 s; the
owner's picks for the scene sounds (3-4 Dec) are in the game.
Added the same evening (4 Dec): Don't Say the Same as Me's scene, the fortune teller's tent, with its sounds in
`scenes` (the new hum, s-om, made in one take as the owner asked; a-magic; the shuffle; s-cardflip at each question);
and a new MC line for sudden death's later questions, "Still tied! Another question." (mc-still-tied-another-question:
the opening line now plays on the first question only).

The owner's answers on the short list (4 Dec, evening): left out c-aww, c-boo, c-laugh, m-giggle, m-snore, s-climb,
mc-buzz and mc-captains-lock-it-in; kept as rare fillers m-peek (a game's first peek, 1 game in 3), m-gasp (a missed
steal, at most twice a night), m-oops (a mascot trips in a walk-on, once a night at most) and m-dance (one mascot
dances in a march, once a night at most); the two "[team name] …" digs at the last team kept, at most one sting a
night. "Is it Chad?" goes on any flag at random, even mid-guess, never on Chad or Romania. The Auction's "30 seconds"
line when time runs out before the bidder has named them all. Lines made again: What Do You See? (v5), How many can
you name? (v4: the question plain, "Place your bids!" excited), Round twenty-three (v3).

For later (the owner: "good idea, note it"): one music bed per game (a western feel under Roulette, a casino under
Secret Stakes, and so on); one bed for now.

## Keeping it right

The map describes the code as it was on the night of 2 Dec. When a moment's sound, music or MC changes, its entry here changes too
(the timings, the conditions, and whether a line is made). The lines' words and whether they're made come from
`party/data/voice/mc-lines.json` and `party/public/voice/mc/`; the picks from `party/data/voice/sounds.json`.
