import type { Card, Rank, Slot } from "./cards.ts";
import type { ClientRole } from "./client.ts";
import { BOARD_SIZE, type Board, type GameError, type GameState } from "./game.ts";
import { HAND_SIZE, type Hand, type Player, type Spectator, type UserID } from "./user.ts";

type SuitedCard = Extract<Card, { rank: Rank }>;
export const isCardSuited = (card: Card): card is SuitedCard => 'rank' in card;

export function compareHands(hand1: Hand, hand2: Hand): boolean {
    // Both null
    if (hand1 === null && hand2 === null) return true;
    // Only 1 null
    if (hand1 === null || hand2 === null) return false;
    for (let index = 0; index < HAND_SIZE; index++) {
        const card1 : Card = hand1[index]!;
        const card2 : Card = hand2[index]!;
        if (!compareCards(card1, card2)) return false;
    }
    return true;
}

export function compareSlots(slot1: Slot, slot2: Slot): boolean {
    // Both null
    if (slot1 === null && slot2 === null) return true;
    // Only 1 null
    if (slot1 === null || slot2 === null) return false;
    return compareCards(slot1, slot2);
}
export function compareCards(card1: Card, card2: Card): boolean {
    const isFirstSuited =   isCardSuited(card1);
    const isSecondSuited =  isCardSuited(card2);
    // If jokers, just check the suit
    if (!isFirstSuited && !isSecondSuited) return (card1.suit === card2.suit);
    // If suited, check both parameters
    if (isFirstSuited && isSecondSuited) return (card1.rank === card2.rank && card1.suit === card2.suit);

    return false;
}

// Mutable type for computing
export type Mutable<T> = {
    -readonly [P in keyof T]: T[P]
};

export function assertNever(x: never): never {
    throw new Error(`Unexpected value: ${x}`);
}

// Card slot to array index conversion
export function toIndex(slot: number): number {
    // Table starts at 1
    const id = slot - 1;
    // Sanity check
    if (id < 0 || id >= BOARD_SIZE) throw gameError("outOfBoard");
    return id;
}

// Get board slot
export function getBoardSlot(board : Board, slot: number) : Slot {
    const actualSlot = toIndex(slot);
    return board[actualSlot]!;
}
// Check if the board slot is empty or has a card
export function isBoardSlotTaken(slot: number, board : Board) {
    const cardSlot : Slot = getBoardSlot(board, slot);
    return (cardSlot !== null);
}

export function isGameFullPlayers(state : GameState) {
    if (state.phase !== "lobby") return true;
    return (state.players.player1 !== null && state.players.player2 !== null);
}

// Returns a gameError from string
export function gameError(kind: GameError["kind"]): GameError {
    return { kind } as GameError;
}

export function isGameError(error: unknown): error is GameError {
    return typeof error === "object"
        && error !== null
        && "kind" in error;
}

// Find user's role in the game
export function findRole(userID: UserID, state : GameState) : ClientRole {
    if (state.players.player1 !== null && state.players.player1.userId === userID) return { type: "player", playerID: 1 };
    if (state.players.player2 !== null && state.players.player2.userId === userID) return { type: "player", playerID: 2 };
    for (const spectator of state.spectators) {
        if (spectator.userId === userID) return { type: "player", playerID: 2 };
    }
    return { type: "none" };
}
