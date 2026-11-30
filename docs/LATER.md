# Ideas for later

Ideas the owner has said no to for now but wants kept. Each one says what it was, why it was set aside, and where to
find what was already built.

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
