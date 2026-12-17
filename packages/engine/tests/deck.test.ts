import { describe, it, expect, } from 'vitest';
import type { Deck, Rng, Card } from '@webtau/shared';
import { seed } from '../src/rng';
import { buildDeck, drawCard, shuffleDeck } from '../src/deck';

const deck : Deck = buildDeck();

describe('buildDeck', () => {
    const deckA: Deck = [
        { rank: 1, suit: "suns" },      { rank: 1, suit: "moons" },     { rank: 1, suit: "blooms" },    { rank: 1, suit: "cores" },
        { rank: 2, suit: "suns" },      { rank: 2, suit: "moons" },     { rank: 2, suit: "blooms" },    { rank: 2, suit: "cores" },
        { rank: 3, suit: "suns" },      { rank: 3, suit: "moons" },     { rank: 3, suit: "blooms" },    { rank: 3, suit: "cores" },
        { rank: 4, suit: "suns" },      { rank: 4, suit: "moons" },     { rank: 4, suit: "blooms" },    { rank: 4, suit: "cores" },
        { rank: 5, suit: "suns" },      { rank: 5, suit: "moons" },     { rank: 5, suit: "blooms" },    { rank: 5, suit: "cores" },
        { rank: 6, suit: "suns" },      { rank: 6, suit: "moons" },     { rank: 6, suit: "blooms" },    { rank: 6, suit: "cores" },
        { rank: 7, suit: "suns" },      { rank: 7, suit: "moons" },     { rank: 7, suit: "blooms" },    { rank: 7, suit: "cores" },
        { rank: 8, suit: "suns" },      { rank: 8, suit: "moons" },     { rank: 8, suit: "blooms" },    { rank: 8, suit: "cores" },
        { rank: 9, suit: "suns" },      { rank: 9, suit: "moons" },     { rank: 9, suit: "blooms" },    { rank: 9, suit: "cores" },
        { rank: 10, suit: "suns" },     { rank: 10, suit: "moons" },    { rank: 10, suit: "blooms" },   { rank: 10, suit: "cores" },
        { rank: 11, suit: "suns" },     { rank: 11, suit: "moons" },    { rank: 11, suit: "blooms" },   { rank: 11, suit: "cores" },
        { rank: 12, suit: "suns" },     { rank: 12, suit: "moons" },    { rank: 12, suit: "blooms" },   { rank: 12, suit: "cores" },
        { rank: 13, suit: "suns" },     { rank: 13, suit: "moons" },    { rank: 13, suit: "blooms" },   { rank: 13, suit: "cores" },
        { suit: "suns" },               { suit: "moons" },              { suit: "blooms" },             { suit: "cores" },
    ];
    it('shuffle', () => {
        expect(deck).toEqual(deckA);
    });
});

describe('drawCard', () => {
    it('draw once', () => {
        const [card, deckA] = drawCard(deck);
        const lastCard : Card = { suit: "cores" }
        expect(card).toEqual(lastCard);
    });
    it('draw all deck', () => {
        // Make a deep copy of the deck
        let deckCopy: Deck = deck.map(card => ({ ...card }));
        let deckToFill : Deck = [];
        
        while (deckCopy.length > 0) {
            const [card, remainingDeck] = drawCard(deckCopy);
            deckCopy = remainingDeck;
            deckToFill = [card, ...deckToFill];
        }
        expect(deckCopy).toEqual([]);
        expect(deck).toEqual(deckToFill);
    });
    it('throws when empty', () => {
        const deckEmpty : Deck = []
        expect(() => drawCard(deckEmpty)).toThrow();
    });
});

describe('shuffleDeck', () => {
    const rngA : Rng = seed(1);
    const rngB : Rng = seed(1);
    const rngC : Rng = seed(2);
    const deckA : Deck = shuffleDeck(rngA, deck);
    const deckB : Deck = shuffleDeck(rngB, deck);
    const deckC : Deck = shuffleDeck(rngC, deck);
    const deckD : Deck = [ 
        { rank: 9, suit: "cores" },     { rank: 1, suit: "suns" },      { rank: 8, suit: "moons" },     { suit: "blooms" },             { suit: "moons" },              { rank: 4, suit: "cores" },     { rank: 9, suit: "moons" },     { rank: 11, suit: "suns" },
        { rank: 6, suit: "blooms" },    { suit: "cores" },              { rank: 6, suit: "cores" },     { rank: 7, suit: "moons" },     { rank: 2, suit: "cores" },     { rank: 6, suit: "suns" },      { rank: 4, suit: "suns" },      { rank: 3, suit: "suns" },
        { rank: 8, suit: "suns" },      { rank: 1, suit: "cores" },     { rank: 6, suit: "moons" },     { rank: 12, suit: "suns" },     { rank: 5, suit: "suns" },      { rank: 3, suit: "blooms" },    { rank: 1, suit: "blooms" },    { rank: 8, suit: "blooms" },
        { rank: 10, suit: "moons" },    { rank: 12, suit: "blooms" },   { rank: 5, suit: "moons" },     { rank: 3, suit: "cores" },     { rank: 11, suit: "moons" },    { rank: 9, suit: "blooms" },    { rank: 12, suit: "moons" },    { rank: 3, suit: "moons" },
        { rank: 11, suit: "cores" },    { rank: 7, suit: "cores" },     { rank: 12, suit: "cores" },    { suit: "suns" },               { rank: 4, suit: "moons" },     { rank: 11, suit: "blooms" },   { rank: 2, suit: "moons" },     { rank: 5, suit: "cores" },
        { rank: 7, suit: "blooms" },    { rank: 4, suit: "blooms" },    { rank: 2, suit: "blooms" },    { rank: 13, suit: "suns" },     { rank: 10, suit: "suns" },     { rank: 2, suit: "suns" },      { rank: 7, suit: "suns" },      { rank: 1, suit: "moons" },
        { rank: 10, suit: "cores" },    { rank: 13, suit: "cores" },    { rank: 8, suit: "cores" },     { rank: 13, suit: "blooms" },   { rank: 10, suit: "blooms" },   { rank: 9, suit: "suns" },      { rank: 5, suit: "blooms" },    { rank: 13, suit: "moons" },
    ];

    it('same seed = same deck', () => {
        expect(deckA).toEqual(deckB);
    });
    it('diff seed = diff deck', () => {
        expect(deckA).not.toEqual(deckC);
    });
    it('rng stays constant', () => {
        expect(deckA).toEqual(deckD);
    });
});