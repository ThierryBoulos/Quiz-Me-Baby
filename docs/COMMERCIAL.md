# Commercial phase: everything to do (or check) before charging money

The parking spot for work that waits until Quiz Me Baby becomes a product: paid, public, with strangers'
data. Today it is a free game for friends: anonymous sign-ins, no accounts, no payments, no AI at runtime. So
much of this list doesn't apply yet, and some of it may never apply. Keep adding to it; don't delete an item,
mark it "not needed" with a date and a reason.

Status words: **todo**, **doing**, **done (date)**, **not needed (date, why)**.

---

## 1. The security check (run it first, and again before every release)

The owner's 7-door security prompt, saved word for word (5 Nov 2026). Run it at the start of the commercial
phase, then before every release and after every big change made by AI. Its step 5 creates `SECURITE.md` with
a one-command re-run; that file doesn't exist yet.

> Tu es mon expert en sécurité. Mon appli a été codée en partie avec l'IA. Je veux que tu vérifies les 7 portes qu'un attaquant ouvre en quelques minutes, puis que tu les fermes avec moi.
> Les 7 portes : 1. ce que le navigateur montre, 2. la clé d'IA, 3. la sécurité ligne par ligne (RLS), 4. à qui appartient chaque donnée, 5. l'espace admin, 6. les limites à l'inscription, 7. le webhook de paiement.
>
> CE QUE JE PENSE AVOIR FERMÉ
> Je ne sais pas ce qui est fermé : pars du principe que tout est ouvert.
> Pas fermé ou pas sûr : 1. ce que le navigateur montre, 2. la clé d'IA, 3. la sécurité ligne par ligne (RLS), 4. à qui appartient chaque donnée, 5. l'espace admin, 6. les limites à l'inscription, 7. le webhook de paiement.
> Ne me crois pas sur parole : vérifie les 7, même celles que je pense avoir fermées.
>
> ÉTAPE 1. COMPRENDRE MON APPLI
> Lis le projet avant de toucher à quoi que ce soit : le langage et le framework, où tourne le serveur, la base de données et son outil (Supabase, Firebase, Postgres…), l'authentification, le paiement, les appels à l'IA. Résume-moi tout ça en quelques lignes et pose-moi tes questions s'il manque quelque chose (adresse de l'appli en ligne, compte de test, fournisseur de paiement).
>
> ÉTAPE 2. VÉRIFIER LES 7 PORTES, SANS RIEN MODIFIER
> Pour chaque porte, donne un état (fermée, entrouverte, ouverte) avec la preuve : le fichier et la ligne, ou la requête qui montre le problème.
> 1. Ce que le navigateur montre : ouvre le code envoyé au navigateur (bundle, cartes de code source, réponses réseau) et liste tout secret, clé, adresse interne ou donnée d'un autre utilisateur qui y apparaît.
> 2. La clé d'IA : cherche toute clé d'API dans le code client, les variables publiques (NEXT_PUBLIC_, VITE_…) et l'historique Git ; déplace les appels à l'IA côté serveur ; si une clé a fuité, dis-moi de la révoquer et d'en créer une nouvelle.
> 3. La sécurité ligne par ligne (RLS) : pour chaque table, vérifie que la RLS (ou les règles de sécurité de ma base) est activée et que les règles limitent lecture et écriture au propriétaire ; teste avec un deuxième compte.
> 4. À qui appartient chaque donnée : pour chaque route qui reçoit un identifiant (facture, commande, profil, fichier), vérifie côté serveur que l'objet appartient à la personne connectée ; essaie l'identifiant d'un autre compte.
> 5. L'espace admin : vérifie que /admin et toutes les actions d'administration exigent une session et un rôle admin contrôlés côté serveur, y compris les routes d'API appelées par ces pages.
> 6. Les limites à l'inscription : vérifie les limites sur l'inscription, la connexion et l'envoi d'e-mails (par adresse IP et par minute), la vérification de l'e-mail avant tout crédit gratuit, et un plafond de dépense d'IA par compte.
> 7. Le webhook de paiement : vérifie que le webhook de paiement contrôle la signature avec le secret du fournisseur, refuse les événements non signés ou trop vieux, et ne traite pas deux fois le même événement.
> N'attaque jamais une appli qui n'est pas la mienne. Pour les tests réels, utilise mon environnement de test ou mes comptes de test, jamais les données de vrais clients.
>
> ÉTAPE 3. LE RAPPORT
> Donne-moi un tableau : porte, état, risque concret pour moi (argent, données de clients, réputation), et correction proposée. Classe du plus grave au moins grave. Attends mon accord avant de corriger.
>
> ÉTAPE 4. FERMER LES PORTES
> Corrige une porte à la fois. Pour chacune : écris d'abord un test qui prouve que la porte est ouverte, corrige, puis relance le test pour prouver qu'elle est fermée. Si une clé a fuité, rappelle-moi de la révoquer chez le fournisseur : la supprimer du code ne suffit pas.
>
> ÉTAPE 5. GARDER LES PORTES FERMÉES
> Crée un fichier SECURITE.md avec l'état des 7 portes et les tests à relancer, et une commande simple pour tout relancer. Je relancerai ce prompt avant chaque mise en ligne et après chaque grosse modification faite par l'IA.
>
> RÈGLES
> - Aucune clé ni aucun mot de passe en clair dans le code, les prompts ou ce rapport.
> - Ne supprime aucune donnée et ne touche pas à la production sans mon accord.
> - Explique chaque problème simplement, sans jargon.

### Where each door stands today (a first look, 5 Nov 2026, not the full check)

| Door | Today | What changes when it's a product |
|---|---|---|
| 1. What the browser shows | (5 Nov: no source maps in the production build, checked; a map's answer drawing and 3-8 teams' question ids no longer reach phones early.) Only the public Supabase address and its public key are in the browser, which is normal. `public/bank.json` has no answers; the full bank is served by `/api/bank` on the server. In a no-TV game the referee phone holds the answers (decision 1 in the Nov audit). | Check source maps are off in production; full fix for decision 1 (judge answers on the server). |
| 2. The AI key | No AI is called while playing; no AI key anywhere in the app. | Applies only if a paid feature uses AI (question writing, hints). Then: server side only, a spending cap per account. |
| 3. Row-level security (RLS) | On for every table; rules tie rows to room membership. The Nov security review found 17 issues, none critical (see §2 below). | Re-test with two real accounts; add paid tables (accounts, purchases) with owner-only rules. |
| 4. Who owns each piece of data | Rooms, seats and answers are checked by membership in the database functions. Known gaps: a referee seat can be taken, rooms can be guessed by code (§2). | Every route that takes an id (account, purchase, saved night) checks the owner on the server. |
| 5. Admin area | There is no admin area. Content is edited in the repo. | If one is added (content, refunds, users): server-checked admin role on every page and API route. |
| 6. Sign-up limits | Anonymous sign-ins only, 300 per hour per internet address (raised for parties on one Wi-Fi). No e-mails, no free credits. | Real accounts: limits on sign-up, log-in and e-mails per address per minute; e-mail confirmed before any free credit. |
| 7. Payment webhook | No payments. | Signature checked with the provider's secret, old or unsigned events refused, each event handled once. |

---

## 2. Security findings parked from the Nov 2026 review

From the 4 Nov assessment (security reviewer). None are critical for a game among friends; all matter once
strangers play. Details, file and line: the security section of the audit page
(https://claude.ai/artifact/Q5HCTgBJxN6R6gNJHxmxTZ). Some may move into the waves if the owner accepts them
there; then mark them here with the wave.

**The owner, 27 Nov: every todo below is done before the game is sold, not before.** The six that matter most:
the answers held on the referee phone with no host; room codes that can be tried without limit; changing team mid-game;
a captain using the TV code to take the TV with 2 teams and no host; Secret Stakes picks readable from other phones;
What Do You See?'s clear picture on every phone.

- **todo**: Answers held by the referee phone in no-host games (decision 1): full fix is judging on the server.
- **done (5 Nov 2026)**: A member can break every captain's suggestion inbox with one bad row (actions read rule casts a number).
- **done (5 Nov 2026)**: The no-TV referee's seat can be taken from the join screen, stopping the game.
- **done (5 Nov 2026)**: The action log has no size or rate limit; one member can flood a room (8 KB a tap, 40 taps in 4 s a phone).
- **doing**: Live channels (presence, the Auction count, and since 2 Dec the reactions' quick copy) are open: fake presence or fake counts are possible (and, with the room's code, a reaction under a player's name; the game's own count of four a player stays on the TV). 5 Nov: presence now counts only the room's members; private channels still to do.
- **todo**: Anyone can try room codes and find live rooms (about 900,000 codes, no limit).
- **done (5 Nov 2026)**: The 6-digit TV take-over code has no attempt limit (now 5 tries).
- **todo**: Team changes and stepping down allowed mid-game. (19 Nov review: a player who changes team mid-game can
  then buzz or answer for the new team in the same question, and the referee takes it.)
- **todo (19 Nov review)**: Two teams, no host: a captain can use the 6-digit TV code ("The TV died?") to take the TV's
  place on their own phone, and the TV's copy holds the answers. With a host, the host's take-over after 90 s away
  has the same reach. For a paid version: the take-over should need the other captain's yes (no host), and the
  answers should stay off any phone (judging on the server, as above).
- **done (19 Nov review)**: The picture credits pages (`party/public/see/CREDITS.md`, `party/public/pins/CREDITS.md`)
  listed each picture's file name beside what it shows, and phones get the file names: an answer key. Now they
  have no file names and go by name. (Flags: phones get hashed names under `/fx/`; the flag credits' file names
  aren't those, so they give nothing away.)
- **todo**: Secret Stakes picks: keep them off other teams' phones entirely (a private row per team). Today every
  team's bet travels in the room's public view; each phone only draws its own team's, so it's hidden on screen but
  not from someone reading the room's data (11 Nov 2026).
- **todo**: What Do You See?: every phone gets the clear picture's file and blurs or zooms it on screen, so a player
  who opens the file by itself sees it clear (its name is a hash, so it doesn't say what it is). For a paid version:
  send only the step on screen (the TV renders each step as its own small file), or the clear file only at the reveal.

---

## 3. Everything else for the commercial phase

Some of these may not apply now or ever; they're here so nothing is forgotten.

### Money
- **todo**: Business model: one-off night pass, subscription, paid packs (themes, levels), free tier limits.
- **todo**: Payment provider (Stripe, app-store in-app purchase), refunds, invoices, VAT (EU sales).
- **todo**: Accounts: who pays (the host), what a guest needs (still nothing, ideally).

### Running costs and reliability
- **todo**: Supabase paid plan: the free tier has 5 to 28 s stalls the app works around; a product shouldn't depend on that.
- **todo**: Vercel plan and limits for commercial use (the free Hobby plan is not for commercial projects).
- **todo**: Error monitoring and uptime alerts; a status page or a "something's wrong" contact.
- **todo**: Backups and a restore test; what happens to saved nights.
- **todo**: Load: many parties at once (realtime connections and message quotas per plan).
- **todo, check before launch (the owner, 16 Nov)**: since 16 Nov every tap and every screen is sent twice: once
  through the database, as before, and once on a room's live line (faster, ~0.3-0.5 s a tap). That roughly doubles
  what a game uses of Supabase's realtime messages (each screen update counts once per phone in the room). Fine on
  today's free plan at our size; before commercial launch, check the numbers on a real busy night and decide: keep
  both, drop one, or move to a bigger Supabase plan.

### Legal and privacy
- **todo**: Privacy policy and terms; cookie / local storage notice where needed (EU: GDPR).
  - **doing (7 Nov 2026)**: a short "Data privacy" window at the foot of Settings (what is kept, where, for how long; copyright and credits). Still missing: a contact address for privacy requests, and terms.
- **todo**: What personal data is kept (names, team names, answers), for how long (nightly clean-up exists), deletion on request.
- **todo**: Age: party drinking themes (cocktails, Sexy Time); age gate or a family mode.
- **todo**: The name "Quiz Me Baby": trademark search; domain.
- **done (1 Dec)**: Imad (host photo and name in "Imad your MC") retired: his photo, name and lines are gone from the game; the MC is a generated voice (docs/VOICE.md).

### Content rights
- **todo**: Flags and landmark photos: check every licence allows commercial use (`party/public/flags/CREDITS.md`, `party/public/pins/CREDITS.md`).
- **todo**: Map data and the night-lights map: licence and attribution.
- **todo**: Brand names in questions (beers, logos, TV shows): fine as trivia, but no logos or images without rights.
  - **Checked online, 11 Nov 2026 (not legal advice; an hour with a lawyer before charging):**
    logo quiz apps are common on the App Store and say "fair use" in their listings; no court case found for or
    against one; the real risk is a brand asking a store or us to take a logo down. Simple text logos are free of
    copyright on Wikimedia Commons (still trademarks). Famous faces: free photos exist on Commons (copyright cleared
    with a credit), but the licence doesn't cover the person's own image rights; France asks for consent for
    commercial use and is easier on informational use; no case found about a trivia game.
  - **Decided (11 Nov, the owner):** use any pictures and logos wanted. One sentence in Settings' Copyright window
    gives the credit, says the game isn't associated with any brand, celebrity or person shown, and gives the
    contact for removal requests: Thierryboulos@hotmail.com. Each picture set stays removable on its own.
  - **todo (at launch):** replace that personal address with an official one (support@ or legal@ on the game's
    own domain) everywhere it appears: the Copyright window, the privacy contact, the terms.
- **todo**: Fact-check pass on the whole bank before selling it (wrong answers become complaints).

### Product
- **todo**: Abuse: rude team and player names in public rooms (filter, host can rename or remove).
- **todo**: Languages (French first?).
- **todo**: Accessibility pass (contrast, screen readers, text size).
- **todo**: App stores: keep it a web app, or wrap it.
- **todo**: Analytics (privacy-friendly): how many nights, which games, where people drop off.
- **todo**: Support: help page, contact address, feedback in the app.
- **todo**: Delete `index.html` at the root (the old GitHub Pages address's "Legacy" notice) and turn GitHub Pages
  off. Kept until then (22 Nov, the owner).

### From the Nov 2026 audit page
- **todo**: Items the owner marks "Save for commercial phase" on the audit page get copied here when the owner
  says "read the audit".

---

## 4. The commercial plan (11 Nov 2026)

The owner's ideas with Claude's suggestions. **Decided (11 Nov, the owner):** who pays, the free and paid split
with both additions, the prices, and the credit line. Still to build: everything under "Technical pieces".

### Who pays, who signs in (decided 11 Nov)
- **The host pays; guests never pay and never sign in.** A guest scans the QR and plays, as today. Only the person
  who creates the room needs an account, and only to buy.
- **Sign-in for the buyer only:** an e-mail link (no password), or Google / Apple. The purchase belongs to that
  account; a room that account opens is a full room for everyone in it.
- A free room needs no account at all (as today).

### Free and paid (decided 11 Nov)
| | Free | Paid |
|---|---|---|
| Question rounds | Easy, Medium, Hard; 8 broad themes; one pair of questions per theme and level | Every theme, the niche ones too; Expert; the whole bank |
| Mini-games | 4 of them | All of them |
| Advanced | Locked | Difficulty per theme, own questions and themes |
| Seeing the bank | Never | Never (see "Protecting the bank") |

Also decided: **3 to 8 teams is paid** (bigger parties are where it's worth most); **the free pack is fixed**, so a
second free night repeats questions (the reason to buy). "Play without TV" stays free.

### Price (decided 11 Nov)
- **A night pass: $4.99**, the full game for 48 hours.
- **Lifetime: $25**, the full game for good.
- No monthly plan (a party game is used in bursts).

### Protecting the bank
- **Remove "Choose questions" as it is:** it shows any host every question and answer. In its place: a difficulty
  per theme, and "Add your own questions". Nobody browses the bank.
- **Locked content never leaves the server.** Today the TV downloads the whole bank with its answers. Instead:
  - the bank sits in a database table nobody's phone or TV can read (no read rule at all);
  - at Start, a server function deals tonight's questions plus 4 spares per game (for "Change question";
    the owner, 11 Nov; 4, 23 Nov), and the room gets only those; when a game's spares run out, the TV asks the server
    for another batch on the spot (the same level first: Guess the Flag, 23 Nov);
  - answers stay on the server and the server judges (section 2, decision 1), so even tonight's answers never
    reach a phone before the reveal;
  - a cap of 10 rooms a day per account (or free player): generous, since people open a room, change their mind
    and open another, or switch devices (the owner, 11 Nov); enough to stop anyone harvesting the bank.
  Someone determined could still copy what they see, night by night: slow, and paid. That's as locked as a game
  people play can be.
- **Open Trivia DB questions** (decided 11 Nov): one credit line in the app's Copyright window ("Some questions
  are adapted from Open Trivia DB, opentdb.com."), nothing more.

### Technical pieces, in order
1. Deal and judge on the server (protects the bank; also closes section 2's first item).
2. Accounts for buyers (Supabase Auth: e-mail link, Google, Apple) and an "entitlements" table: who bought what,
   until when. Owner-only rules (door 3).
3. Payments through a merchant of record (Paddle or Lemon Squeezy handle EU VAT and invoices; Stripe alone
   leaves VAT to us). Web checkout, no app store, so no store commission. Webhook checks (door 7).
4. The free pack and the locks, enforced where the questions are dealt.
5. Paid hosting (Vercel Pro, Supabase Pro), error monitoring, backups.
6. Legal: terms, privacy contact, age notice, the name's trademark search, image licences (Imad retired, 1 Dec).
7. The 7-door security check (section 1), then launch.

### Launch and marketing, in a nutshell
1. Decide the split and the price above.
2. Protect the bank, clear the rights (steps 1 and 6).
3. Build accounts, payments and the free pack (steps 2 to 5).
4. A free beta with people who aren't friends: 10 to 20 real nights, watch where they get stuck.
5. A one-page site with a 30-second video of a real night, and the price.
6. Marketing that fits a party game: short videos of real nights (TikTok, Reels); every guest's phone ends the
   night with "Host your own night" (each party shows the game to 6 to 30 new people); bars and quiz hosts;
   the Lebanese diaspora for the Lebanon theme; dates that sell party games (New Year's Eve, Christmas, summer).
7. Measure nights played and free-to-paid; then languages (French, Arabic).

## 5. Stores: Steam, Microsoft Store, later phones (30 Nov 2026)

The plan for selling Quiz Me Baby on Steam and the Microsoft Store as well as on the website, from the same code,
the same Vercel and the same Supabase. Nothing here is decided until the owner says so; the open choices are marked
**to decide**. Fees and store rules were checked online on 30 Nov 2026; check them again at sign-up.

### 5.1 How it works (one game, three shops)

- **One game.** The Steam app and the Microsoft Store app are a small window that opens the live site's TV screen.
  Every push to `main` updates the website, Steam and Microsoft at once. Phones keep joining by QR in the browser,
  as today: guests never install anything, on any shop.
- **The window ("the shell")** is the only extra piece: it opens the game, tells our server who the player is on that
  shop, and nothing else. It changes rarely; only a change to it needs a new upload to Steam or Microsoft.
- **"Where am I running"**: the game knows if it is on the web, in the Steam app or in the Microsoft app, and changes
  one thing: how you buy. Web: our checkout. Steam: nothing to buy (the game was bought on Steam). Microsoft:
  Microsoft's buy button. Steam and Microsoft don't allow our own checkout inside a game sold there.
- **"Who paid" (the entitlements table, §4 step 2)**: one table, three kinds of name tag. A web buyer is an e-mail;
  a Steam buyer is their Steam ID (Steam tells us, no sign-up); a Microsoft buyer is their Microsoft account. A room
  opened by any of them is a full room for everyone in it. A purchase works on the shop it was bought on; linking
  shops ("connect my Steam") is a later extra.
- **The six setups**: the Steam and Microsoft apps are the TV, so every TV setup (2 teams with a host, 2 teams with
  no host, 3 to 8 teams) works there as on the web. "Play without TV" doesn't apply inside the apps (no TV); it stays
  on phones, in the browser, as today.
- **What the shops take**: web through a merchant of record about 5% plus a small fee per sale; Steam 30%;
  Microsoft 12% for games when its payment system is used.

### 5.2 Start with which one? (Claude's suggestion, to decide)

**Steam is the main shop; Microsoft is the free dry run, done while waiting for Steam.**

- Microsoft is free and quick to *list* (the site already has a web-app manifest, `party/app/manifest.ts`; PWABuilder
  packages it), but *selling* there needs Microsoft's own payment system, about the same work as Steam, for a much
  smaller party-game audience. Microsoft gives no public download numbers, and discovery for small games is weak.
- Steam is where party gamers shop: wishlists, Remote Play Together (friends in other cities share one TV), Steam
  Deck, sales events and a free demo. Jackbox lives there.
- Steam is slow to open (account checks, a waiting period after the fee, a "Coming Soon" page before release), so the
  Steam account goes first, the Microsoft listing fills the wait.

So: **open the Steam account now; put a free Microsoft version up first (the free pack only, nothing to buy) to test
the shell, the age rating and a store review; launch paid on the web and Steam the same week; add Microsoft's paid
unlock after.**

### 5.3 The plan, in order

**Phase 0: start the clocks (the owner, now; nothing to build)**
- **todo**: Steamworks account: sign up, pay the $100 Steam Direct fee (paid back after $1,000 of sales), identity,
  tax and bank details. Note the waiting period before a first release (check at sign-up).
- **todo**: Microsoft Partner Center: individual developer account (free; ID and selfie check).
- **todo**: The name's trademark search (§3, Legal) before it goes on any store page.
- **todo**: A support e-mail on the game's own domain (§3): every store asks for a support contact and a privacy link.

**Phase 1: the paid game, once for all shops (§4 "Technical pieces" 1 to 5, unchanged)**
- **todo**: Deal and judge on the server (protects the bank; an installed app is easier to dig into than a site).
- **todo**: Accounts for web buyers, payments through a merchant of record, the free pack and the locks.
- **todo**: Paid hosting (Vercel Pro, Supabase Pro), error monitoring, backups. One server serves every shop: if it's
  down, all three are down.

**Phase 2: ready for shops (in the game, one change for all)**
- **todo**: The entitlements table takes a source: web, Steam, Microsoft (later Apple, Google). Owner-only rules
  (door 3). Steam IDs are checked on the server only, never trusted from the app.
- **todo**: "Where am I running": the buy screen per shop (web checkout / none on Steam / Microsoft's button), and no
  link to the web checkout inside the Steam or Microsoft app.
- **todo**: Legal pages every store asks for: privacy policy, terms, support page, age notice.
- **todo**: Content rights before any store page (§3, Content rights): Imad retired on 1 Dec (no consent needed now); the
  logos and celebrity pictures decision of 11 Nov, reviewed with the stores in mind (a brand's complaint to a store can
  take the whole listing down, not only one picture).
- **todo**: Age rating: the drinking themes and Sexy Time decide it (IARC questionnaire on Microsoft and Google,
  Steam's content survey). **To decide**: keep them in the store version, or ship them as an 18+ pack.

**Phase 3: Microsoft Store, free version (the dry run)**
- **todo**: Package the site with PWABuilder (the manifest, icons, a start page that opens the TV screen).
- **todo**: Store listing: screenshots of the TV and phones, a short description, the age rating, privacy link.
- **todo**: Submit as a Game, free, the free pack only, no purchase inside. Learn from the review.

**Phase 4: Steam**
- **todo (Claude Code)**: The shell: an Electron window opening the TV screen full screen, built for Windows (and
  Mac / Linux / Steam Deck if cheap: it's the same window).
- **todo (Claude Code)**: Steam sign-in: the shell gets the player's Steam ticket (steamworks.js); our server checks it
  with Steam and asks whether that Steam ID owns the game, then writes it in the entitlements table. The Steam Web
  API key stays on the server only.
- **todo (Claude Code)**: Remote Play Together switched on and tested (phones join by QR as usual; remote friends
  through Steam).
- **todo (Claude Code)**: The upload: a one-command script for the owner (SteamCMD with the owner's Steam login; the
  owner types the login and code, never Claude).
- **todo (the owner)**: Test the Steam build on a Windows PC with Steam, in every setup.
- **todo**: Store page: capsule images in Steam's sizes, 5+ screenshots, a 30 to 60 s trailer of a real night,
  tags (Party, Trivia, Local Multiplayer, Remote Play Together), languages, the content survey.
- **todo**: "Coming Soon" page live well before launch (Steam requires a minimum time; check at sign-up) to collect
  wishlists; every guest's phone, the website and the videos point to "Wishlist on Steam".
- **todo, to decide**: A free Steam demo (the free pack) and a Steam Next Fest slot: the main free promotion Steam
  gives small games.
- **todo**: Steam's build and store page reviews (a few days each).

**Phase 5: launch**
- **todo**: Web and Steam paid on the same day; Microsoft stays free until Phase 6.
- **todo**: Launch discount (Steam allows one at launch), and the dates that sell party games (§4 Launch:
  New Year's Eve, Christmas, summer; Steam's seasonal sales).
- **todo**: The 7-door security check (§1) before launch, as already planned.

**Phase 6: after launch**
- **todo**: Microsoft paid unlock with Microsoft's payment system (12%).
- **todo**: Phones: Android first (easier), iPhone only with real native features (Apple rejects website wrappers);
  both take their own payment for unlocks. Smart TVs (Fire TV, Android TV) as a possible "TV" shop.
- **todo**: Linking shops ("connect my Steam") if buyers ask for it.

### 5.4 Price (to decide)

What similar games charge on Steam (US prices, 30 Nov 2026):

| Game | What it is | Price |
|---|---|---|
| Jackbox Party Pack 11 (2025) | 5 party games, phones as controllers | $29.99 |
| Jackbox Party Pack 1 to 3 | 5 games each | $24.99 |
| It's Quiz Time (2017) | trivia, phones, 30,000+ questions | $24.99 |
| Use Your Words (2017) | phone party game | $14.99 |
| Papa's Quiz (2020) | trivia, phones, 1 to 8 players | $12.99 |
| Party Quiz (2023, full release 2026) | trivia, phones, own quizzes | $11.99 |

- Small phone-trivia games sit at **$12 to $15**; $25 to $30 is for Jackbox's five-game packs.
- **Claude's suggestion**: Steam at **$14.99** (the full game for good, with launch and seasonal discounts). It sits
  below the planned web Lifetime of $25: **to decide** whether the web Lifetime comes down to match (one price
  everywhere is simpler and fairer), or the web keeps the $4.99 night pass as its cheaper way in.

### 5.5 What to expect (benchmark and estimate, not a promise)

Steam doesn't publish sales. The usual estimate is about **25 to 30 sales per Steam review** for recent games
(more, 40 to 50, for older ones). On that basis:

| Game | Steam reviews | Estimated copies (lifetime) |
|---|---|---|
| Use Your Words (2017) | 747 | about 19,000 to 30,000 |
| Jackbox Party Pack 11 (2025) | 429 | about 11,000 to 13,000 on Steam (Jackbox sells mostly elsewhere) |
| It's Quiz Time (2017) | 226 | about 6,000 to 9,000 |
| Party Quiz (2023) | 155 | about 3,900 to 4,700 |
| Papa's Quiz (2020) | 120 | about 3,000 to 3,600 |

And the wider picture: about half of 2025's Steam releases never reached 10 reviews, the median game earns about
$1,000 in its lifetime, and about 3% reach 1,000 reviews.

**Quiz Me Baby on Steam, first year, at $14.99** (each copy leaves about $6.60 after discounts, regional prices,
Steam's 30% and refunds):

| | Reviews | Copies | Money to us |
|---|---|---|---|
| Low: launched, little marketing | ~20 | ~600 | ~$4,000 |
| Middle: steady short videos, the Coming Soon page and a demo, the Lebanese diaspora | ~100 | ~3,000 | ~$20,000 |
| High: one video or streamer takes off | ~400 | ~12,000 | ~$80,000 |

Claude's read: **the middle is a realistic goal, the low is the most common outcome** for a first game with no
marketing. What moves it is marketing more than features: wishlists before launch, a demo, and videos of real
nights. Steam adds to the web, it doesn't replace it: the web keeps the guests who scan a QR and want to host their
own night.

## Sounds and voices (1 Dec)

- **ElevenLabs sounds:** the free plan's commercial licence covers speech and music, not sound effects. The effects
  are made on Starter (the owner subscribed on 1 Dec, $1 the first month, then $6; a reminder to cancel is set for
  10 Jan); `party/data/voice/sounds.json` notes the plan that made each file. The 4 music tracks were made on the
  free plan (music is covered); check ElevenLabs' terms once more before selling.
- **Google voices (the MC's lines, the questions read aloud):** check Google's terms for using generated speech in a
  product that's sold before selling.
