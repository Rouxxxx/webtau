import type { Board, Card, GameError, Mutable } from '@webtau/shared';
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