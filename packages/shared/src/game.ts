import type { Card, Slot } from "./cards.ts";
import type { Player, Spectator } from "./user.ts";

// Portau's board has 1 slot per card ranking, so 13
// Deck holds all
export type Board = readonly [Slot, Slot, Slot, Slot, Slot, Slot, Slot, Slot, Slot, Slot, Slot, Slot, Slot];
export type Deck = readonly Card[];

// Portau is turn-based, users play one by one
export const TURNS = ["player1", "player2"] as const;
export type Turn = (typeof TURNS)[number];

// Spectators can join anytime, and cannot act in any way in the game
// TODO : limit the amount ?
export type Spectators = readonly Spectator[];

// Portau game has 3 states
// LOBBY : game hasn't started, players can still join and get seated
// PLAYING : game is on, each user plays one by one
// ENDED : game is over, shows scores to everyone
export const PHASES = ["lobby", "playing", "ended"] as const;
export type Phase = (typeof PHASES)[number];

// Rng type : hold the seed for the whole game
export type Rng = () => number;

export type GameState =
    | { readonly phase: "lobby"; readonly players: Record<Turn, Player | null>; readonly spectators : Spectators }
    | { readonly phase: "playing"; readonly players: Record<Turn, Player>; readonly spectators : Spectators; readonly board: Board; readonly deck: Deck; readonly turn: Turn; readonly rng : Rng }
    | { readonly phase: "ended"; readonly players: Record<Turn, Player>; readonly spectators : Spectators; readonly board: Board; readonly deck: Deck; readonly turn: Turn; readonly rng : Rng }

// Game errors, subject to change
export type GameError =
    | { kind: "spectatorPlay" }
    | { kind: "notYourTurn" }
    | { kind: "cardNotInHand" }
    | { kind: "slotOccupied" }
    | { kind: "tradeLimitReached" }
    | { kind: "boardFull" }
    | { kind: "deckEmpty" }
    | { kind: "outOfBoard" }
    | { kind: "mismatchCardSlot" }
    | { kind: "notPlayableCard" }
    | { kind: "placeJokerOnTaken" }
    | { kind: "placeSuitOnSuit" }