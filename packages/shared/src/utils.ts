import type { Card, Rank, Slot } from "./cards.ts";
import type { Board, GameError } from "./game.ts";
import { RANKS } from "./cards.ts";

type SuitedCard = Extract<Card, { rank: Rank }>;
export const isCardSuited = (card: Card): card is SuitedCard => 'rank' in card;

export function areCardsEqual(card1: Card, card2: Card): boolean {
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
    if (id < 0 || id >= RANKS.length) throw gameError("outOfBoard");
    return id;
}

// Get board slot
export function getBoardSlot(board : Board, slot: number) : Slot {
    const actualSlot = toIndex(slot);
    return board[actualSlot]!;
}
// Check if the board slot is empty or has a card
export function isBoardSlotTaken(board : Board, slot: number) {
    const cardSlot : Slot = getBoardSlot(board, slot);
    return (cardSlot !== null);
}

// Returns a gameError from string
export function gameError(kind: GameError["kind"]): GameError {
    return { kind } as GameError;
}