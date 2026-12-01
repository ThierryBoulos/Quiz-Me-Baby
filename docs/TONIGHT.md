# Tonight's list: every change made today, for the night's full run (CLAUDE.md, "The big tests run at night")

Cleared each morning once the owner has the report.

## 1 Dec
- The kick-off show (the owner's pick: B, the roll call, with the Quiz Me Baby sign, a lively moving background): once a night right after Start, before "Tonight"; TV (2 teams, 3-8) and with no TV every phone; its music (mu-kickoff, a until the owner picks), the MC's "Are you ready to Quiz Me, Baby?!" and "Let's go!" (that line left the night's welcomes); components/Kickoff.tsx, lib/mcVoice.ts cuePlay; screens kick:2/3/8, kickph:2/8; saved nights 96/97 (welcome line only)
- Fix, no TV: "Play without TV" tapped right after the room opens kept its no-TV mark only by luck: the TV's count of questions left could land just after and wipe it, and the phone running the game then waited for a TV ("The TV hasn't answered"). The TV's lobby writes now keep the mark (components/NoTv.tsx markNoTv, useKeepNoTv, both engines). Found recording the kick-off with no TV; checked in a real game after.
- The name panel, option B (the owner's pick and comments, 1-2 Dec; components/NamePanel.tsx, the room page): tabs Teams · Sound · Host (only the ones you have; none for players and captains with a host); 2 teams: no scores bar on the panel, each team's card with its score big at its far right in its colour, the name a little smaller with its count under, every player (the list grows), you in gold with YOU, your captaincy (Step down, now asks first) in your card; 3-8: your name boxed in gold, every player, team names fit (FitLine); Host tab: a list (Adjust the scores, Skip this game, The TV died?, Stop hosting, Flagged), each opening today's sheet; Back to the game always at the bottom; more room under the name
- Sound behind the name: the host's only; with 2 teams and no host, Team A's captain's (was: the host and Team A's captain); a new slider, "Volume: sounds and music", lowers the sounds and effects, the tick and the music together, not the MC (settings fx, on top of Volume; lib/sound.ts, lib/mcVoice.ts; the TV's pub.snd.fx)
- 3-8 teams: the host can take a player out of the game (× after each name on the Teams tab), as with 2 teams
- Screen check: panel:host / cap / many, each tab (panel:host:sound, panel:host:host, panel:cap:host, panel:many:host); team names in the checks at 12 letters, the real limit
- Skip game (the owner): behind your name, the host's Skip this game (2 teams, no host: a captain asks, the other agrees); the game's points taken back, straight to the next game; on the TV only one small line on the next game's opening ("The host: Guess the Flag skipped, no points."), nothing while it's asked. Both engines (engine/core.js night/skip; lib/many/logic.ts skipGame); saved nights 100-102, 3-8 cases in sim/many.mjs
- The TV's four sound switches behind your name, the host's and Team A's captain's phones (components/GameControls.tsx); the screen check has panel:host/cap/many and agree:a/b
- The MC's "Ten seconds!" no longer draws on Math.random where no sound plays (the simulator's bots share it: night 99 had moved)
- The lobby's Sound button switches all four (MC lines, sounds and effects, clock tick, music), the owner's yes; turning Music back on (there or in Settings) brings back the screen's music (lib/mcVoice.ts soundAll, wanted)
- MC: "We have a new champion!" in place of "Champions! Unbearable! Champions!" (the old text and its files retired); the review page's New today keeps only what's still open; Dislike A/B/C on the Sounds tab
- Music options: the winner's moment (3), thinking music (1 of 3 made), sudden death (none yet): the ElevenLabs key's own cap was reached
- iPhone on silent: the game's tones play anyway on the TV or the no-TV game phone (lib/sound.ts unsilence: iOS 17 audioSession, older iPhones a silent loop). Check on a real iPhone
- TV lobby tip under the status: "No sound? Use Cast tab, or pick your speaker in the laptop's sound settings." (TV only; the screen check's lobby has it too)
- MC: 11 lines made again and "Time's up" cut (the owner's notes); Flat, Suspense and Let down restyled for every line; the leaderboard's music, 3 options for the owner (not wired yet)
- The MC's voice in the game in place of Imad (every setup: TV, and the no-TV game phone), the music (home, lobby, losers pick, end of night), Settings' Sound box (MC lines, Sounds and effects, Clock tick, Music, Test sound); Imad, his photo and the jingle retired; nights 96 and 97 saved again (only their MC lines changed). Check: every screen with a TV and with none (the bubble's gone from the TV's top), the Settings page
- The voice: 79 MC lines made (party/public/voice/mc) and 201 sound options (party/public/sounds, 67 effects x 3) plus 4 music tracks, for the owner's review; nothing in the game plays them yet
- The voice: the MC's lines' database (party/data/voice/mc-lines.json) and docs/VOICE.md (no game change yet; nothing reads them yet)
- Home: the line at the bottom is "Thierry Boulos · © 2026 · 1 Dec 2026" (no "Built by", no build code)
- With a TV too (the owner's "1, 2, and 5"): ride the points, the clock's last 5 seconds (pulse, one shake at 5) and the peeks play on every phone with a TV in the room as well (components/NoTv.tsx usePhoneMoments, true on the room page). The rest (the moments over the screen, the Majority Rules and Fool Me Twice reveals, the sound) stays no TV only. Check phones with a TV in every setup: the question and pick screens with the peeks
- The night's full check one part at a time (party/scripts/night.sh; the 3am task runs it part by part)
- Home (TV and laptops): no line across the screen under the sign; the stage floor fades in (.mq-floor)
- Majority Rules' reveal, TV and no-TV phones: the right answer starts in the same look as the others (no early give-away), then lights up green
- No TV, a round's opening on phones: the spotlights slower (2.6 s sweep), kept in the game (the owner's yes)
- The screen check's test night for Furthest pin: no landmark, as in the game
- Fool Me Twice's reveal (the owner's comments): the truth's card has a ring of chasing marquee bulbs (TV and phones); on phones the LIE!/TRUE! stamps sit higher, clear of the answer and the question; every team on the truth fits its card (8 teams: TV six then two, phone two rows of four). The screen check has a new screen in every setup: every team on the truth (sim/screens/dump.mjs, .extra.alltruth)

## 30 Nov
- The twerk redone: its back to the room, the bottom shaking (components/Mascot.tsx back view, components/cheers.ts); the reaction too
- Music's celebration: a real electric guitar at the belly, the rock-out lean (components/gameCheers.tsx, cheers.ts)
- Reactions: no "N left", a fifth tap not sent; new surprised face and clap; the confetti on its own, no mascot (components/Reactions.tsx, lib/react.ts)
- The leaderboard, the stripes, 2-8 teams: after every mini-game and standard round, on the next intro, TV and phones, no TV on phones (components/Leaderboard.tsx)
- The Auction, a round's result: the paddle and the spotlight (components/TvGame.tsx)
- Joining: the card lower, a mascot peeking over it (components/JoinForm.tsx)
- Celebrations: Fool Me Twice an eye mask on every mascot's eyes (new "eyes" spot), Don't Say the Same only "Shh!", Airport a white pilot's cap and "Ready for takeoff?"
- Celebrations: Rave Culture shades and a dance; Geography a desk globe on its head; worn props move with the mascot (components/cheers.ts follow); marches a size bigger and on top of everything (z 80)
- Roulette, comeback, Secret Stakes: a theme's celebration once the game's own has played (gameCheers withThemes; comeback pubs carry the theme)
- Leaderboard: arrows by the totals; no TV, the board across the whole phone
- Auction round result: fell short, the bidder sad with its paddle drooping
- Worn props (cap, mask, shades, laurels, crown, globe) drawn inside the mascot so they move with it (Mascot wear, gameCheers wornOf)
- Setup, every setup: one Games list (Standard Trivia inside, the 2-team design: components/GamesCard.tsx), no slots, 2 teams' points only, the extras (Comeback, Random night, Advanced/timers); Secret Stakes' line; the picker's wording
- Setup: Advanced settings back (the Comeback, then option tiles), rounds dropdown smaller, no 3-8 line, Random night 4-8 games; in game: "Up next" on intros (both setups), "4 trivia rounds + 13 games", host lines say game; How to Play (the owner's yes); Kony question
- THE LOSERS PICK, every setup: a switch in Advanced settings (only the counts of games and trivia rounds); Team A's captain picks first, then the team last on the scores (tied: picked least); the captain's menu (option C), the TV while they pick, the big sad mascot kicking a pebble; 30 s then random at Medium; Stakes and the Battle only on the last pick; 3-8 teams a trivia pick is two rounds. Engine: engine/core.js losers*, dealer withOnly/dealPick; lib/many/logic.ts losers*; lib/many/useTvMany.ts losersDeal/losersPickM; lib/tvGame.ts partyTrim; components/LosersPick.tsx, GamesCard LosersSwitch/LosersCard; checks (only when asked, the owner's "light testing"): node sim/losers.mjs, node sim/manytv.mjs losers, QMB_LOSERS=1 npm run screens -- losers
- Losers pick: the menu's tiles three to a row with the games' full names ("Guess the" off); How to Play: the losers pick (the owner's words)
- Settings: New questions first and Flag phones that leave on again on every TV, once (lib/settings.ts VERSION 5)
- Setup, Standard Trivia: its levels in Guess the Flag's chips (no "Difficulty", no Mixed), its settings closer together under a line, the lifelines a small On/Off; 3-8 teams "6 of 6 picked" as with 2
- Final screen: the winner's moment (components/FinalShow.tsx): 2 teams the close-up with a worn crown and the scores on the sides, 3-8 the podium on rays (2nd and 3rd the same height, names inside); winner happy, the rest sad; TV, and every phone with no TV; then straight into the chart (no sign in between); the chart's names get the room on the right
- Awards: One-way traffic is Biggest win; Furthest pin names the team only; no spoon (golden traces updated for the award lines only)
- Game time: a few seconds more per game and round for the leaderboard and the new visuals; the losers pick's estimate counts ~30 s per pick (lib/estimate.ts)
- Awards: the trophy shelf, one at a time (components/AwardShelf.tsx), TV and phones, every setup; a card behind each while it's up big; up to 8 with 3-8 teams; no celebration march on the final screen
- Slide up (the flag and the question gliding into the reveal): tried and backed out, the owner's no (kept in docs/LATER.md)
- Sounds, the owner's picks (lib/sound.ts): Game-show stab at every game's title, Shuffle and ding on the leaderboard, Sneaky on a steal, Drumroll then fanfare at the winner's moment, the Lounge (no snare, a walking bass) while the losers pick; TV only, as before
- Majority Rules' reveal, every setup: wrong first, right last (the wrong answers shake and sink one at a time, the fewest picks first, then the right one lights up); nothing else changed (the other games' answers as before) (components/TeamCalls.tsx answerLast nr)
- Majority Rules: "Who said what", a small button for the host (with no host, both captains) at each reveal and the result: every player in their team's colour, ✓ ✗ – per question, tap a number for who picked which (lib/minis/majority.ts mrEntry/mrLog, components/MajorityGame.tsx WhoSaidWhat)
- Awards, the owner's list (lib/awards.ts, both setups): up to 4 good and up to 4 cheeky ones, 8 at most; Back from the dead (on their own, not by The Comeback), Down to the wire, Bullseye, Best aim, Bulletproof, High roller, Best liars, Sharpest, Best thief, Biggest win, Auction hero, Captain Fantastic, one per game, Best bets last; cheeky: Least right, Fooled the most, Furthest pin, Wildest guess, Go Back to School (Closest To Wins' lowest); 3-8 teams now keep each Closest guess (Stats.guesses); saved nights updated for the award lines only
- Reactions: the database change is live (the owner's yes)
- Fool Me Twice's reveal, every setup: one card at a time (the owner's option A): each answer someone fell for big in the middle, the fewest takers first, the teams that fell for it on it, LIE! or OUR LIE, off it goes; the lies nobody picked together; the truth last, in gold, TRUE!; then today's list. TV plays it; no TV, every phone plays it; with a TV, phones say "Eyes on the TV" till it's over (components/Fool.tsx FoolRevealAll); the screen check waits for it (sim/screens/run.mjs)
- No TV, the TV's moments on every phone (the owner's picks; components/PhoneStage.tsx): the tumbleweed, the confetti, the steal (twice as quick), each game's celebration march at its result (the walkers stop in the middle: MascotParade narrow), on a see-through copy of the TV's stage at the bottom of the phone; the teams' mascots peek up over the question once their answer is in (PhonePeeks); Russian Roulette's bang flashes and shakes the phone; the night's plan comes in a line at a time
- 2-team standard trivia, phones: the answer on its tile with the fact under it (as every other game), "Nobody got it." under the table when nobody did; no TV: the spotlights hang from under the phone's header, the steal a little quicker than the TV's (not twice); the screen check page shows the night's plan on a phone (#intro:notv:<key>)

- "Nobody got it." under the table on every game's phones when nobody did (2 teams: every reveal but Majority, Fool, Stakes; 3-8: the player's table); no TV: the spotlights start below the header, the scores and the game's line; the steal's thief slower (0.65 of the TV's speed)
- Sound, no TV: only the phone running the game plays the TV's sounds (lib/sound soundHere; the room page wakes it on the first tap), plus the leaderboard's shuffle, the losers' lounge and Roulette's spin, clicks and bang on its phone screens; the TV page always plays
- No TV, Roulette's bang: a buzz in the hand on every phone (Android); the buzzer's own buzz was already in, every setup
- No TV, the last 5 seconds: the clock pulses red, one small shake of the screen at 5 (components/Clock.tsx)
- Fool Me Twice's reveal slower (about 3.5 s a card, the same pace for any number of teams), the lies nobody fell for not shown, "Gotcha!" under the named team that fell for it (3-8), a trumpet call for the truth (TV, no-TV game phone); the screen check waits up to 45 s for it
- The steal (2 teams, every setup): the first team's miss under "Steal for ..." (the owner's option A): their mascot, "Owls said", the answer struck through, WRONG; "No answer" with none; the phones' line says it too (lib/tv/view.ts pub.missed)
- Lifelines off for the night: no "No lifelines on a steal" on the TV; the Auction's and the Battle's rules don't say "No lifelines"
- No TV, ride the points on the phones: your team's "+N" and mascot fly into your number at the top (components/PhoneStage.tsx PhoneRide; 3-8: [data-pscore], "This game" during a game)
- No TV, Majority Rules' reveal on the phones: the four answers, wrong first, right last, then the fact (MajorityRevealPhone), both setups
- No TV, each game's opening on the phones (a version for the owner): curtains for a mini-game, the spotlights for a round (PhoneOpening)
- No TV, the peeks: 3-8 also on Secret Stakes' and Fool Me Twice's pick screens; the buzzer games peek the team that buzzed (2 teams and 3-8), as on the TV
- Game time: Fool Me Twice's card-by-card reveal counted, more cards with more teams (lib/estimate.ts foolCards)
- How to Play (the owner's yes): with lifelines off for the night, the lifelines sentence and its list are left out, no words changed; the TV puts the host's switch in the lobby's state (room.state.lifelines), the phone setting up uses its own
- Night test (1 Dec, 3am): npm test passes after two fixes (three font sizes back on the type scale: the losers pick's team tag 20, the phone shelf's award lines 10 and 12; the 3-8 saved nights take the new award list, only their award lines changed). Whole screen check: TV 1105, phones 13,080 (Galaxy, iPhone, Pro Max, sideways), 0 flagged once the end of the night waits for all 8 awards (the check's wait 12 s -> 26 s; the 34 TV flags were pictures taken mid-awards). The check can now run one phone at a time (SCREENS_PHONES=iphone|promax), as the cloud machine restarts every hour or two
## 29 Nov
- Peeks: one team at a time, then together at each team's own spot, top and sides, every game (TV, both setups)
- Buzzer up to 4 teams, typed 5-8: What Do You See?, Cocktail or Dish, Airport (engine, TVs, phones, host, sims)
- How to Play: Airport, Cocktail, What Do You See? (the owner's words)
- 2-team host What Do You See? sideways: smaller picture
- Celebrations a second sooner; the twerk; a celebration of its own for every mini-game and theme (components/gameCheers.tsx)
- Reactions on results (components/Reactions.tsx, lib/react.ts), both setups, TV and no TV; the 'react' tap kind is live (the owner's yes, SQL run 30 Nov)
