# The sound map

The owner, 2 Dec: "a very clear mapping of which sound and music and animation goes where, so nothing overlaps between
the sounds, the MC and the music, and everything is timed perfectly with what's moving on the screen; which MC line goes
when there's a massacre versus not."

The map is `party/data/voice/soundmap.json`. It is shown as a tab on the MC lines review page. This page says how to read
it and what it found. It was built by hand from the code on 2 Dec. Nothing in the game was changed to make it.

## How to read it

The night is split into 40 moments, in the order they come: the lobby, the kick-off, Let's go, a question, the clock,
an answer, a steal, a mini-game's reveal, a result, the leaderboard, the twerk, half-time, the Comeback, the last round,
sudden death, the winner, the end of the night. Each moment has:

- **when**: what makes it happen.
- **length_s**: how long it lasts, in seconds (empty when it depends on the game).
- **setups**: which setups it's in (2 teams with a host, 2 teams with no host, 3 to 8 teams; TV and no TV).
- **beats**: what moves on the screen and when, in seconds from the start of the moment.
- **layers**: four layers: **music**, **effects** (the short sounds), **tick** (the clock's last 10 seconds) and
  **mc** (the MC's lines). Each layer has two lists:
  - **today**: what the game plays now, and when (t, in seconds from the start of the moment).
  - **picked**: what belongs to this moment and isn't in the game yet. For the sounds and music, the owner's picks
    from the sounds page (the option, its file, its length, the owner's note). For the MC, the lines written or made
    for this moment that nothing says yet. Each one says its status: "picked, not wired in yet", "not picked yet"
    (with all its options), "removed by the owner", or "wired in".
- **clashes**: the overlaps you can see from the timings: two layers starting within about 300 ms of each other, the MC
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
- **What the sounds are today.** Every effect is a built-in tone the browser makes, no sound file. The only sound
  files playing today are the music (the lobby, the kick-off, the twerk, the losers pick, the end) and the MC.
- **The MC never talks over himself.** His lines wait their turn, a quarter of a second apart. So two lines never
  overlap, but a line can come late, after the picture it was meant for.
- **When the MC speaks.** 0.9 s after his moment, unless the moment says otherwise (4.5 s on the final screen).
- **Music under the MC.** The music dips to 30% while he speaks (the kick-off and twerk music to 45%).
- **The research recommendation** (no music under the rules, the question or the reveal; music dips under the MC; the
  tick only in the last 10 seconds): today there is no music under a question or a reveal at all, and the tick is
  only in the last 10 seconds. The one place music plays under the rules is How to Play with no TV (below).

## Massacre or not: which line, when

| When | 2 teams | 3 to 8 teams |
|---|---|---|
| A mini-game won by one team (also the Auction and the Battle) | "That's a massacre!", every time | "Game over. Did that hurt? It looked like it hurt." |
| A mini-game tied | "Tied! Points for everyone, glory for nobody." | the same |
| Russian Roulette with nobody above 0 | the tied line | the tied line |
| A round of questions ends | totals 5 or more apart: "That's not a gap. That's a canyon."; 1 apart: one of the two close lines; tied: "Tied! It's anybody's night."; 2 to 4 apart: nothing | nothing |
| The Comeback's announcement | "Okay, we can now call this a massacre… Someone in this room actually went to school." (not made yet: silent) | the same |

The catch: with 2 teams the game calls it a massacre when the loser got 0 and the winner 2 or more, and a won mini-game
always pays 2 and 0. So **every** won mini-game is "a massacre" today, even 3 legs to 2, and "Game over. Did that hurt?"
is never said with 2 teams. With 3 to 8 teams it's the other way round: "That's a massacre!" is never said.

## The main clashes found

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
    standoff's own "This town ain't big enough…" lines aren't made yet.
11. **The last round**: the bang at 3.3 s, "The last round!" at 3.4 s, 100 ms apart.
12. **The winner's moment**: the fanfare the owner asked to remove still plays (0 to 4.6 s); the MC starts at 4.5 s
    and his three lines run to about 16.6 s, over the chart and the awards; the end music comes in at 14 s under him.
13. **The Cocktail or Dish (2 teams)**: the points' chime at 2.55 s, about 2 s before the bar's points actually land;
    the win tone, the pours and the MC all at once.
14. **The losers pick**: its music starts at once under the leaderboard, with the leaderboard's sounds and line over it.
15. **How to Play with no TV**: the phone running the game keeps its lobby music and lobby lines going under the rules.
16. **Unsure, worth a recording**: the Comeback's montage may start under the leaderboard and before half-time (the
    code checks half-time's start a moment too early). And "Time's up! Somewhere, a snail is laughing." has a file only
    0.94 s long: it may be cut off.

## Silent today, by design or because something isn't made

- Half-time is completely silent: no music, and both its MC lines are still to be made.
- The Comeback's announcement line isn't made; the montage's "It's comeback time!" is.
- The lifelines: the game asks for a lifeline line but none are wired in (they're made and waiting).
- With 3 to 8 teams the MC says nothing on a single right or wrong answer: only nobody or everybody at a reveal.
- Many made MC lines are waiting for a moment to be wired in: the games' titles, the themes, the first flag or map,
  Russian Roulette's, Fool Me Twice's, Majority Rules', the Auction's, the buzzer's. Each is listed under its moment's
  "picked".

## Keeping it right

The map describes the code as it was on 2 Dec. When a moment's sound, music or MC changes, its entry here changes too
(the timings, the conditions, and whether a line is made). The lines' words and whether they're made come from
`party/data/voice/mc-lines.json` and `party/public/voice/mc/`; the picks from `party/data/voice/sounds.json`.
