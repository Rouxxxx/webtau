import type { Card, Deck, Rng } from '@webtau/shared';
import { SUITS, RANKS, gameError } from '@webtau/shared';
import { randomInt } from './rng.ts';

export function buildDeck(): Deck {
    // Init as non readonly array to fill deck
    const deck: Card[] = []
    // Init all suited cards
    for (const rank of RANKS) {
        for (const suit of SUITS) {
            const suitedCard: Card = { suit: suit, rank: rank };
            deck.push(suitedCard)
        }
    }
    // Init all jokers
    for (const suit of SUITS) {
        const jokerCard: Card = { suit: suit };
        deck.push(jokerCard)
    }
    return deck;
}

// Shuffle the card deck
export function shuffleDeck(rng: Rng, deck: Deck): Deck {
    const pool = deck.slice();
    const newDeck: Card[] = [];
    // Until initial pool is empty
    // Take a random card, push it in deck
    while (pool.length > 0) {
        const id = randomInt(rng, 0, pool.length - 1);
        // ! tells compiler we know it never outbounds
        newDeck.push(pool[id]!);
        pool.splice(id, 1);
    }
    return newDeck;
}

// Get next card in deck
export function drawCard(deck: Deck): [Card, Deck] {
    if (deck.length === 0) {
        throw gameError("deckEmpty");
    }
    const deckSize : number = deck.length;
    // ! tells compiler we know it never outbounds
    const card : Card = deck[deckSize - 1]!;
    const newDeck = deck.slice(0, -1)
    return [card, newDeck]
}
