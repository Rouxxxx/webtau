import type { Card } from "./cards.ts";
import type { GameError, GameState } from "./game.ts";

// Room status server-side
export type RoomInfo =
    | { readonly phase: "empty" }
    | { readonly phase: "playing",  readonly uid: string, state: GameState } // TODO : add clients there
    | { readonly phase: "ended",    readonly uid: string, state: GameState }

// Actions client can send to server
export type ClientAction =
    | { readonly type: "hello", readonly displayName: string, readonly adminToken: string | null }
    | { readonly type: "startGame" }
    | { readonly type: "endGame" }
    | { readonly type: "leave" }
    | { readonly type: "playerJoin" }
    | { readonly type: "spectatorJoin" }
    | { readonly type: "play";          card: Card, slot: number }
    | { readonly type: "trade";         card: Card }
    | { readonly type: "stealJoker";    card: Card }
    | { readonly type: "discardHand" }
    
// Messages client send to server
export type ClientMessage = { readonly sessionToken: string | null, clientAction: ClientAction }

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;
export type PublicGameState = DistributiveOmit<GameState, "deck" | "gameSeed">;
export type ServerMessage =
    | { readonly type: "hello",         state: PublicGameState, uid: string, sessionToken: string | null, isAdmin: boolean }
    | { readonly type: "gameUpdate",    state: PublicGameState }
    | { readonly type: "gameStart",     state: PublicGameState }
    | { readonly type: "gameEnd",       state: PublicGameState }
    | { readonly type: "error", readonly error: GameError }

export type ClientRole =
    | { readonly type: "player",     readonly playerID : 1 | 2}
    | { readonly type: "spectator",}
    | { readonly type: "none" }