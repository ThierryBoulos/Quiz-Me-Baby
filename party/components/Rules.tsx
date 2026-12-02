import type { ReactNode } from "react";
import { Secs } from "./Secs";

/* HOW TO PLAY, in the owner's own words (8 Nov: "This is how they should be written. Follow my wording going
   forward"). Don't reword it: propose the exact change to the owner first. (Its timers are the settings', <Secs>: 23 Nov.) Two parts: the night (How to Play, and the
   lobby while people wait), and WHEN THINGS GO WRONG (its own page, and the lobby after the night). */
function Rule({ n, title, children }: { n: string; title: string; children: ReactNode }) {
  return (
    <section className="card flex flex-col gap-3">
      <div className="flex items-baseline gap-3"><span className="eyebrow" style={{ color: "var(--color-gold)" }}>{n}</span><h2 className="display text-26">{title}</h2></div>
      {children}
    </section>);
}
const P = ({ children }: { children: ReactNode }) => <p className="text-15 leading-relaxed text-[var(--color-ink-2)]">{children}</p>;
const B = ({ children }: { children: ReactNode }) => <strong className="text-[var(--color-ink)]">{children}</strong>;
const Sub = ({ children }: { children: ReactNode }) => <h3 className="text-16 font-bold text-[var(--color-ink)] mt-1">{children}</h3>;
const UL = ({ items }: { items: ReactNode[] }) => (
  <ul className="flex flex-col gap-2 text-15 leading-relaxed text-[var(--color-ink-2)] list-disc pl-5 marker:text-[var(--color-gold)]">
    {items.map((x, i) => <li key={i}>{x}</li>)}
  </ul>);
const OL = ({ items }: { items: ReactNode[] }) => (
  <ol className="flex flex-col gap-2 text-15 leading-relaxed text-[var(--color-ink-2)] list-decimal pl-5 marker:text-[var(--color-gold)] marker:font-bold">
    {items.map((x, i) => <li key={i}>{x}</li>)}
  </ol>);
/* a mini-game: its name in bold, then its line */
const Mini = ({ name, children }: { name: string; children: ReactNode }) => <li><B>{name}:</B> {children}</li>;

/* the night: on How to Play, and in the lobby while people wait */
/* lifelines: false when they're off for the night (the host's Setup, as the lobby knows it): their sentence and list are
   left out, no words changed (30 Nov, the owner: "Okay for the how to play change"); not known yet: shown. The same for
   comeback (The Comeback off in Setup) and flag (Settings' "Flag phones that leave" off): their sentences are left out
   (2 Dec, the owner's yes) */
export function Rules({ fixing = true, noTv = false, lifelines, comeback, flag }: { fixing?: boolean; noTv?: boolean; lifelines?: boolean; comeback?: boolean; flag?: boolean }) {
  return (
    <>
      <section className="card flex flex-col gap-3" style={{ borderColor: "rgba(245,197,24,.5)" }}>
        <UL items={[
          <>Welcome to Quiz Me Baby! Get your team together, go head-to-head against the others, and see who comes out on top.</>,
          <>The night is made up of different games. Standard Trivia tests your knowledge across different themes, while the other games bring a variety of challenges, from guessing and bidding to quick-fire questions.</>,
          <>You decide how to build your night: pick the games you want. As you play, your team earns points. The goal is simple: finish with the highest score and take the top spot!</>,
          <>You can play with 2–8 teams, using a TV as your main screen or just your phones. Each team chooses a captain to submit its final answers, while teammates can suggest answers from their own phones.</>,
        ]} />
        <P><B>Ready? Here’s how to get started.</B></P>
      </section>

      <Rule n="1" title="Get everyone in">
        <P>Open Quiz Me Baby on the main screen if you’re using a TV or laptop. Everyone else joins using the game code or QR code.</P>
        <P>You can play with 2–8 teams. Each team chooses a captain, who submits the team’s final answers. Teammates can suggest answers from their own phones, and those suggestions appear on the captain’s screen.</P>
        <P>If you’re playing with 2 teams, having a host is optional. With 3–8 teams, a host is required. The host follows the game on their phone and can review answers and make decisions when needed.</P>
      </Rule>

      <Rule n="2" title="Set up your night">
        <P>The host (or Captain A) decides how you want to play:</P>
        <UL items={[
          <><B>Games:</B> Pick the games you want to play tonight. Standard Trivia is one of them: choose up to 14 rounds, each with its own theme. The other games are played between the rounds.</>,
        ]} />
        <P>You can also adjust the default timings in Settings → Timers on the TV screen, or in Setup on the host&rsquo;s phone (no host: Captain A&rsquo;s).</P>
        <P><B>Scoring with 3–8 teams:</B> Throughout the night, teams are ranked in each game, earning 10 points for 1st place, 8 for 2nd, then 6, 5, 4, 3, 3 and 3 points respectively. Teams tied for a position share the points for the higher-ranked place; incorrect answers earn no points, and the fastest correct answer gets the highest score.</P>
        <P><B>The losers pick:</B> Switch it on in Advanced settings and choose how many games and trivia rounds. Team A&rsquo;s captain picks the first game; after each game, the team in last place picks the next one and its level.</P>
        {comeback !== false && <P><B>The Comeback:</B> Once a night, halfway through, the teams too far behind to catch up get 3 easy questions, 15 seconds each. All 3 right and a team moves up, to 85% of the leader&rsquo;s score at most, and always at least 4 points behind a team that wasn&rsquo;t playing for it. Miss one and nothing changes.</P>}
      </Rule>

      <Rule n="3" title="Standard Trivia">
        <P>Each round has a theme, and teams compete to answer questions and earn points. Every question has a <Secs k="tQuestion" />-second timer. Your team discusses the answer, and the captain submits the final response before time runs out.</P>
        <Sub>Playing with 2 teams:</Sub>
        <P>Teams take turns answering different questions at the same difficulty. If a team answers incorrectly or runs out of time, the other team gets <Secs k="tSteal" /> seconds to steal the point. If both teams miss, nobody scores.</P>
        {lifelines !== false && <>
        <P>You can also use lifelines to give your team an advantage. Lifelines cannot be used on a steal, and each can be used once.</P>
        <UL items={[
          <><B>Call a Friend:</B> Get <Secs k="tFriend" /> extra seconds to call someone for help.</>,
          <><B>Double Dip:</B> Submit two answers instead of one. Either answer being correct earns the points.</>,
          <><B>Double Points:</B> Activate this on the captain’s phone before the round starts. A correct answer earns double points. If your opponent steals the question, they get the 2 points instead.</>,
        ]} />
        </>}
        <Sub>Playing with 3–8 teams:</Sub>
        <P>All teams receive the same question and answer simultaneously within <Secs k="tQuestion" /> seconds. There are no steals or lifelines—just a straight-up trivia showdown.</P>
      </Rule>

      <Rule n="4" title="The other games">
        <P>They are selected during setup and appear between trivia rounds. Each is worth 2 points to the winner, except Secret Stakes.</P>
        <ul className="flex flex-col gap-2 text-15 leading-relaxed text-[var(--color-ink-2)] list-disc pl-5 marker:text-[var(--color-gold)]">
          <Mini name="Closest To Wins">Teams get the same number-based question and have <Secs k="tMini" /> seconds to enter their estimates. The closest answer wins the leg. Best of 5.</Mini>
        <Mini name="The Auction">2-team setup only. The question is something like: “How many countries can you name?” Captains take turns bidding, raising the number or passing. The highest bidder has <Secs k="tAuction" /> seconds to name that many answers aloud. The host or the other captain counts them. Make your bid and you win the leg; fail and you lose it. Best of 3.</Mini>
        <Mini name="Don’t Say the Same as Me">You’ll be given a question such as “Name a cheese.” Each team has <Secs k="tSay" /> seconds to secretly enter one answer. The game has an answer in mind. If your answer matches the game’s answer, you lose the point. With 3–8 teams, matching another team’s answer loses it too. Answers must be real and valid. Best of 6.</Mini>
        <Mini name="Guess the Map">A map appears without its title. You have <Secs k="tMap" /> seconds to identify what it represents and type your answer. The general idea counts, not necessarily the exact wording. Best of 3.</Mini>
        <Mini name="Guess the Flag">Identify the country or region shown by typing its name within <Secs k="tFlag" /> seconds. Best of 10.</Mini>
        <Mini name="Drop the Pin">A landmark photo appears. You have <Secs k="tPin" /> seconds to find the location on the world map on your phone, zoom in and lock in your pin. The closest pin wins. Best of 7.</Mini>
        <Mini name="Guess the Airport">A departures board appears. You have <Secs k="tAirport" /> seconds to identify the airport using clues such as destinations, airlines and language. Naming the city is enough. Know it? Buzz! You have <Secs k="tDishType" /> seconds to answer. Get it wrong and you’re out of that round, and the other teams can still buzz. With 5–8 teams, there’s no buzzer, and each team gets one guess. Best of 5.</Mini>
        <Mini name="Majority Rules">Everyone plays individually on their own phone. Answer 10 questions, each with four answers and <Secs k="tMajority" /> seconds to choose. Tapping an answer locks it in. No answer counts as wrong. Each team’s score is based on the percentage of its members’ answers that are correct, so smaller teams aren’t disadvantaged.</Mini>
        <Mini name="Guess the Cocktail or Dish">Ingredients appear one at a time, every <Secs k="tDishStep" /> seconds, with the giveaway ingredient appearing last. Know it? Buzz! You have <Secs k="tDishType" /> seconds to answer. Get it wrong and you’re out of that round, and the other teams can still buzz. With 5–8 teams, there’s no buzzer, and each team gets one guess. Best of 5.</Mini>
        <Mini name="What Do You See?">A picture appears blurred or zoomed right in, and gets clearer over <Secs k="tSee" /> seconds: a famous face, a logo, or a close-up of a dish, an animal or an object. Know it? Buzz! You have 10 seconds to answer. Get it wrong and you’re out of that round, and the other teams can still buzz. With 5–8 teams, there’s no buzzer, and each team gets one guess. 12 pictures. If teams are tied, the one that buzzed faster wins.</Mini>
        <Mini name="Fool Me Twice">6 strange but true facts appear, one at a time, each with a blank. Each captain has <Secs k="tFoolWrite" /> seconds to write a lie to fill it, one that sounds true. Type the real answer and the game tells you to write a lie instead. The truth then appears hidden among your lies and a few of ours, and captains have <Secs k="tFoolPick" /> seconds to pick the one they think is true. Finding the truth earns 2 points, and each team that falls for your lie earns you 1. With 3 or more teams, each captain also names the team they think will fall for their lie: if that team does, it loses 1 point and you earn 1 more.</Mini>
        <Mini name="Russian Roulette">The barrel spins and each team lands on its own chamber, with its own theme and question. You have <Secs k="tRoulette" /> seconds to type your answer. Before the spin, every chamber shows its theme and level, the bullet too: an Expert question. Once the barrel stops, everyone sees who drew it. Medium is worth 2 points and Hard 3. The bullet earns 5 points if you get it right and costs you 3 if you get it wrong. 3 spins. With 2 teams, it’s the same barrel all game: one bullet, and someone draws it by spin 3. With 3–8 teams, there’s a new barrel every spin, and with 3, 4, 5 or 7 teams the bullet can also land in an empty chamber.</Mini>
        <Mini name="Battle of the Captains">2-team setup only. The captains go head-to-head. Everyone else stays quiet. Each captain gets 10 questions. With a host, answers are given aloud within <Secs k="tBattleHost" /> seconds; without a host, captains type their answers within <Secs k="tBattleTyped" /> seconds. The captain with the highest score wins the points.</Mini>
        <Mini name="Secret Stakes">Always the last game of the night, played in 3 rounds. Each round shows 3 themes. Each captain has <Secs k="tStakesPick" /> seconds to secretly pick a theme and a level. Easy is the safe bet: it wins nothing and loses nothing. Medium, Hard and Expert are worth more, and your phone shows how much. You then have <Secs k="tStakesQ" /> seconds to type your answer. Get it right and you win your bet; get it wrong and you lose it, straight from your total score. Nobody sees what the others bet until the reveal.</Mini>
        </ul>
        <P>In a 2-team setup, if the game is tied, you can play one more to settle it or award a point to each team.</P>
      </Rule>

      <Rule n="5" title="Who wins?">
        <P>The team with the highest score at the end wins. If there’s a tie, it’s time for sudden death: the tied teams’ captains get one question at a time, and the first to answer correctly wins.</P>
        <P>At the end, enjoy the confetti, check out the recap, and play again!</P>
      </Rule>

      <section className="card flex flex-col gap-3">
        <h2 className="display text-26">A few ground rules</h2>
        <P>No Googling, no searching, and no asking people outside the room.{flag !== false && <> If a phone leaves the game screen during a question, the game flags it on the main screen.</>}</P>
        <P>The game checks every typed answer. If you think a call is wrong, you can contest it when the answer is revealed.</P>
      </section>

      {fixing && <FixingACall noTv={noTv} flag={flag} />}
    </>);
}

/* when things go wrong: its own page (How to Play links to it), and the lobby after the night */
export function FixingACall({ standalone = false, noTv = false, flag }: { standalone?: boolean; noTv?: boolean; flag?: boolean }) {
  return (
    <>
      {!standalone && <h2 className="display text-32 mt-2" style={{ color: "var(--color-gold)" }}>When things go wrong</h2>}
      {!standalone && <P>Disagree with an answer? Need to change a score? Someone’s phone died? Here’s how to sort things out and keep the game moving.</P>}

      <Rule n="01" title="Who decides?">
        <Sub>Playing with a host</Sub>
        <P>The host has the final say on answers.</P>
        <OL items={[
          <>The host’s phone displays the correct answer and the captain’s submitted answer, along with two buttons: <B>RIGHT</B> and <B>WRONG</B>.</>,
          <>The game automatically suggests a decision. The host can accept it or choose the other option.</>,
          <>A captain who disagrees can tap <B>Contest</B> on the result. The host makes the final decision.</>,
          <>The host can change a decision at any point before tapping <B>Next</B>.</>,
        ]} />
        <Sub>Playing without a host (2-team setup)</Sub>
        <P>The game checks answers automatically. Captains can challenge certain decisions:</P>
        <OL items={[
          <>Where a decision can be challenged, tap <B>Contest</B> on the result. This applies to your team’s answers marked WRONG or the other team’s answers marked RIGHT.</>,
          <>The other captain gets <Secs k="tContest" /> seconds to respond with <B>Agree</B> or <B>No</B>.</>,
          <>If the other captain doesn’t respond within <Secs k="tContest" /> seconds, the game’s original decision stands.</>,
        ]} />
        <P>If a contest changes the result, the score is automatically updated.</P>
      </Rule>

      <Rule n="02" title="Need to change something?">
        <Sub>Adjusting the score</Sub>
        <UL items={[
          <><B>With a host:</B> The host taps their name (top left) → <B>Adjust the scores</B>.</>,
          <><B>Without a host:</B> Either captain can tap their name (top left) → <B>Adjust the scores</B>. The other captain must agree to the change.</>,
          <>The other captain has 20 seconds to <B>Agree</B> or <B>No</B>. If they don’t respond, the scores remain unchanged.</>,
        ]} />
        <Sub>Changing a question</Sub>
        <P>Sometimes a question is repeated, an image is broken or you simply don’t like the question.</P>
        <UL items={[
          <><B>With a host:</B> The host can tap <B>Change question</B> at any time; any answer already sent is cleared.</>,
          <><B>Without a host:</B> Either captain can request a replacement at any time. The clock pauses while the other captain decides.</>,
          <>A new question of comparable difficulty appears with a fresh timer.</>,
        ]} />
        <Sub>Pausing the game</Sub>
        <P>The host can pause any timer. Without a host, either captain can.</P>
      </Rule>

      <Rule n="03" title="Players and phones">
        <Sub>Phone disconnected or died?</Sub>
        <P>No problem. Rejoin the game using the same name and tap <B>Take my seat back</B>.</P>
        <Sub>The captain disconnected</Sub>
        <P>If a captain is gone for a while, the captain role automatically passes to a teammate who is still connected.</P>
        <Sub>The host disconnected</Sub>
        <P>In a 2-team setup, the captains can keep the game going while the host is away. In a 3-8-team setup, the game waits for the host. When the host reconnects, they can resume their role. If they’re gone for 90 seconds, anyone can tap Be the host and take over.</P>
        <Sub>Someone left during Majority Rules?</Sub>
        <P>Before starting the next set of questions, a player who has left can be removed from their team’s list.</P>
      </Rule>

      {/* (no TV tonight: nothing here applies, the owner, 8 Nov) */}
      {!noTv && <Rule n="04" title="The TV and connection">
        <Sub>The TV lost Wi-Fi or went to sleep</Sub>
        <P>The game pauses automatically. Timers stop, and no answers time out while the TV is disconnected. Once the TV reconnects, the game resumes.</P>
        <Sub>The TV page reloaded or closed</Sub>
        <P>Simply reopen the game on the TV. It will pick up from the last saved state.</P>
        <Sub>The TV laptop stopped working</Sub>
        <P>You can move the game to another laptop without losing your progress.</P>
        <OL items={[
          <>On the host’s phone (no host: either captain’s), tap their name (top left) → <B>The TV died?</B> → <B>Get a code</B>.</>,
          <>On the replacement laptop, open the Quiz Me Baby! website.</>,
          <>Select <B>Join a game</B>.</>,
          <>Scroll to the bottom and select <B>The TV died?</B>.</>,
          <>Enter the room code and the recovery code generated on the host’s phone. The game will resume from the TV’s last saved state.</>,
        ]} />
      </Rule>}

      <Rule n="05" title="Fair play">
        <P>Quiz Me Baby! is more fun when everyone plays fair.</P>
        <UL items={[
          <>No Googling or AI tools.</>,
          <>No asking people outside the game for answers.</>,
          <>Don’t leave the game screen during a question.</>,
          <>Don’t copy and paste answers.</>,
        ]} />
        {flag !== false && <P>If a player leaves the game screen during a question or pastes an answer, the activity is flagged on {noTv ? "the main screen" : "the TV"}. The host can review the list.</P>}
      </Rule>

      <section className="card flex flex-col gap-3">
        <h2 className="display text-26">Still having trouble?</h2>
        <P>Ask the host to pause the game while you sort things out. No host? Get both captains to agree on how to proceed.</P>
      </section>
    </>);
}
