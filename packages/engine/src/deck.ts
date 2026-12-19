import type { Card, Deck, GameState, Hand, Player, Players, Rng, User } from '@webtau/shared';
import { SUITS, RANKS, gameError, HAND_SIZE, compareCards } from '@webtau/shared';
import { randomInt } from './rng.ts';
import { editPlayer, getPlayerWithIndex, insertCardInHand } from './user.ts';

// Init the card deck
export function initDeck(): Deck {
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

export function compareDecks(deck1: Deck, deck2: Deck) : boolean {
    if (deck1.length !== deck2.length) return false;
    for (let index = 0; index < deck1.length; index++) {
        const card1 : Card = deck1[index]!;
        const card2 : Card = deck2[index]!;
        if (!compareCards(card1, card2)) return false;
    }
    return true;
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

// Init a deck and shuffle it
export function buildDeck(rng: Rng): Deck {
    const deck: Deck = initDeck();
    return shuffleDeck(rng, deck);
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
    return [card, newDeck];
}

// Switch a player card from the top of the deck
export function switchCard(user: User, state: GameState, index: number) : GameState {
    if (state.phase != "playing") throw gameError("gameNotPlaying");
    if (index >= HAND_SIZE || index < 0) throw gameError("indexOutOfHand");

    const [playerID, player] = getPlayerWithIndex(user, state);
    if (player.hand === null) throw gameError("emptyHandAccess");

    if (player.hand[index] === undefined) throw gameError("indexOutOfHand");
    const oldPlayerCard : Card = player.hand[index];

    const [card, deck] = drawCard(state.deck);
    // Put player card at the bottom of deck
    const newDeck : Deck = [oldPlayerCard, ...deck];
    const newHand : Hand = insertCardInHand(card, index, player.hand);

    // Build new players list
    const newPlayer: Player = {...player, hand: newHand};
    const newPlayers : Players = editPlayer(newPlayer, playerID, state.players);
    return {...state, deck: newDeck, players: newPlayers }
}