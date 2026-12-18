import { describe, it, expect, } from 'vitest';
import type { Card, Board, Slot } from '@webtau/shared';
import { gameError } from '@webtau/shared';
import { isLegalCardPlace, canPlaceCard, placeCard } from '../src/board';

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
    it('suit on empty', () => {
        expect(canPlaceCard(suitDiffRank, board, 4)).toBeNull();
    });
    it('joker on empty', () => {
        expect(canPlaceCard(joker, board, 4)).toBeNull();
    });
    // Legal, steal
    it('suit on joker', () => {
        expect(canPlaceCard(suitJokerRank, board, 2)).toBeNull();
    });

    it('suit on empty', () => {
        const newBoard = placeCard(suitDiffRank, board, 4);
        const newBoardReference : Board = [board[0], board[1], board[2], suitDiffRank, board[4], board[5], board[6], board[7], board[8], board[9], board[10], board[11], board[12]]
        expect(newBoard).toEqual(newBoardReference);
    });
    it('joker on empty', () => {
        const newBoard = placeCard(joker, board, 4);
        const newBoardReference : Board = [board[0], board[1], board[2], joker, board[4], board[5], board[6], board[7], board[8], board[9], board[10], board[11], board[12]]
        expect(newBoard).toEqual(newBoardReference);
    });
    // Legal, steal
    it('suit on joker', () => {
        const newBoard = placeCard(suitJokerRank, board, 2);
        const newBoardReference : Board = [board[0], suitJokerRank, board[2], board[3], board[4], board[5], board[6], board[7], board[8], board[9], board[10], board[11], board[12]]
        expect(newBoard).toEqual(newBoardReference);
    });
});


describe('placeCardIllegal', () => {
    let thrownError: unknown;
    // Illegal, suit can only be placed on jokers
    it('suit on suit', () => {
        try             { placeCard(suitSameRank, board, 1); } 
        catch (error)   { thrownError = error; }
        expect(thrownError).toEqual(gameError("placeSuitOnSuit"));
    });
    // Illegal, no joker ontop of another card
    it('joker on joker', () => {
        try             { placeCard(joker, board, 2); } 
        catch (error)   { thrownError = error; }
        expect(thrownError).toEqual(gameError("placeJokerOnTaken"));
    });
    // Illegal, no joker ontop of another card
    it('joker on suit', () => {
        try             { placeCard(joker, board, 1); } 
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