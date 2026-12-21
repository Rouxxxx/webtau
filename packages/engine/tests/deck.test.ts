import { describe, it, expect, } from 'vitest';
import { type Deck, type Rng, type Card, type GameState, gameError, compareCards, compareHands, Hand, HAND_SIZE, Player, Board, canTradeCard } from '@webtau/shared';
import { seed } from '../src/rng';
import { initDeck, drawCard, shuffleDeck, compareDecks, buildDeck, switchCard } from '../src/deck';
import { initGame, startGame } from '../src/engine';
import { canDiscardHand, discardCard, initPlayer, joinGamePlayer } from '../src/user';

const deck : Deck = initDeck();
const deckOrdered: Deck = [
        { suit: "suns", rank: 1 }, { suit: "moons", rank: 1 }, { suit: "blooms", rank: 1 }, { suit: "cores", rank: 1 },
        { suit: "suns", rank: 2 }, { suit: "moons", rank: 2 }, { suit: "blooms", rank: 2 }, { suit: "cores", rank: 2 },
        { suit: "suns", rank: 3 }, { suit: "moons", rank: 3 }, { suit: "blooms", rank: 3 }, { suit: "cores", rank: 3 },
        { suit: "suns", rank: 4 }, { suit: "moons", rank: 4 }, { suit: "blooms", rank: 4 }, { suit: "cores", rank: 4 },
        { suit: "suns", rank: 5 }, { suit: "moons", rank: 5 }, { suit: "blooms", rank: 5 }, { suit: "cores", rank: 5 },
        { suit: "suns", rank: 6 }, { suit: "moons", rank: 6 }, { suit: "blooms", rank: 6 }, { suit: "cores", rank: 6 },
        { suit: "suns", rank: 7 }, { suit: "moons", rank: 7 }, { suit: "blooms", rank: 7 }, { suit: "cores", rank: 7 },
        { suit: "suns", rank: 8 }, { suit: "moons", rank: 8 }, { suit: "blooms", rank: 8 }, { suit: "cores", rank: 8 },
        { suit: "suns", rank: 9 }, { suit: "moons", rank: 9 }, { suit: "blooms", rank: 9 }, { suit: "cores", rank: 9 },
        { suit: "suns", rank: 10 }, { suit: "moons", rank: 10 }, { suit: "blooms", rank: 10 }, { suit: "cores", rank: 10 },
        { suit: "suns", rank: 11 }, { suit: "moons", rank: 11 }, { suit: "blooms", rank: 11 }, { suit: "cores", rank: 11 },
        { suit: "suns", rank: 12 }, { suit: "moons", rank: 12 }, { suit: "blooms", rank: 12 }, { suit: "cores", rank: 12 },
        { suit: "suns", rank: 13 }, { suit: "moons", rank: 13 }, { suit: "blooms", rank: 13 }, { suit: "cores", rank: 13 },
        { suit: "suns" }, { suit: "moons" }, { suit: "blooms" }, { suit: "cores" }
    ]
const deckShuffledSeed1 : Deck = [
    { rank: 9, suit: "cores" },     { rank: 1, suit: "suns" },      { rank: 8, suit: "moons" },     { suit: "blooms" },             { suit: "moons" },              { rank: 4, suit: "cores" },     { rank: 9, suit: "moons" },     { rank: 11, suit: "suns" },
    { rank: 6, suit: "blooms" },    { suit: "cores" },              { rank: 6, suit: "cores" },     { rank: 7, suit: "moons" },     { rank: 2, suit: "cores" },     { rank: 6, suit: "suns" },      { rank: 4, suit: "suns" },      { rank: 3, suit: "suns" },
    { rank: 8, suit: "suns" },      { rank: 1, suit: "cores" },     { rank: 6, suit: "moons" },     { rank: 12, suit: "suns" },     { rank: 5, suit: "suns" },      { rank: 3, suit: "blooms" },    { rank: 1, suit: "blooms" },    { rank: 8, suit: "blooms" },
    { rank: 10, suit: "moons" },    { rank: 12, suit: "blooms" },   { rank: 5, suit: "moons" },     { rank: 3, suit: "cores" },     { rank: 11, suit: "moons" },    { rank: 9, suit: "blooms" },    { rank: 12, suit: "moons" },    { rank: 3, suit: "moons" },
    { rank: 11, suit: "cores" },    { rank: 7, suit: "cores" },     { rank: 12, suit: "cores" },    { suit: "suns" },               { rank: 4, suit: "moons" },     { rank: 11, suit: "blooms" },   { rank: 2, suit: "moons" },     { rank: 5, suit: "cores" },
    { rank: 7, suit: "blooms" },    { rank: 4, suit: "blooms" },    { rank: 2, suit: "blooms" },    { rank: 13, suit: "suns" },     { rank: 10, suit: "suns" },     { rank: 2, suit: "suns" },      { rank: 7, suit: "suns" },      { rank: 1, suit: "moons" },
    { rank: 10, suit: "cores" },    { rank: 13, suit: "cores" },    { rank: 8, suit: "cores" },     { rank: 13, suit: "blooms" },   { rank: 10, suit: "blooms" },   { rank: 9, suit: "suns" },      { rank: 5, suit: "blooms" },    { rank: 13, suit: "moons" },
];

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
    const deckShuffledRngA : Deck = shuffleDeck(rngA, deck);

    it('same seed = same deck', () => {
        const deckShuffledRngB : Deck = shuffleDeck(rngB, deck);
        expect(compareDecks(deckShuffledRngA, deckShuffledRngB)).toBeTruthy();   
    });
    it('diff seed = diff deck', () => {
        const deckShuffledRngC : Deck = shuffleDeck(rngC, deck);
        expect(compareDecks(deckShuffledRngA, deckShuffledRngC)).toBeFalsy();
        
    });
    it('rng stays constant', () => {
        expect(compareDecks(deckShuffledRngA, deckShuffledSeed1)).toBeTruthy();
    });
});

describe('buildDeck', () => {
    const rngA : Rng = seed(1);
    const rngB : Rng = seed(1);
    const rngC : Rng = seed(2);
    const deckbuiltRngA : Deck = buildDeck(rngA);

    it('same seed = same deck', () => {
        const deckbuiltRngB : Deck = buildDeck(rngB);
        expect(compareDecks(deckbuiltRngA, deckbuiltRngB)).toBeTruthy();   
    });
    it('diff seed = diff deck', () => {
        const deckbuiltRngC : Deck = buildDeck(rngC);
        expect(compareDecks(deckbuiltRngA, deckbuiltRngC)).toBeFalsy();
        
    });
    it('rng stays constant', () => {
        expect(compareDecks(deckbuiltRngA, deckShuffledSeed1)).toBeTruthy();
    });
});

describe('deck state', () => {
    it('compareDecks', () => {
        const deckA : Deck = [...deck];
        expect(compareDecks(deck, deckA)).toBeTruthy();
    });
    it('initDeck', () => {
        expect(compareDecks(deck, deckOrdered)).toBeTruthy();
    });
});

describe('switchCard', () => {
    // Create dummydeck with ordered cards to test
    let gameState : GameState = initGame();
    gameState = joinGamePlayer(gameState, {userId: "1", displayName: "test"});
    gameState = joinGamePlayer(gameState, {userId: "2", displayName: "test2"});
    gameState = startGame(gameState, 1);
    if (gameState.phase !== "playing") throw gameError("gameNotPlaying");
    const player1 = gameState.players.player1;
    gameState = {...gameState, deck: [...deckOrdered]};

    it('discardCard', () => {
        const playerHandBefore : Hand = gameState.players.player1.hand;
        if (playerHandBefore === null) throw gameError("emptyHandAccess");
        const cardDiscarded : Card = playerHandBefore[0];
        const [playerHandAfter, deckAfter] = discardCard(cardDiscarded, playerHandBefore, deck);
        if (playerHandAfter === null) throw gameError("emptyHandAccess");

        expect(playerHandAfter[3]).toEqual(deck[deck.length - 1]);
        expect(compareCards(deck[deck.length - 2], deckAfter[deckAfter.length - 1])).toBeTruthy();
    });
    it('discardCard unowned', () => {
        const playerHandBefore : Hand = gameState.players.player1.hand;
        if (playerHandBefore === null) throw gameError("emptyHandAccess");
        const cardDiscarded : Card = { suit: "suns", rank: 11 }
    
        expect(() => discardCard(cardDiscarded, playerHandBefore, deck)).toThrow();
    });
    it('switchCard 1', () => {
        const playerHandBefore = {...gameState.players.player1.hand};
        let gameStateTest : GameState = {...gameState}; 
        gameStateTest = switchCard(player1, gameStateTest, 0);
        if (gameStateTest.players.player1 === null) throw gameError("emptyHandAccess");
        if (gameStateTest.players.player1.hand === null) throw gameError("emptyHandAccess");
        const playerHandAfter : Hand = {...gameStateTest.players.player1.hand};
        const handRef : Hand = [playerHandBefore[1]!, playerHandBefore[2]!, playerHandBefore[3]!, deckOrdered[deckOrdered.length - 1]]
        
        if (gameStateTest.phase !== "playing") throw gameError("gameNotPlaying");
        if (playerHandAfter === null) throw gameError("emptyHandAccess");

        expect(compareHands(playerHandAfter, handRef)).toBeTruthy();
        expect(compareCards(playerHandAfter[3]!, { suit: "cores" })).toBeTruthy();
        expect(compareCards(gameStateTest.deck[gameStateTest.deck.length - 1], { suit: "blooms" }))
    });
    it('switchCard 2', () => {
        const playerHandBefore = {...gameState.players.player1.hand};
        let gameStateTest : GameState = {...gameState}; 
        gameStateTest = switchCard(player1, gameStateTest, 1);
        if (gameStateTest.players.player1 === null) throw gameError("emptyHandAccess");
        if (gameStateTest.players.player1.hand === null) throw gameError("emptyHandAccess");
        const playerHandAfter : Hand = {...gameStateTest.players.player1.hand};
        const handRef : Hand = [playerHandBefore[0]!, playerHandBefore[2]!, playerHandBefore[3]!, deckOrdered[deckOrdered.length - 1]]

        if (gameStateTest.phase !== "playing") throw gameError("gameNotPlaying");
        if (playerHandAfter === null) throw gameError("emptyHandAccess");

        expect(compareHands(playerHandAfter, handRef)).toBeTruthy();
        expect(compareCards(playerHandAfter[3]!, { suit: "cores" })).toBeTruthy();
        expect(compareCards(gameStateTest.deck[gameStateTest.deck.length - 1], { suit: "blooms" }))
    });
    it('switchCard 3', () => {
        const playerHandBefore = {...gameState.players.player1.hand};
        let gameStateTest : GameState = {...gameState}; 
        gameStateTest = switchCard(player1, gameStateTest, 2);
        if (gameStateTest.players.player1 === null) throw gameError("emptyHandAccess");
        if (gameStateTest.players.player1.hand === null) throw gameError("emptyHandAccess");
        const playerHandAfter : Hand = {...gameStateTest.players.player1.hand};
        const handRef : Hand = [playerHandBefore[0]!, playerHandBefore[1]!, playerHandBefore[3]!, deckOrdered[deckOrdered.length - 1]]

        if (gameStateTest.phase !== "playing") throw gameError("gameNotPlaying");
        if (playerHandAfter === null) throw gameError("emptyHandAccess");

        expect(compareHands(playerHandAfter, handRef)).toBeTruthy();
        expect(compareCards(playerHandAfter[3]!, { suit: "cores" })).toBeTruthy();
        expect(compareCards(gameStateTest.deck[gameStateTest.deck.length - 1], { suit: "blooms" }))
    });
    it('switchCard 4', () => {
        const playerHandBefore = {...gameState.players.player1.hand};
        let gameStateTest : GameState = {...gameState}; 
        gameStateTest = switchCard(player1, gameStateTest, 3);
        if (gameStateTest.players.player1 === null) throw gameError("emptyHandAccess");
        if (gameStateTest.players.player1.hand === null) throw gameError("emptyHandAccess");
        const playerHandAfter : Hand = {...gameStateTest.players.player1.hand};
        const handRef : Hand = [playerHandBefore[0]!, playerHandBefore[1]!, playerHandBefore[2]!, deckOrdered[deckOrdered.length - 1]]

        if (gameStateTest.phase !== "playing") throw gameError("gameNotPlaying");
        if (playerHandAfter === null) throw gameError("emptyHandAccess");

        expect(compareHands(playerHandAfter, handRef)).toBeTruthy();
        expect(compareCards(playerHandAfter[3]!, { suit: "cores" })).toBeTruthy();
        expect(compareCards(gameStateTest.deck[gameStateTest.deck.length - 1], { suit: "blooms" }))
    });
    it('switchCard OOB', () => {
        expect(() => switchCard(player1, gameState, 4)).toThrow();
        expect(() => switchCard(player1, gameState, -1)).toThrow();
    });

    it('canTradeCard OK', () => {
        const player1ApplyPoint = {...player1, score: 10};
        for (let index = 0; index < HAND_SIZE; index++) {
            expect(canTradeCard(player1ApplyPoint, index, gameState.tradesThisTurn)).toBeTruthy();
        }
    });
    it('canTradeCard 0 points', () => {
        for (let index = 0; index < HAND_SIZE; index++) {
            expect(canTradeCard(player1, index, gameState.tradesThisTurn)).toBeFalsy();
        }
    });
    it('canTradeCard 1 trade', () => {
        const player1ApplyPoint = {...player1, score: 10};
        const playerHandBefore : Hand = gameState.players.player1.hand;
        if (playerHandBefore === null) throw gameError("emptyHandAccess");

        // Simulate discard X cards
        const tradesThisTurn: number = 1;
        // Check if we can still trade cards [0, X-1] 
        for (let index = 0; index < HAND_SIZE - tradesThisTurn; index++) {
            expect(canTradeCard(player1ApplyPoint, index, tradesThisTurn)).toBeTruthy();
        }
        // Check if we cannot trade cards [X-1, HAND_SIZE] 
        for (let index = HAND_SIZE - tradesThisTurn; index < HAND_SIZE; index++) {
            expect(canTradeCard(player1ApplyPoint, index, tradesThisTurn)).toBeFalsy();
        }
    });
    it('canTradeCard 2 trade', () => {
        const player1ApplyPoint = {...player1, score: 10};
        const playerHandBefore : Hand = gameState.players.player1.hand;
        if (playerHandBefore === null) throw gameError("emptyHandAccess");

        // Simulate discard X cards
        const tradesThisTurn: number = 2;
        // Check if we can still trade cards [0, X-1] 
        for (let index = 0; index < HAND_SIZE - tradesThisTurn; index++) {
            expect(canTradeCard(player1ApplyPoint, index, tradesThisTurn)).toBeTruthy();
        }
        // Check if we cannot trade cards [X-1, HAND_SIZE] 
        for (let index = HAND_SIZE - tradesThisTurn; index < HAND_SIZE; index++) {
            expect(canTradeCard(player1ApplyPoint, index, tradesThisTurn)).toBeFalsy();
        }
    });
    it('canTradeCard 3 trade', () => {
        const player1ApplyPoint = {...player1, score: 10};
        const playerHandBefore : Hand = gameState.players.player1.hand;
        if (playerHandBefore === null) throw gameError("emptyHandAccess");

        // Simulate discard X cards
        const tradesThisTurn: number = 3;
        // Check if we can still trade cards [0, X-1] 
        for (let index = 0; index < HAND_SIZE - tradesThisTurn; index++) {
            expect(canTradeCard(player1ApplyPoint, index, tradesThisTurn)).toBeTruthy();
        }
        // Check if we cannot trade cards [X-1, HAND_SIZE] 
        for (let index = HAND_SIZE - tradesThisTurn; index < HAND_SIZE; index++) {
            expect(canTradeCard(player1ApplyPoint, index, tradesThisTurn)).toBeFalsy();
        }
    });
    it('canTradeCard 4 trade', () => {
        const player1ApplyPoint = {...player1, score: 10};
        const playerHandBefore : Hand = gameState.players.player1.hand;
        if (playerHandBefore === null) throw gameError("emptyHandAccess");

        // Simulate discard X cards
        const tradesThisTurn: number = 4;
        // Check if we can still trade cards [0, X-1] 
        for (let index = 0; index < HAND_SIZE - tradesThisTurn; index++) {
            expect(canTradeCard(player1ApplyPoint, index, tradesThisTurn)).toBeTruthy();
        }
        // Check if we cannot trade cards [X-1, HAND_SIZE] 
        for (let index = HAND_SIZE - tradesThisTurn; index < HAND_SIZE; index++) {
            expect(canTradeCard(player1ApplyPoint, index, tradesThisTurn)).toBeFalsy();
        }
    });
});