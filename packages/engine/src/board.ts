import type { Board, Card, GameError, Mutable, Slot } from '@webtau/shared';
import { isCardSuited, isBoardSlotTaken, getBoardSlot, gameError, toIndex, BOARD_SIZE, compareSlots } from '@webtau/shared';

// Init a board
export function initBoard() : Board {
    return [null, null, null, null, null, null, null, null, null, null, null, null, null]
}
export function compareBoards(board1: Board, board2: Board) : boolean {
    for (let index = 0; index < BOARD_SIZE; index++) {
        if (!compareSlots(board1[index]!, board2[index]!)) return false;
    }
    return true;
}
// Sanity check on the tuple (card, slot)
export function isLegalCardPlace(card: Card, slot: number) {
    // Jokers can be placed anywhere
    if (!isCardSuited(card)) return true;

    // Suited cards can only be placed on same slot as their rank
    const cardRank: number = card.rank;
    return (cardRank === slot);
}

// Check if no slots are empty on board
export function isBoardFull(board: Board) : boolean {
    for (const card of board) {
        if (card === null) return false;
    }
    return true;
}

// Check if an input is valid
export function canPlaceCard(card: Card, board : Board, slot: number) : GameError | null {
    // Handle (card, slot) mismatch
    if (!isLegalCardPlace(card, slot)) return gameError("mismatchCardSlot");

    // If empty, can place everything
    const taken : boolean = isBoardSlotTaken(slot, board);
    if (!taken) return null;

    // At this point we know for sure the slot is taken
    const boardSlot : Card = getBoardSlot(board, slot)!;
    const isBoardSlotJoker : boolean = !isCardSuited(boardSlot);
    const isJoker : boolean = !isCardSuited(card);

    // Jokers cannot be placed on taken slots
    if (isJoker) return gameError("placeJokerOnTaken");
    // Suited cards can only be placed taken slots if theyre jokers
    if (!isBoardSlotJoker) return gameError("placeSuitOnSuit");

    return null;
}

// Place a card on the board
export function placeCardBoard(card: Card, board: Board, slot: number) : Board {
    const canPlaceError : GameError | null = canPlaceCard(card, board ,slot);
    if (canPlaceError !== null) throw canPlaceError;

    // Make a copy of the board
    const boardCopy: Mutable<Board> = [...board];

    const index : number = toIndex(slot);
    boardCopy[index] = card;
    return boardCopy as Board;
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