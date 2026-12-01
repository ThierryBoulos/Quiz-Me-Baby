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
