# Content rules: how to write for Quiz Me Baby

The owner's rulings from the content reviews (October rounds 1–2, the 4–5 Nov 2026 review), written down so new
content follows them the first time. Read this before writing or changing anything in the bank (`bank/bank.js`).
When the owner rules on something new, add it here.

---

## 0. How to show the owner new content (always)

The owner's ruling, 5 Nov 2026: new or changed content is **never** given as a summary or a table. Every item is
shown **numbered and written out exactly as it will appear**, so the owner can accept, reject or comment by number:

- the level (and theme or game);
- the question, word for word;
- the answer;
- the accepted answers (everything added in `accept.json`; for a map, the ideas that count);
- the notes, word for word (or "none");
- for Majority Rules, **all four options** and which one is right;
- for a map: title, answer, notes, and the categories with their colours;
- any "never on the same night" group it joins.

Then wait for the owner's verdict; rejected items come out, comments are applied, and only then is it final.

## 1. Questions

- **Quote style: single quotes** for a named word or title inside a question: `What does 'ATM' stand for?`,
  `Which dog is the 'Doge' meme?`. (Double quotes were the minority; all questions were changed to single, 5 Nov.)
  Notes may quote speech with double quotes.
- **End every question with its mark**: `?` for a question, `.` for an instruction ("Name the four cities…").
- **No spaced hyphen inside a sentence** (`… Units - How many…`): two sentences, or a full stop.
- **Never name the answer, or another name for it, in the question.** "Which country was known as Burma until
  1989?" must not accept "Burma" (the checker now refuses a name the question itself says, `givesItAway`). Watch
  for give-away words: "toy for anal play" → "designed for the back door"; "Ash Ketchum's name" is fine when the
  answer is the Japanese one.
- **Say exactly what's wanted.** Ask for the thing the answer is: "What is the medical term for a foot fetish?",
  not "What is the fetish for feet called?". "The host's school" → "the host's secondary school". "To play or to
  watch" invites two answers → "(playing or watching)".
- **Anything that changes goes in the question with its year**: "As of 2025, …", "The members of ASEAN in 2026",
  "Which 2018 game … became a lockdown hit in 2020?". Prefer wording that stays true: "Michelin-starred", not
  "two-Michelin-star" (stars come and go).
- **Records: say which record.** "fastest serve ever recorded, ratified or not", "heaviest blue whale ever
  recorded", "official language" only (no "most speakers" side facts unless asked).
- **No question without a source.** If it can't be sourced, it goes (Lebanon's "national dish" was deleted).
- **Disputed counts follow the owner's own check**: My Humps "hump" 37, Boom Boom Pow "boom" 111, Human
  "human" 9. Notes then say "Counted from the album version." (never "by the owner": notes are shown on the TV).
- **A trick question can stay a trick** when it's fair and the notes explain it (first animal in space: fruit
  flies).
- **Mythology & Folklore is its own theme, not History (14 Nov, the owner).** Gods, myths, legends and folklore
  (Greek, Roman, Norse, Egyptian, Mesopotamian, Japanese…) go there: Cerberus, the Trojan horse, Baldr, the kappa.
  Real history stays in History, even when it's ancient (the first Roman emperor, Saladin).

## 2. Answers and what else counts

- **One answer per row, alternatives written `X / Y`**, never `X or Y` (the checker splits on ` / `):
  `Ping / Hua Jun`, `Liechtenstein / Uzbekistan`.
- **Accept the forms people really type**, in `party/data/accept.json`:
  - common short forms and spellings: "Polyam", "Glute max", "Gluteal", "Jbeil", "O-", "AB+", "Montaigu"
    (Romeo's family in French), "Stabiae" (also destroyed by Vesuvius);
  - slang written out in full: "Grandma I would like to fuck", "Mother I would like to fuck";
  - the city for an airport, always, even where the city has more than one (24 Nov, the owner: "London" counts
    for Heathrow and for Gatwick; the game checks it, nothing to add to the lists);
  - **the French form of a famous name (15 Nov, the owner):** "Jules César" for Julius Caesar;
  - **the first name a person is known by (15 Nov, the owner):** "Sundar" for Sundar Pichai; "Elon", "Kim", "Billie",
    "Leo" (for both Messi and DiCaprio: each picture has its own list) (21 Nov, the owner);
  - **a picture's name in French (21 Nov, the owner):** "Fraise", "Crayon", "Vélo", "Kangourou", "Pingouin", "Hibou",
    "Papillon", "Tortue";
  - **the right name with a word too many (21 Nov, the owner):** add it to the list ("Qatar airlines", "Linux
    penguin", "Twitter X", "Giant tortoises", "His attorney"); never a rule that takes any answer holding the name
    ("Chess queen" would pass for the knight, "Mobile phone" for the rotary phone);
  - **a Fool Me Twice truth said another way, rude words included (21 Nov, the owner):** "Buttocks", "Ass",
    "Arsehole" for Bottoms; "Hamel", "7amel" (Arabic) for Pregnant. Otherwise the game shows it as a lie.
- **Another thing is a wrong answer, however close (21 Nov):** "Viola" for the violin, "Alligator" for the crocodile.
- **Another picture's exact name is never a typo (21 Nov, the owner):** "Trump" isn't "The Tramp" for Chaplin,
  "Ananas" isn't "Bananas" for the banana. accept.json `notTypo[id]` lists them; the bank check (`npm test`) finds any
  new one a picture brings, and says what to add.
- **Don't accept what's too loose**: "O" for O negative, "Weasley" for one Weasley, "Burger" for Cheeseburger,
  a different acronym (GMILF for GILF). Keep the original-language answer when that is the answer (RSVP is French:
  no English additions).
- **Where the stored answers live** (all keyed by question id, see §8):
  - `byId[id]`: extra answers for one question;
  - `byAnswer[answer]`: other names of an answer, shared by every question with that answer (countries, flags);
  - `notById[id]`: a shared name that must *not* count here ("Tony Stark" isn't the film Iron Man);
  - `notTypo[id]`: What Do You See?: another picture's name the typo allowance would take for this one;
  - `byPool[sayPromptId][word]`: a Say list's own other names, so a shared one doesn't leak ("Purple" isn't the
    flower Violet; "Remus" isn't the flower Lupin);
  - `rankById[id]`: a ranking's items in the right order, each with its names;
  - `someOf[id]`: "any N of these" ("Name at least two of the colours": any two of blue, black, white, gold);
  - `mapKeys[answer]`: the ideas a map answer needs.
- **The checker already handles** (no need to add these): typos by length, a letter doubled or not and a double
  letter in the wrong place ("Keneddy" for Kennedy, 15 Nov), number words ("twelve" = 12), ordinals
  and small Roman numerals ("6th" = "sixth", "the Second" = "II"), "Mount / River / Lake / Mountains / Range"
  optional, "the" at the start, blood types (O-, AB+), symbols read as words (÷ divide, € euro, + plus), two-part
  answers in any order ("Canada and USA"), an airport with its city in front or behind ("Paris CDG").
  Also (21 Nov, the owner's game): a doubled letter on top of one slip ("Safran" for Saffron), and Arabic or Persian
  digits ("٤" is 4). The French short forms of a country count ("RDC" for DR Congo).
  It refuses: one country for another, a number for a different number, letters for an answer that has a number.

## 3. Levels (Easy, Medium, Hard, Expert)

- The level is how many people at a party would know it, not how obscure it feels to write.
- The owner rates famous names and famous facts lower than a writer tends to: The Scream, Lady Gaga, Rihanna's
  real name, the Mayflower, Lee Harvey Oswald, Carter before Reagan → Hard, not Expert; Nirvana, the crab
  (Cancer), miso → Medium; Vatican and Egypt flags → Easy; Texas flag → Hard. When unsure, go one level easier.
- In a theme, a pair (`use_with`) is dealt at one level: changing one question's level can leave it without a
  partner (it then pairs loosely at its level, which is fine).

## 4. Guess the Cocktail or Dish

- **The give-away comes last.** The ingredient that names it (tomato juice for a Bloody Mary, cheddar for a
  cheeseburger, coconut cream for a piña colada, grenadine for a tequila sunrise) is the final step.
- **No step prints the answer**: not "(or biryani masala)", not "rolled inside out" for a California *roll*.
- **No brand names** in ingredients ("Vodka", not "Smirnoff vodka"); prefer the generic ("Sparkling wine", not
  "Prosecco", so nobody argues).
- **No empty steps** ("Garnish — None").
- **A "To serve — …" step (3 Dec, the owner)** stays only when it's part of how the dish is known and eaten:
  Guacamole's "Tortilla chips", Mouloukhieh's "Lebanese vermicelli rice", Cheese fondue's "Crusty bread, boiled new
  potatoes, cornichons", Tarte Tatin's "Crème fraîche or vanilla ice cream". Otherwise it goes (Falafel's bread and
  pickles, Kibbeh's yogurt and hummus, Chocolate mousse's biscuits, Mole poblano's chicken or turkey).
- **Two near-twins never both in the bank** if one reads like the other (Black and White Russian: keep the one at
  the level with fewer drinks).
- If the answer contains a word the steps show ("Cheeseburger"), only the full answer counts.
- **Only the drink's own name counts (2 Dec, the owner):** a Cuba Libre is "Cuba Libre", never "Rum and Coke" (what's in
  it isn't its name).

## 5. Don't Say the Same as Me (Say lists)

- **Order = how common**: the most-given answer first. The app's secret word is drawn from the **top six**, so
  only famous answers go there; regional or tricky ones (England, Scotland… in "a country in Europe") sit below.
- **Look-alike words**: put the less common one *before* the one it could be read as, or it is never found
  ("Lute" before "Flute", "Chery" before "Chevrolet").
- **Make every list complete enough** for eight teams: add the obvious ones people type (Pluto for planets, Green
  for primary colours, Patty and Selma, the Chinese car makes, Dave's Hot Chicken…).
- **Name the prompt so the list is right**: "Name a cardinal direction" (four), not "compass direction".
- Nothing on a list that isn't one (Bruce the shark isn't a villain); borderline ones are the owner's call
  (Jumba stays).
- Other names for one list only go in `byPool`, never in `byAnswer` (§2).
- **Words (24 Nov, the owner)**: it's a **question**, never a "prompt"; the word the game keeps is **the game's
  secret answer** (not "the app's word", not "hidden word"). Six questions, best of 6, in every setup. With 2 teams,
  both dodging it is a point each; both saying it (or off the list, or nothing) is nobody's.

**Every game (24 Nov, the owner): players read "the game", never "the app"** ("The game checks it.", "The game made
these calls. Tap one to change it."). Only where it is the software itself ("The app was updated") or another app on
the phone ("switches app or tab") does "app" stay.

## 6. Never on the same night

- Two questions **never in one night** when one gives the other away, both ask the same fact (Google's BackRub),
  one answers another's ranking, or the same answer comes up too often (paella and Manchego: Spain). Sister
  airports (CDG/ORY, LHR/LGW, IST/SAW, JNB/CPT), a map and the pins it shows, a family of Majority Rules questions
  (the Michelin ones, the stock tickers) all count.
- **Same fact, two questions: delete one, don't pair them.** Before writing, search the bank for the subject. If
  a new question asks what an old one asks (only the way round differs: "Which producer made 'Children'?" /
  "Which Robert Miles track…?"), the new one replaces the old one, and say so when showing it (owner, 6 Nov).
  Never-together is only for questions that are different facts but give each other away (the Sandstorm meme and
  "Which producer made 'Sandstorm'?").
- **A Fool Me Twice fact and a question on the same fact: keep both, never on the same night** (21 Nov, the owner).
  The fact is a different game, so it isn't a twin to delete: pair it in `SEED_NEVER` with the question (or the
  Majority Rules one) that asks the same thing, and with any question it gives away (Bell's "Ahoy" and "Who patented
  the telephone?"). Before writing a fact, search the bank for its subject.
- They go in `SEED_NEVER` in `bank/bank.js` (groups of ids); the dealer deals at most one of each group.
- **Better still, don't write the overlap**: a ranking shares no item with another ranking (the trend rankings:
  Rickrolling → KONY 2012 → Ice Bucket; Gangnam → Harlem Shake → Mannequin).

## 7. The other games

- **Majority Rules**: every question has a one-line fact in its notes (it's shown at the reveal); names written
  one way in every option list ("USA", not "The USA"); the app shuffles the options each night. The bank needs
  plenty of **easy** ones (a game can use 15). Players read them as "four **answers**", never "options" (25 Nov, the
  owner: How to Play and the night's intro too). Change question takes any question still left at the same level.
- **Closest To Wins**: a note with the source and the real figure; Sexy Time and Lebanon only when they're the
  night's own themes.
- **Guess the Map**: a source in the notes; the year in the title when membership changes; labels readable on a
  phone (`fs` on the map, `callout` to put a label on its country); every map has test answers in
  `party/scripts/check-maps.mjs`; a region far from the world view gets its own view (Asia: `scripts/geo-view.mjs`).
  Few colours, so it can be guessed (2 Dec, the owner): the death penalty map went from four to two (still carried
  out / abolished in law or in practice).
- **Guess the Airport**: only **real routes** (the airline really flies there from that airport; no MEA to
  Amsterdam); local-language words checked; the city names on the board in the board's language; notes explain
  the clue (airline, language, the missing hub). Accept the city spellings people use (Lisboa, New Delhi). The city
  alone always counts (24 Nov, the owner), so a board never hangs on telling a city's two airports apart.
- **Drop the Pin**: a photo people can recognise (not an aerial ridge only experts know), the pin on the actual
  spot, the place line capitalised ("Near Homs, Syria").
- **Russian Roulette** (9 and 10 Nov, the owner): it deals standard questions from the broad themes, everyone's
  ground: General Knowledge, Geography, History, Mythology & Folklore, Science, Nature, Sports, Music, Movies, TV
  Series, Food & Drink, Art & Books, Tech & Business, Celebrities, Quotes, Acronyms (`ROULETTE_THEMES` in
  `engine/core.js`). A fandom
  theme (Friends, Rave Culture, Geek & Gamer…), Sexy Time or Lebanon only on a night that picked it; never Know the
  Host or the host's own themes. Each barrel is 6 chambers (8 with 7 or 8 teams), each its own theme: one bullet
  (an **Expert** question: +5 right, −3 wrong) and the rest **Medium** (+2) and **Hard** (+3). So every broad theme
  needs Medium, Hard and Expert questions, and enough of them for several barrels. The bullet is always Expert (11
  Nov, the owner): from a theme with an unplayed Expert question, played ones only when no theme has one, never a
  Hard instead. A Medium or Hard chamber short of its level takes the one next to it (Hard → Medium, Medium →
  Hard). The level is shown on the chamber before the spin, so it has to be right.
- **Secret Stakes** (11 Nov, the owner): the night's last game deals from the same broad themes as Russian Roulette
  (and the night's own; never Know the Host or the host's own themes). Each round shows three themes, and each
  theme needs **one question at every level**, Easy, Medium, Hard and Expert, because a bet is on the level: a
  Hard bet must be a real Hard question. So every broad theme needs all four levels, with enough unplayed ones for
  several games (the thin-bank note counts the themes that can still fill every level: a game shows 9).
- **Question rounds running short** (11 Nov, the owner): a round keeps its theme. Unplayed at its level first, then
  unplayed one level easier, then one harder, then played ones; never two levels away, never another theme. Setup
  warns when a picked theme can't fill its round at the level picked.
- **What Do You See?** (11 and 12 Nov, the owner): pictures in three kinds, mixed in one game: **faces** (famous
  people: one person, face clear, a recent well-known look, in their public role), **logos** (the symbol only, on a
  plain light card, never the wordmark) and **close-ups** (food, animals, objects: the zoomed-in start a real
  puzzle, the whole picture unmistakable). Nothing in a picture spells the answer: no name on a shirt, a caption, a
  sign. Each file from Wikimedia Commons (a logo Commons hasn't got: its English Wikipedia file page, credited to the
  brand), its author and licence in `party/public/see/CREDITS.md`. Levels Easy, Medium, Hard, about a third each in
  every kind; when unsure, one level easier. The owner's review (12 Nov):
  - **No places** at all: no landmarks, cities, buildings or views (Drop the Pin has those).
  - **Levels are strict.** Easy: nearly everyone at a party gets it once it's clear. Medium: about half the room.
    Hard: only a few, even clear. Round 1 was "fairly easy, maximum medium": every Hard in it went to Medium, and the
    most famous Mediums to Easy. Most new pictures should be Hard or Medium.
  - **Faces beyond entertainment and sport**: people from history, science, tech and the arts (Cleopatra, Darwin,
    Marie Curie, Churchill). With no photograph, their best-known portrait (a painting, a bust, a statue), with
    nothing written that names them.
  - **Logos are a brand's own symbol, drawn clean on the card**: not a photo of a badge (Porsche, Lamborghini, Peugeot,
    Michelin were left out), not a superhero's sign (Batman, Superman) nor the Olympic rings. A letter monogram (LV,
    GG) is fine.
  - **Close-ups very zoomed in (13 Nov, the owner, for every new one):** the start must be impossible to read, and
    still hard on the second and third steps: a spot of texture, a corner, an edge nobody would place. Round 2 was
    "quite easy to spot on the first few pictures". Objects, food, dishes and animals; mostly Hard.
  - **Logos across industries (13 Nov):** not all cars, fashion and apps; spread them (banks, airlines, energy,
    drinks, retail, media, sport, telecoms), and more Hard ones. Faces are fine for now.
  - Round 2's answers (13 Nov): 27 left out (Ferrari, Rolls-Royce, Dodge, Nvidia, Safari, Bluetooth, USB, Waze,
    Guinness, Axolotl, Seahorse, Snail, Abacus...), 37 levels moved; the chess knight takes "Chess" and "Chess board".
  - Left out too: coffee beans, a guitar, a keyboard (close-ups); pizza, sushi and watermelon wait for better photos.
    "Mozilla" counts for Firefox, "Key lock" for a padlock.
  Accepted answers: short names and usual spellings ("Messi", "CR7",
  "McDonalds"), never a different thing ("iPhone" isn't Apple): since 12 Nov the team that buzzes says its answer
  out loud and types it, and the app checks what's typed, so a usual spelling left out is a right answer called
  wrong in front of the room. A picture that is already an answer elsewhere (a
  dish in Guess the Cocktail or Dish, a landmark in Drop the Pin) gets a never-together group. The catalogue is
  `const SEES` in `bank/bank.js`; after a change run `node party/scripts/fetch-sees.mjs` (it skips the files it has).
- **Flags**: only flags whose name isn't written on the flag.
  - **City flags are Expert (15 Nov, the owner):** Berlin, Zurich, Munich, Stockholm, Helsinki, Madrid, Barcelona,
    Geneva, Marseille, Dublin, The Hague, Frankfurt, Minsk (codes `c-<city>`); a city whose flag spells its name
    (Copenhagen, Lisbon, Oslo) or matches a country's (Vienna) stays out; Leipzig and Pristina were left out (16 Nov).
- **Know the Host**: only with a host; wording leaves one answer ("secondary school").
- **Fool Me Twice (16 Nov, the owner):** a strange **true** fact with one blank (`____`), checked online against a
  source (no myths sold as fact, no legends: Napoleon's rabbits came out). Harder than the viral trivia everyone has
  seen. Two levels, internal only: `normal` (the night's first 4 facts) and `hard` (its last 2). The truth is short
  (25 letters at most), typed the way a person would; teams' lies are 25 at most too, and so are our fakes (16 Nov,
  the owner: every answer fits its box, two lines on the narrowest phone; the phone says "Limit reached."). **The fact
  itself is 120 letters at most (26 Nov, the owner):** the TV shows every fact at one size in every setup, so a long
  one is rewritten shorter, never shrunk (the bank check refuses a longer one). Each fact has:
  - a **long accept list**: every way of typing the same truth (plural, with or without "a/the", typos, rewordings,
    British and American spellings, the French), so a lie that is really the truth is refused ("That's the truth,
    write a lie!") and the truth never shows twice; and a word that would make a true "lie" (Stars for the Milky
    Way) counts too. Never a different answer;
  - **8 fakes of ours**, the same shape and length as the truth, plausible, none of them true by accident, none in
    the accept list, no two the same (the bank check runs the game's own matcher on them);
  - **believable first (16 Nov, the owner: "some are really unrealistic"):** every fake is something a smart adult
    who doesn't know the answer would seriously consider true. Odd is fine, these are weird facts, but a believable
    odd (for Picasso questioned about a theft, the owner's own: a glass of wine, a stop sign, the president's pen).
    No creatures of legend, joke animals, impossible objects or puns nobody would pick;
  - **varied in kind (16 Nov, the owner):** never all animals, all art or all hobbies; at most 3 of one kind, and the
    top 4 not all one kind. Never an unrealistic fake just to vary: where the sentence allows one kind only, vary
    within it;
  - **ranked (16 Nov, the owner):** the 8 are written best first. The first 4 are the ones most likely to fool the
    most teams: the game uses them first, in any order. The last 4 are backups, used only when more than 4 are
    needed (teams with no lie, the same lie twice). Each still has to read right in the sentence;
  - a short **note** after the reveal, and its **source**.
  The owner's 9 samples (16 Nov) are the model; the knocker-upper was dropped as too easy. No hiding of rude lies:
  the players' own. The catalogue is `const FOOLS` in `bank/bank.js` (`[key, level, topic, fact, truth, accept, fakes,
  note, source]`).

## 8. Mechanics (do these every time)

- A question's **id is its wording**: change a word and the id changes. Then move its `accept.json` entries
  (`byId`, `rankById`, `someOf`, `notById`) and its `SEED_NEVER` groups to the new id; ids in code
  (`HOST_ONLY_IDS` in `party/lib/engine.ts`) too. `npm run check-bank` says when a never-together id is gone.
- Map ideas (`mapKeys`) are keyed by the map's **answer text**: change the answer, move the key.
- After any bank change: bump `BUILD.v` and `SEED_VERSION` in `bank/bank.js`; run
  `node scripts/export-bank.js`; after a map change also `node scripts/export-maps.js`; after new pins
  `node party/scripts/fetch-pins.mjs`; after new pictures `node party/scripts/fetch-sees.mjs`; then `cd party && npm test` (refresh goldens with `node sim/run.mjs --update`
  and `node sim/many.mjs --update` only when the change is meant to alter the deal).
- Commit; push only when the owner says "push".
