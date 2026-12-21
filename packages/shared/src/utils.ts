import type { Card, Rank, Slot, Suit } from "./cards.ts";
import type { ClientRole, PublicGameState } from "./client.ts";
import { BOARD_SIZE, type Board, type GameError, type GameState } from "./game.ts";
import { HAND_SIZE, type Hand, type Player, type UserID } from "./user.ts";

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
export function findRole(userID: UserID, state : PublicGameState) : ClientRole {
    if (state.players.player1 !== null && state.players.player1.userId === userID) return { type: "player", playerID: 1 };
    if (state.players.player2 !== null && state.players.player2.userId === userID) return { type: "player", playerID: 2 };
    for (const spectator of state.spectators) {
        if (spectator.userId === userID) return { type: "spectator" };
    }
    return { type: "none" };
}

export function toPublicGameState(state: GameState): PublicGameState {
    if (state.phase === "lobby") return state;
    const { deck, gameSeed, ...publicState } = state;
    return publicState;
}

export function getCardId(card: Card) : string {
    let str = "";
    if (isCardSuited(card)) str = card.rank + str;
    switch (card.suit) {
        case "suns": str    = "s" + str; break;
        case "moons": str   = "m" + str; break;
        case "blooms": str  = "b" + str; break;
        case "cores": str   = "c" + str; break;
    }
    return str;
}

export function getCardFromId(id: string) : Card {
    if (id === null || id === "") throw gameError("cardNotInHand");
    const suitstr = id[0];
    let suit : Suit;

    switch(suitstr) {
        case "s": suit = "suns";    break;
        case "m": suit = "moons";   break;
        case "b": suit = "blooms";  break;
        case "c": suit = "cores";   break;
        default:                    throw gameError("cardNotInHand");
    }

    if (id.length === 1) return { suit };

    const rank : number = Number(id.slice(1));
    if (!Number.isInteger(rank)) throw gameError("cardNotInHand");
    return { suit: suit, rank: rank as Rank };
}


// Find card index in hand
export function findCardIndex(card: Card, hand: Hand) : number {
    if (hand === null) throw gameError("emptyHandAccess");
    for (let index = 0; index < HAND_SIZE; index++) {
        const handCard : Card = hand[index]!;
        if (compareCards(card, handCard)) return index;
    }
    return -1;
}


// Everytime a card is traded, new card is placed at end of hand
// To check if the card was traded this turn, we just check how "deep" it is in the end
// 1 trade: no last card, 2 trades: no 2 last cards, etc
export function canTradeCard(player : Player, indexToPlay: number, tradesThisTurn: number) : boolean {
    const maxIndex : number = (HAND_SIZE - 1) - tradesThisTurn;
    if (indexToPlay > maxIndex) return false;
    return player.score > 0;
}

// Find all board slots where a card can be placed
// Jokers can be placed on all free slots
// Suits can only be placed on their own rank's slot, if its empty or with a Joker
export function findAllAvailableSlots(card: Card, board: Board) : Rank[]{
    // jokers
    if (!isCardSuited(card)) {
        const ranks : Rank[] = [];
        for (let index = 0; index < BOARD_SIZE; index++) {
            const slot = board[index];
            if (slot === null) ranks.push(index + 1 as Rank);
        }
        return ranks;
    }
    
    // suits
    const boardSlot : Slot = board[toIndex(card.rank)]!;
    if (boardSlot === null || !isCardSuited(boardSlot)) return [card.rank];
    return [];
}
// Find all board slots where a card can be placed
// Jokers can be placed on all free slots
// Suits can only be placed on their own rank's slot, if its empty or with a Joker
export function findAllScoring(board: Board) : number[]{
    const points : number[] = [];
    for (let index = 0; index < BOARD_SIZE; index++) {
        const slot = board[index];
        if (slot === null) {
            points.push(calculatePoints(index + 1, board));
            continue;
        }
        points.push(0);
    }
    return points;
}


// Get the amount of points player can get by placing a card on the board
// RULES FOR TAU POINTS
// If not between two cards, 2 points
// If the distance to left and right closest cards is different, 4 points
// If the distance to left and right closest cards is same, 7 points
export function calculatePoints(slot: number, board: Board) : number {
    if (slot < 1 || slot > BOARD_SIZE) throw gameError("outOfBoard");

    if (isBoardSlotTaken(slot, board)) throw gameError("slotOccupied");;
    const [rankLeft, cardLeft]  : [number, Slot]    = getCardLeft(slot, board);
    const [rankRight, cardRight] : [number, Slot]   = getCardRight(slot, board);

    // If not between two cards, 2 points
    if (cardLeft === null || cardRight === null) return 2;

    // If distance to left and right cards are different, 4 points
    const distLeft :  number = slot - rankLeft;
    const distRight : number = rankRight - slot;
    if (distLeft !== distRight) return 4;
    if (distLeft === distRight) return 7;
    throw new Error(`Point calculation failed`);
}

// Get the closest card on the left
export function getCardLeft(slotNumber: number, board: Board) : [number, Slot] {
    // Slot 1, nothing on the left
    if (slotNumber === 1) return [-1, null];
    let index: number = toIndex(slotNumber - 1);
    while (index >= 0) {
        const slot : Slot = board[index]!;
        if (slot !== null) return [index + 1, slot];;
        index--;
    }
    return [-1, null];
}
// Get the closest card on the right
export function getCardRight(slotNumber: number, board: Board) : [number, Slot] {
    // Slot 13, nothing on the right
    if (slotNumber === 13) return [-1, null];
    let index: number = toIndex(slotNumber + 1);
    while (index < BOARD_SIZE) {
        const slot : Slot = board[index]!;
        if (slot !== null) return [index + 1, slot];
        index++;
    }
    return [-1, null];
}