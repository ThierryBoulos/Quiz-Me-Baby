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

`party/data/voice/sounds.json` holds every sound: its name (`s-correct`, `m-happy`, `mu-lobby`), when it plays, the
description it's made from, its length and its file (`party/public/sounds/<id>.mp3`). `scripts/make-sounds.py`
makes them (`effect`, `music`, or `redo` with names). Game sounds (today's tones, to replace), mascot sounds, a
studio audience, and music: the opening, the lobby, the losers pick, the end of the night.

ElevenLabs' free plan: 10,000 credits a month (a sound effect about 40 credits a second); no commercial use, so the
ones the owner accepts are made again once on a paid month before the game is sold (docs/COMMERCIAL.md). The key is a
network secret on the cloud environment (`api.elevenlabs.io`, header `xi-api-key`), restricted to sounds.

## The MC's limit (1 Dec, later)

On the free tier, Google gives this voice **10 lines a day**, not 100 (the 100 was the paid tier). The paid tier:
about $10 a million audio tokens, 32 a second: all the lines for about 25 cents.
