# The voice (1 Dec 2026)

The game's spoken voice: the MC's lines, and the questions read aloud. Imad (the text MC in a bubble) retires
completely as the voice comes in: his name, face picture, bubble, lines and code. His switch becomes **MC lines** in
Settings, under Sound, on from the start (the owner, 1 Dec).

## Two voices, two Google services

| | The MC's lines | The questions read aloud |
|---|---|---|
| What | Short host lines at set moments (`party/data/voice/mc-lines.json`) | Each question's text, as it goes up |
| Google service | Gemini API, through AI Studio (`generativelanguage.googleapis.com`) | Cloud Text-to-Speech (`texttospeech.googleapis.com`) |
| Voice | Gemini **Sadachbia**, with a description per line (below) | **en-US-Chirp3-HD-Sadachbia**, plain (this service takes no description) |
| Free limit | 100 lines a day, 10 a minute (the owner's AI Studio page, 1 Dec) | 1 million characters a month ([pricing](https://cloud.google.com/text-to-speech/pricing)); $30 a million after that |
| Key | A secret on the cloud environment, for its host only; a project with no billing | A secret on the cloud environment, for its host only; restricted to Text-to-Speech |

Neither key is ever in the code, a file or a report. Players' phones never call Google: every line and question is
made once, saved as a sound file, and the game plays the file.

## The MC's lines: the database

`party/data/voice/mc-lines.json` holds every line:

- `id`: the line's fixed name (`mc-oh-no-no-no`): its file is `party/public/voice/mc/<id>.mp3`, and its note on the
  review page is kept under it, so a line keeps its name when the numbers move;
- `line`: the words said, exactly; `[team name]` where the game says a team's name first (or after);
- `when`: the moment it plays, and which lines it takes turns with;
- `style`: how it's voiced; `styles` gives each style's description; `also`: anything more for that line alone (a
  pause, which word to stretch). What Google is sent: the `voice.base` description, the style's description, the
  `also`, then the line;
- `from`: Imad's (kept word for word or cut down) or new; `batch`: the day it's made; `status`: to review, made,
  approved.

Deleted lines (the owner, 4 Dec: hook-line-and-sinker, beep, buzz-scream-your-answer-out-loud) stay in the file's
`deleted` list with status "deleted"; their sound files move to `party/public/voice/mc-deleted/`, out of the game.
Where each line plays, and how often: `party/data/voice/soundmap.json` ("plan"), docs/SOUND-MAP.md.

Rules (the owner, 1 Dec): no doubled letters to stretch a word (Google reads "Welcomeeee" as "Welcome-y"): say it in the
description instead. Lines that need a team name come last.

The review page, with the owner's note boxes: https://claude.ai/artifact/WAAKBMuVDLxNkXhdhrVRHH

### Making them

Each day: up to 90 lines and 10 kept for retakes, 9 a minute. A day's count starts again at midnight California
time (12 noon Dubai).

## The questions read aloud: the budget

Characters in the bank on 1 Dec (the question's text only):

| | Questions | Characters |
|---|---|---|
| Standard questions | 1,355 | 86,600 |
| Majority Rules (question and its 4 answers) | 185 | 18,100 |
| Fool Me Twice facts | 100 | 9,100 |
| Closest To Wins, Auction, Don't Say the Same, Map, Airport | 241 | 9,300 |
| The owner's 600 new questions (at today's average, 64 each) | 600 | 38,400 |
| **Total** | | **about 161,500** |

That's about a sixth of the free million for one month. Reading the answers and facts too would add about as much
again, still well inside.

## The team names, said live (day 3)

A team's name is only known on the night, so it can't be made in advance. The plan:

1. When the host starts the game and round 1 begins, the TV sends each team's name (8 at most) to the game's own
   server. Nothing says a team's name before round 1 (the owner, 1 Dec), so every name is ready before it's needed.
2. The server checks the database for that name already said. If it's there, it's used; if not, the server asks
   Google (the MC's voice: "Say the team's name like a game show host"), saves the sound file in Supabase's file
   store, and notes it in a new table, so the same name is never made twice.
3. The TV plays the name, then the line ("[team name] … take the lead!").
4. Team A to Team H (the names a team has until it picks its own) are made in advance, with the day 3 lines.

What's needed, the owner's part:

- **The key on Vercel**: the server runs on Vercel, so the AI Studio key goes in the Vercel project's settings
  (Environment Variables, `GEMINI_API_KEY`), typed there by the owner, never in a chat.
- **A yes for the database change**: a table of names said, and a file store for their sound files
  (`supabase/migrations/` and a paste-ready copy in `docs/sql/`, as always).

Rude team names are said like any other (the owner, 1 Dec). Names are sent to Google to be voiced. The names count against the same 100 a day as the MC's lines.

## The sounds and the music (ElevenLabs, 1 Dec)

`party/data/voice/sounds.json` holds every sound: its name (`s-correct`, `m-happy`, `c-cheer`, `mu-lobby`), when it
plays, which of today's sounds it replaces (or new), and for an effect **three options (a, b, c), each made from its
own description**, for the owner to pick from: `party/public/sounds/<id>.<a|b|c>.mp3`. Each option keeps its
versions (when, the description, the model, the plan, the credits). `scripts/make-sounds.py` makes them
(`effects`, `effects ID ...`, `redo ID.a ...`, `music`).

How an effect is made (the first ones came out cut off: the owner, 1 Dec): the newer model
(`eleven_text_to_sound_v3`), the description followed closely (`prompt_influence` 0.55), room asked for round the
sound, then the script takes the silence off the front, keeps the natural tail (a single hit like a tick: only the
first hit, the model repeats it to fill the time), evens the volume to one peak, and gives it 40 ms of quiet before, a
soft fade and 120 ms after. Descriptions say what the sound is, what makes it, how it starts and how it ends.

Plans: effects are made on Starter (the commercial licence for sound effects; about 10 credits a second). The free
plan's licence covers speech and music only: the 32 effects first made on it were deleted (1 Dec); the 4 music
tracks were made on it and stay. The key is a network secret on the cloud environment (`api.elevenlabs.io`, header
`xi-api-key`).

Music with options (1 Dec, later): the leaderboard (7.6 s), the winner's moment (6.8 s), thinking music (60 s loop)
and sudden death (30 s loop), three options each. A cue is cut to its scene and faded; a loop is asked a few seconds
longer, its first 3 seconds crossfaded into its end (done in two files: in one ffmpeg filter the crossfade waits
forever and writes nothing; 6 loops were lost to that before it was found). Music costs about 12.5 credits a second.
The key has its own credit cap in ElevenLabs (10,000), separate from the plan's: when it is reached, every call
fails with 401 quota_exceeded until the owner raises it (ElevenLabs, Developers, API keys, the key's credit limit).
The review page's Sounds tab also has Dislike A/B/C (review doc `{pick, dislike: ["a", ...]}`): a disliked option's
kind of sound is dropped when new versions are made.

The kick-off show (1 Dec): its music is mu-kickoff (the big hit at 4.4 s as the sign lands; the owner's pick, B, 2 Dec,
made again at 8.5 s when the show was lengthened to hold the sign; its 7-second first version is kept in sounds.json's versions), played once by lib/mcVoice.ts cuePlay at the music volume, under the MC; the MC
says "Are you ready to Quiz Me, Baby?!" at 0.4 s and "Let's go!" at 4.55 s (components/Kickoff.tsx). The twerk's
music, mu-twerk (4 s, a mocking "la la la"), waits for the owner's pick of the twerk itself.

Not wired into the game yet: the owner picks first (the review page's Sounds tab), then the picked files replace
today's tones in `party/lib/sound.ts`, in every setup.

## The MC's limit (1 Dec, later)

On the free tier, Google gives this voice **10 lines a day**; with prepaid credit (the owner put $5 in, 1 Dec) it's
100 a day, about $10 a million audio tokens, 32 a second: all the lines for about 25 cents.

## In the game (1 Dec)

- **The MC** (`lib/mcLines.ts`: which lines go with which moment; `lib/tv/mc.ts` and `lib/many/mc.ts`: the moments, at
  the same places Imad spoke; `lib/mcMade.ts`: the lines that have a file, written by `node scripts/mc-made.mjs` after
  each batch). Played by `lib/mcVoice.ts` through `components/McVoice.tsx` (the game), `components/LobbyAudio.tsx`
  (the lobby: a line about every 40 seconds), the leaderboard (last place) and the clock ("Ten seconds!", half the
  time). Where the game's sounds play: the TV; with no TV, the phone running the game.
- **The leaderboard's music** (1 Dec): three options of 7.6 seconds, the scene's own length (`mu-leaderboard.a/b/c`), for the owner to pick; then it plays with the leaderboard.
- **The music**: the opening (home screen, on a TV or laptop, from the first tap), the lobby, the losers pick (in place
  of the old lounge tune), the end of the night (after the winner's moment and the awards). It dips while the MC speaks.
- **Settings, Sound**: MC lines, Sounds and effects, Clock tick (last 10 seconds), Music (each on to start), the volume,
  and Test sound (each one that's on, in turn). Imad's switch, bubble, photo and lines are gone; so is the jingle.
- The sound effects stay the browser's own tones until the owner has picked from the new ones (the review page).
