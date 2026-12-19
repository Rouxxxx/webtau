import type { Card } from "./cards.ts";
import type { GameState, GameError } from "./game.ts";
import type { User } from "./user.ts";

// All available actions in the game
// PLAY : put a card on the board
// TRADE : discard one card for a new one
// DISCARD : discards whole hand, get 4 new cards
// STEAL : takes a joker on the board and replace it with the same-rank card as the joker is placed on
//         example : joker at Slot 5, player uses 5-rank card to switch and get the joker
export type GameAction =
    | { kind: "start"; number: number }
    | { kind: "stop"; }
    | { kind: "play"; card: Card; slot: number; }
    | { kind: "trade"; card: Card }
    | { kind: "discardHand" }
    | { kind: "stealJoker";  card: Card }
    | { kind: "playerJoin";  user: User }
    | { kind: "playerLeave";  user: User }
    | { kind: "playerConnect";  user: User }
    | { kind: "playerDisconnect";  user: User }
    | { kind: "spectatorJoin";  user: User }
    | { kind: "spectatorLeave";  user: User };

// Check if a move succeeded, or was blocked by game engine
export type CommandResult =
  | { ok: true;  state: GameState }
  | { ok: false; error: GameError };