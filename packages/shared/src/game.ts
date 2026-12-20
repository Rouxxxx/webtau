import type { Card, Slot } from "./cards.ts";
import type { Player, Spectator } from "./user.ts";

// Portau's board has 1 slot per card ranking, so 13
// Deck holds all cards, 14x4 = 56 cards
export const BOARD_SIZE : number = 13;
export type Board = readonly [Slot, Slot, Slot, Slot, Slot, Slot, Slot, Slot, Slot, Slot, Slot, Slot, Slot];
export const DECK_START_SIZE : number = 56;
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

export type Players = Record<Turn, Player>
// When game is during lobby, players can join / leave
export type PlayersNullable = Record<Turn, Player | null>

export type GameState =
    | { readonly phase: "lobby";    readonly players:   PlayersNullable;    readonly spectators : Spectators }
    | { readonly phase: "playing";  readonly players:   Players;            readonly spectators : Spectators; readonly board: Board; readonly deck: Deck; readonly turn: Turn; readonly gameSeed : number, readonly tradesThisTurn : number; }
    | { readonly phase: "ended";    readonly players:   Players;            readonly spectators : Spectators; readonly board: Board; readonly deck: Deck; readonly turn: Turn; readonly gameSeed : number }

// Game errors, subject to change
export type GameError =
    | { kind: "unrecognizedAction" }
    | { kind: "malformedRequest" }
    | { kind: "spectatorPlay" }
    | { kind: "notPlayerTurn" }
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
    | { kind: "gameNotLobby" }
    | { kind: "gameNotPlaying" }
    | { kind: "playersFull" }
    | { kind: "playersNotFull" }
    | { kind: "gameAlreadyStarted" }
    | { kind: "emptyHandAccess" }
    | { kind: "userNotExist" }
    | { kind: "userNotFound" }
    | { kind: "playerNotFound" }
    | { kind: "spectatorNotFound" }
    | { kind: "userAlreadyInGame" }
    | { kind: "userNotInGame" }
    | { kind: "playerLeaveActiveGame" }
    | { kind: "indexOutOfHand" }
    | { kind: "cannotTrade" }
    | { kind: "cannotDiscard" }
    | { kind: "stealWithJoker" }
    | { kind: "stealNotJoker" }
    | { kind: "thisShouldntHappen" }