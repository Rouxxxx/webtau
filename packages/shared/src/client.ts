import type { Card } from "./cards.ts";
import type { GameState } from "./game.ts";

// Room status server-side
export type RoomInfo =
    | { readonly phase: "empty" }
    | { readonly phase: "playing",  readonly uid: string, state: GameState } // TODO : add clients there
    | { readonly phase: "ended",    readonly uid: string, state: GameState }

// Actions client can send to server
export type ClientAction =
    | { readonly type: "hello", readonly displayName: string }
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
