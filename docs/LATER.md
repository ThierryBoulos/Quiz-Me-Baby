# Ideas for later

Ideas the owner has said no to for now but wants kept. Each one says what it was, why it was set aside, and where to
find what was already built.

## Playing remotely: the phone as the whole show (1 Dec)

**The idea.** Teams not in the room with the TV (playing remotely) get everything on their phones: the owner, 1 Dec: "if
people want to play remotely, this could be helpful for them if they're not in front of the TV, but this is a very niche
case, so keep it in mind in case you want to do it later."

**What's already in.** Since 1 Dec, three of the no-TV moments play on every phone with a TV too: ride the points,
the last 5 seconds, the peeks (`party/components/NoTv.tsx`, `usePhoneMoments`). With a TV, the rest stays on the TV
(the owner kept these for later): the moments over the screen (tumbleweed, confetti, the thief, the march, each game's
opening), the Majority Rules and Fool Me Twice reveals (all built for no TV, `useNoTv`), and the sound (`party/lib/sound.ts`,
`soundHere`), so phones in the same room don't echo. For remote play, a phone away from the TV would need those, and
anything else still shown only on the TV (for example the question's poster and the night's chart).

**If it comes back.** A "playing from somewhere else" switch on the phone, so only those phones play the sound and get
the TV-only pieces.

## Moves, not jumps: slide up (30 Nov)

**The idea.** When the question screen turns into the answer, the pieces that are on both screens (the flag, the
question) glide from where they were to where the next screen has them, instead of the whole screen swapping in one go
(the way Fibbage moves its pieces).

**What was tried.** One example on today's screens: Guess the Flag's flag (2 teams and 3 to 8) and the 2-team question,
gliding into the reveal over 0.75 s. The code is in commit `0094bbd` (`party/components/Slide.tsx`, used in `Flag.tsx`
and `TvGame.tsx`), backed out in the commit after it.

**The owner's verdict (30 Nov).** "I didn't like what you designed, so keep it as is as before. Maybe we can do this
later, but for now, it's not worth the effort and the changes." The execution was the problem: the question goes from
big and left-aligned to small and centred, so it read as a zoom more than a slide.

**If it comes back.** Start from a design where the piece keeps its size and only moves (for example, the reveal keeps
the question at the size it had), and show 3 options as drawings before building anything.

## Sudden death: the other openings, as versions to sell later (2 Dec)

**The idea.** The owner picked B, the standoff, for the game, and liked the other three too: "we can keep the
description or the design somewhere for later. So, let's say later when I want to commercialize it, I want to add
different versions." Each plays for about 5 seconds before today's sudden-death rules card, with 2 to 8 teams, on the
TV and on no-TV phones.

- **A, the face-off.** Like a boxing weigh-in. The lights go out; two spotlights in the teams' colours sweep in and
  cross like swords, twice, with a clang. Each lands on its team and the mascot pops up in it, name and score beside it.
  They walk up forehead to forehead, eyes narrowed, and push; lightning crackles where their heads touch. SUDDEN DEATH
  slams down and the screen shakes. With 8 teams the others watch from the dark, seen from behind, cameras flashing.
  Music: a dark arena sting, low drum hits and two sword clangs, a rising crowd roar, a huge orchestral slam at 3.3 s.
- **C, the tug of war.** The tied teams pull a rope over a line on the floor, a pennant in the middle; it goes one way,
  then the other, always back to the line. Dust flies; with 8 teams the others cheer from the stands. SNAP: the rope
  breaks right on the line, both fall on their bottoms with stars round their heads, and SUDDEN DEATH slams down. MC:
  "Pressure! Can you feel it?" (made). Music: a comic brass and tuba heave, "hup, hup", a creak, a snap at 3.3 s.
- **D, the heartbeat.** The lights go red and a heartbeat starts; a heart-monitor line draws across the top. With
  every beat the mascots' hearts thump, sweat flies, the camera steps closer; faster and faster, then one second of
  nothing, then BOOM: SUDDEN DEATH in a flash. With 8 teams the others watch through their fingers. MC: "Pressure! Can
  you feel it?" said low. Music: a thumping heartbeat over a low string drone, silence, a cinematic boom at 3.85 s.

**Where the drawings are.** `docs/ideas/2026-12-02-sudden-death.html`, the four drawn options that play by
themselves (open it in a browser; A, C and D are as the owner saw them on 2 Dec).

## The picked moments, when they're built (the owner, 2 Dec)
- Half-time (AB, with "Relax."): no tagline under it. "Aged five minutes. Best served chilled." is dropped (the owner: "This we don't need").
