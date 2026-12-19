import { describe, it, expect, } from 'vitest';
import type { Card, Board, Slot } from '@webtau/shared';
import { gameError } from '@webtau/shared';
import { isLegalCardPlace, canPlaceCard, placeCardBoard, initBoard, compareBoards, isBoardFull, calculatePoints, getCardLeft, getCardRight } from '../src/board';

const joker : Card = { suit : "suns" };
const suit1 : Card = { suit : "blooms", rank : 1 };
const suitSameRank : Card = { suit : "cores", rank : 1 };
const suitJokerRank : Card = { suit : "cores", rank : 2 };
const suitDiffRank : Card = { suit : "cores", rank : 4 };

const slotEmpty : Slot = null;
const board : Board = [suit1, joker, slotEmpty, slotEmpty, slotEmpty, slotEmpty, slotEmpty, slotEmpty, slotEmpty, slotEmpty, slotEmpty, slotEmpty, slotEmpty]

describe('isLegalCardPlace', () => {
    // Joker can be played on any slot
    it('jokers always true', () => {
        expect(isLegalCardPlace(joker, 1)).toBeTruthy();
    });
    // Joker can be only be played on same slot as their rank
    it('suit same slot', () => {
        expect(isLegalCardPlace(suit1, 1)).toBeTruthy();
    });
    it('suit different slot', () => {
        expect(isLegalCardPlace(suitDiffRank, 1)).toBeFalsy();
    });
});


describe('legalMoves', () => {
    it('canPlaceCard suit on empty', () => {
        expect(canPlaceCard(suitDiffRank, board, 4)).toBeNull();
    });
    it('canPlaceCard joker on empty', () => {
        expect(canPlaceCard(joker, board, 4)).toBeNull();
    });
    // Legal, steal
    it('canPlaceCard suit on joker', () => {
        expect(canPlaceCard(suitJokerRank, board, 2)).toBeNull();
    });

    it('placeCardBoard suit on empty', () => {
        const newBoard = placeCardBoard(suitDiffRank, board, 4);
        const newBoardReference : Board = [board[0], board[1], board[2], suitDiffRank, board[4], board[5], board[6], board[7], board[8], board[9], board[10], board[11], board[12]]
        expect(newBoard).toEqual(newBoardReference);
    });
    it('placeCardBoard joker on empty', () => {
        const newBoard = placeCardBoard(joker, board, 4);
        const newBoardReference : Board = [board[0], board[1], board[2], joker, board[4], board[5], board[6], board[7], board[8], board[9], board[10], board[11], board[12]]
        expect(newBoard).toEqual(newBoardReference);
    });
    // Legal, steal
    it('placeCardBoard suit on joker', () => {
        const newBoard = placeCardBoard(suitJokerRank, board, 2);
        const newBoardReference : Board = [board[0], suitJokerRank, board[2], board[3], board[4], board[5], board[6], board[7], board[8], board[9], board[10], board[11], board[12]]
        expect(newBoard).toEqual(newBoardReference);
    });
});


describe('illlegalMoves', () => {
    let thrownError: unknown;
    // Illegal, suit can only be placed on jokers
    it('suit on suit', () => {
        try             { placeCardBoard(suitSameRank, board, 1); } 
        catch (error)   { thrownError = error; }
        expect(thrownError).toEqual(gameError("placeSuitOnSuit"));
    });
    // Illegal, no joker ontop of another card
    it('joker on joker', () => {
        try             { placeCardBoard(joker, board, 2); } 
        catch (error)   { thrownError = error; }
        expect(thrownError).toEqual(gameError("placeJokerOnTaken"));
    });
    // Illegal, no joker ontop of another card
    it('joker on suit', () => {
        try             { placeCardBoard(joker, board, 1); } 
        catch (error)   { thrownError = error; }
        expect(thrownError).toEqual(gameError("placeJokerOnTaken"));
    });

    // Illegal, suit can only be placed on jokers
    it('suit on suit', () => {
        expect(canPlaceCard(suitSameRank, board, 1)).toEqual(gameError("placeSuitOnSuit"));
    });
    // Illegal, no joker ontop of another card
    it('joker on joker', () => {
        expect(canPlaceCard(joker, board, 2)).toEqual(gameError("placeJokerOnTaken"));
    });
    // Illegal, no joker ontop of another card
    it('joker on suit', () => {
        expect(canPlaceCard(joker, board, 1)).toEqual(gameError("placeJokerOnTaken"));
    });
});

describe('board state', () => {
    const emptyBoard : Board = [null, null, null, null, null, null, null, null, null, null, null, null, null];
    it('compareBoards OK', () => {
        const board1 : Board = [null, {suit: "blooms"}, null, null, {suit: "cores", rank: 1}, null, null, null, null, null, null, null, null];
        const board2 : Board = [null, {suit: "blooms"}, null, null, {suit: "cores", rank: 1}, null, null, null, null, null, null, null, null];
        expect(compareBoards(board1, board2)).toBeTruthy();
    });
    it('compareBoards NOK', () => {
        const board1 : Board = [null, {suit: "blooms"}, null, null, {suit: "cores", rank: 1}, null, null, null, null, null, null, null, null];
        const board2 : Board = [null, {suit: "blooms"}, null, null, {suit: "cores", rank: 2}, null, null, null, null, null, null, null, null];
        const board3 : Board = [null, {suit: "blooms"}, null, null, {suit: "cores", rank: 1}, null, null, null, null, null, null, null, {suit: "cores", rank: 2}];
        expect(compareBoards(board1, board2)).toBeFalsy();
        expect(compareBoards(board1, board3)).toBeFalsy();
    });
    it('isBoardFull OK', () => {
        const board : Board = [
            {suit: "cores", rank: 1}, {suit: "cores", rank: 2}, {suit: "cores", rank: 3}, {suit: "cores", rank: 4},
            {suit: "cores", rank: 5}, {suit: "cores", rank: 6}, {suit: "cores", rank: 7}, {suit: "cores", rank: 8},
            {suit: "cores", rank: 9}, {suit: "cores", rank: 10}, {suit: "cores", rank: 11}, {suit: "cores", rank: 12},
            {suit: "cores", rank: 13}
        ];
        expect(isBoardFull(board)).toBeTruthy();
    });
    it('isBoardFull NOK almost', () => {
        const board : Board = [
            {suit: "cores", rank: 1}, {suit: "cores", rank: 2}, {suit: "cores", rank: 3}, {suit: "cores", rank: 4},
            {suit: "cores", rank: 5}, {suit: "cores", rank: 6}, {suit: "cores", rank: 7}, {suit: "cores", rank: 8},
            {suit: "cores", rank: 9}, {suit: "cores", rank: 10}, {suit: "cores", rank: 11}, {suit: "cores", rank: 12},
            null
        ];
        expect(isBoardFull(board)).toBeFalsy();
    });
    it('isBoardFull NOT empty', () => {
        expect(isBoardFull(emptyBoard)).toBeFalsy();
    });
    it('initBoard', () => {
        const board1 : Board = [null, null, null, null, null, null, null, null, null, null, null, null, null];
        const board2 : Board = initBoard();
        expect(compareBoards(board1, board2)).toBeTruthy();
    });
});

describe('board points', () => {
    const board : Board = [null, {suit: "blooms"}, null, {suit: "cores", rank: 1}, null, null, {suit: "cores", rank: 1}, null, null, null, null, null, null];
    it('getCardLeft', () => {
        let [slotLeft, cardLeft] = getCardLeft(1, board);
        expect([slotLeft, cardLeft]).toEqual([-1, null]);
        [slotLeft, cardLeft] = getCardLeft(2, board);
        expect([slotLeft, cardLeft]).toEqual([-1, null]);
        [slotLeft, cardLeft] = getCardLeft(3, board);
        expect(slotLeft).toEqual(2);
        [slotLeft, cardLeft] = getCardLeft(4, board);
        expect(slotLeft).toEqual(2);
        [slotLeft, cardLeft] = getCardLeft(5, board);
        expect(slotLeft).toEqual(4);
        [slotLeft, cardLeft] = getCardLeft(6, board);
        expect(slotLeft).toEqual(4);
        [slotLeft, cardLeft] = getCardLeft(7, board);
        expect(slotLeft).toEqual(4);
        [slotLeft, cardLeft] = getCardLeft(8, board);
        expect(slotLeft).toEqual(7);
        [slotLeft, cardLeft] = getCardLeft(9, board);
        expect(slotLeft).toEqual(7);
    });
    it('getCardRight', () => {
        let [slotLeft, cardLeft] = getCardRight(7, board);
        expect([slotLeft, cardLeft]).toEqual([-1, null]);
        [slotLeft, cardLeft] = getCardRight(8, board);
        expect([slotLeft, cardLeft]).toEqual([-1, null]);
        [slotLeft, cardLeft] = getCardRight(13, board);
        expect([slotLeft, cardLeft]).toEqual([-1, null]);

        [slotLeft, cardLeft] = getCardRight(1, board);
        expect(slotLeft).toEqual(2);
        [slotLeft, cardLeft] = getCardRight(2, board);
        expect(slotLeft).toEqual(4);
        [slotLeft, cardLeft] = getCardRight(3, board);
        expect(slotLeft).toEqual(4);
        [slotLeft, cardLeft] = getCardRight(4, board);
        expect(slotLeft).toEqual(7);
        [slotLeft, cardLeft] = getCardRight(5, board);
        expect(slotLeft).toEqual(7);
        [slotLeft, cardLeft] = getCardRight(6, board);
        expect(slotLeft).toEqual(7);
    });
    
    it('calculatePoints OOB', () => {
        expect(() => calculatePoints(0, board)).toThrow();
        expect(() => calculatePoints(14, board)).toThrow();
    });
    it('calculatePoints taken', () => {
        expect(() => calculatePoints(2, board)).toThrow();
        expect(() => calculatePoints(4, board)).toThrow();
        expect(() => calculatePoints(7, board)).toThrow();
    });
    it('calculatePoints corner', () => {
        expect(calculatePoints(1, board)).toEqual(2);
        expect(calculatePoints(8, board)).toEqual(2);
        expect(calculatePoints(9, board)).toEqual(2);
        expect(calculatePoints(10, board)).toEqual(2);
        expect(calculatePoints(11, board)).toEqual(2);
        expect(calculatePoints(12, board)).toEqual(2);
        expect(calculatePoints(13, board)).toEqual(2);
    });
    it('calculatePoints exact middle', () => {
        expect(calculatePoints(3, board)).toEqual(7);
    });
    it('calculatePoints not exact middle', () => {
        expect(calculatePoints(5, board)).toEqual(4);
        expect(calculatePoints(6, board)).toEqual(4);
    });
});