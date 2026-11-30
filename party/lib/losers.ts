/* THE LOSERS PICK (30 Nov, the owner): Setup sets only how many games and trivia rounds; after each game the team that
   lost picks the next one (the first pick: Team A's captain). One shape for every setup: the 2-team TV builds it from
   its engine (lib/tv/view.ts losersPub), the 3-8 team TV from its own (lib/many/view.ts); the screens are one piece
   (components/LosersPick.tsx). */

export type LosersPub = {
  team: number;                    // who picks (or picked)
  n: number; of: number;           // this pick's number, and how many picks the night has
  games: { key: string; lv: boolean }[];   // the games still on the menu (lv: it has levels)
  themes: string[];                // the trivia themes still on the menu
  all: string[];                   // every theme (the played ones show crossed out)
  left: { games: number; rounds: number };
  last: boolean;                   // the night's last pick (Secret Stakes and the Battle are on it)
  picked?: { key?: string; theme?: string; level: string | null; auto: boolean; team: number };
};

/* the games with levels (Easy, Medium, Hard; trivia also Expert) */
export const LOSERS_LEVELS_ON: Record<string, boolean> = { map: true, pin: true, airport: true, majority: true, see: true, flag: true, dish: true };
export const LOSERS_SECS = 30;

export const LEVEL_NAMES: Record<string, string> = { easy: "Easy", medium: "Medium", hard: "Hard", expert: "Expert" };
/* each game's full name, and the short one on its tile */
export const LOSERS_GAMES: Record<string, [string, string]> = {
  flag: ["Guess the Flag", "Flag"], pin: ["Drop the Pin", "Drop the Pin"], closest: ["Closest To Wins", "Closest"], map: ["Guess the Map", "Map"],
  majority: ["Majority Rules", "Majority"], see: ["What Do You See?", "See?"], fool: ["Fool Me Twice", "Fool"], roulette: ["Russian Roulette", "Roulette"],
  dish: ["Guess the Cocktail or Dish", "Cocktail"], auction: ["The Auction", "Auction"], saysame: ["Don't Say the Same as Me", "Say the Same"], say: ["Don't Say the Same as Me", "Say the Same"],
  airport: ["Guess the Airport", "Airport"], battle: ["Battle of the Captains", "Battle"], stakes: ["Secret Stakes", "Stakes"],
};
export const losersTitle = (p: { key?: string; theme?: string }) => (p.theme ? `Trivia: ${p.theme}` : LOSERS_GAMES[p.key || ""]?.[0] || "");
/* the words (the owner's: "The losing team, Lions, are picking their next game"; the first pick has no loser yet) */
export const losersPicking = (n: number) => (n <= 1 ? { pre: "", post: " are picking the first game" } : { pre: "The losing team, ", post: ", are picking their next game" });
export const losersPickedLine = (n: number) => (n <= 1 ? { pre: "", post: " picked" } : { pre: "The losing team, ", post: ", picked" });
export const LOSERS_RANDOM = "No pick in time: picked at random";
