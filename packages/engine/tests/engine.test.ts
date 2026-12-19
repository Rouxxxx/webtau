import { describe, it, expect, } from 'vitest';
import { compareCards, Card, GameState, Player, User, CommandResult, GameAction, gameError, compareSlots, Players, toIndex, compareHands, Hand } from '@webtau/shared';
import { applyDiscardHand, applyPlay, applySteal, applyTrade, endGame, initGame, startGame } from '../src/engine';
import { joinGamePlayer } from '../src/user';
import { compareDecks } from '../src/deck';
import { compareBoards } from '../src/board';


function compareGameStates(state1: GameState, state2: GameState) : boolean {
    if (state1.phase !== state2.phase) return false;
    if (state1.phase === "lobby") return true;
    if (state1.phase === "playing" && state2.phase === "playing") {
        if (!compareDecks(state1.deck, state2.deck)) return false;
        if (!compareBoards(state1.board, state2.board)) return false;
    }
    return true;
}

describe('gameEngine start', () => {
    it('init game', () => {
        expect(() => initGame()).not.toThrow();
    });
    it('try start empty game', () => {
        const gameState : GameState = initGame();
        expect(() => startGame(gameState, 42)).toThrow();
    });
    it('try start 1 player game', () => {
        let gameState : GameState = initGame();
        const user : User = {userId: 1, displayName: "test"};
        gameState = joinGamePlayer(gameState, user);
        expect(() => startGame(gameState, 42)).toThrow();
    });
    it('init normal game', () => {
        let gameState : GameState = initGame();
        gameState = joinGamePlayer(gameState, {userId: 1, displayName: "test"});
        gameState = joinGamePlayer(gameState, {userId: 2, displayName: "test2"});
        expect(() => gameState = startGame(gameState, 42)).not.toThrow();
        if (gameState.phase !== "playing") throw Error(`games not playing`);
        expect(compareBoards(gameState.board, [null, null, null, null, null, null, null, null, null, null, null, null, null])).toBeTruthy();
    });
    it('init 2 games same seed check rng', () => {
        let gameState   : GameState = initGame();
        let gameState2  : GameState;

        gameState = joinGamePlayer(gameState, {userId: 1, displayName: "test"});
        gameState = joinGamePlayer(gameState, {userId: 2, displayName: "test2"});
        gameState2 = {...gameState};

        gameState =     startGame(gameState, 42);
        gameState2 =    startGame(gameState2, 42);
        if (gameState.phase !== "playing") throw gameError("gameNotPlaying");
        if (gameState.phase !== "playing" || gameState2.phase !== "playing") throw gameError("gameNotPlaying");
        
        expect(compareDecks(gameState.deck, gameState2.deck)).toBeTruthy();
        expect(compareBoards(gameState.board, gameState2.board)).toBeTruthy();
        expect(compareGameStates(gameState, gameState2)).toBeTruthy();
    });
    it('init 2 games different seed different rng', () => {
        let gameState   : GameState = initGame();
        let gameState2  : GameState;

        gameState = joinGamePlayer(gameState, {userId: 1, displayName: "test"});
        gameState = joinGamePlayer(gameState, {userId: 2, displayName: "test2"});
        gameState2 = {...gameState};

        gameState = startGame(gameState, 42);
        gameState2 = startGame(gameState2, 41);

        if (gameState.phase !== "playing" || gameState2.phase !== "playing") throw gameError("gameNotPlaying");
        expect(compareDecks(gameState.deck, gameState2.deck)).toBeFalsy();
        expect(compareGameStates(gameState, gameState2)).toBeFalsy();
    });
    it('start already started game', () => {
        let gameState   : GameState = initGame();

        gameState = joinGamePlayer(gameState, {userId: 1, displayName: "test"});
        gameState = joinGamePlayer(gameState, {userId: 2, displayName: "test2"});

        gameState = startGame(gameState, 42);
        expect(() => startGame(gameState, 42)).toThrow();
    });
    it('start already finished game', () => {
        let gameState : GameState = initGame();

        gameState = joinGamePlayer(gameState, {userId: 1, displayName: "test"});
        gameState = joinGamePlayer(gameState, {userId: 2, displayName: "test2"});

        gameState = startGame(gameState, 42);
        gameState = endGame(gameState);

        expect(() => startGame(gameState, 42)).toThrow();
    });
});

describe('gameEngine applyPlay', () => {
    let state : GameState = initGame();
    // When seed 1, first card drawn
    const cardToPlay : Card = { rank: 13, suit: "moons" }
    const player1 : User = {userId: 1, displayName: "test"};
    const player2 : User = {userId: 2, displayName: "test"};
    const player3 : User = {userId: 3, displayName: "test"};
    state = joinGamePlayer(state, player1);
    state = joinGamePlayer(state, player2);
    state = startGame(state, 1);
    if (state.phase !== "playing") throw gameError("gameNotPlaying");

    it('applyPlay OK', () => {
        const cardToPlay : Card = { rank: 13, suit: "moons" }
        const action : GameAction = { kind: "play", card: cardToPlay, slot: cardToPlay.rank }

        const commandResult : CommandResult = applyPlay(state, action, player1);
        expect(commandResult.ok).toBeTruthy();
        if (commandResult.ok) {
            if (commandResult.state.phase !== "playing") throw gameError("gameNotPlaying");
            expect(compareSlots(commandResult.state.board[12], cardToPlay)).toBeTruthy();
        }
    });
    it('applyPlay OK check game end', () => {
        const cardToPlay : Card = { rank: 13, suit: "moons" }
        const action : GameAction = { kind: "play", card: cardToPlay, slot: cardToPlay.rank }

        const commandResult : CommandResult = applyPlay(state, action, player1);
        expect(commandResult.ok).toBeTruthy();
        if (commandResult.ok) {
            if (commandResult.state.phase !== "playing") throw gameError("gameNotPlaying");
            expect(compareSlots(commandResult.state.board[12], cardToPlay)).toBeTruthy();
        }
    });
    it('applyPlay NOK taken', () => {        
        const newState : GameState = {...state, phase: "playing", board: [null, null, null, null, null, null, null, null, null, null, null, null, { suit: "moons" }]}
        const action : GameAction = { kind: "play", card: cardToPlay, slot: cardToPlay.rank }

        const commandResult : CommandResult = applyPlay(newState, action, player1);
        expect(commandResult.ok).toBeFalsy();
        if (!commandResult.ok) expect(commandResult.error).toEqual(gameError("slotOccupied"));
    });
    it('applyPlay NOK playerNotFound', () => {
        const action : GameAction = { kind: "play", card: cardToPlay, slot: cardToPlay.rank }

        const commandResult : CommandResult = applyPlay(state, action, player3);
        expect(commandResult.ok).toBeFalsy();
        if (!commandResult.ok) expect(commandResult.error).toEqual(gameError("playerNotFound"));
    });
    it('applyPlay NOK mismatchCardSlot', () => {
        const action : GameAction = { kind: "play", card: cardToPlay, slot: 1 }

        const commandResult : CommandResult = applyPlay(state, action, player1);
        expect(commandResult.ok).toBeFalsy();
        if (!commandResult.ok) expect(commandResult.error).toEqual(gameError("mismatchCardSlot"));
    });
    it('applyPlay NOK gameNotPlaying', () => {
        const cardToPlay : Card = { rank: 13, suit: "moons" }
        const action : GameAction = { kind: "play", card: cardToPlay, slot: 1 }

        const stateEnd : GameState = endGame(state);
        const commandResult : CommandResult = applyPlay(stateEnd, action, player1);
        expect(commandResult.ok).toBeFalsy();
        if (!commandResult.ok) expect(commandResult.error).toEqual(gameError("gameNotPlaying"));
    });
});

describe('gameEngine applyTrade', () => {
    let state : GameState = initGame();
    // When seed 1, first card drawn
    const cardToPlay : Card = { rank: 13, suit: "moons" }
    // When seed 1, last card drawns
    const nextCardDeck : Card = { rank: 1, suit: "moons" };
    const nextnextCardDeck : Card = { suit: 'suns', rank: 7 };
    const player1 : User = {userId: 1, displayName: "test"};
    const player2 : User = {userId: 2, displayName: "test"};
    const player3 : User = {userId: 3, displayName: "test"};
    state = joinGamePlayer(state, player1);
    state = joinGamePlayer(state, player2);
    state = startGame(state, 1);
    if (state.phase !== "playing") throw gameError("gameNotPlaying");
    
    const player1Scored: Player = {...state.players.player1, score: 10};
    const newPlayersScored : Players = {...state.players, player1: player1Scored}
    const stateScored = {...state, players: newPlayersScored, tradesThisTurn: 1}

    it('applyTrade OK', () => {
        const action : GameAction = { kind: "trade", card: cardToPlay }

        const commandResult : CommandResult = applyTrade(stateScored, action, player1);
        expect(commandResult.ok).toBeTruthy();
        if (commandResult.ok) {
            if (commandResult.state.phase !== "playing") throw gameError("gameNotPlaying");
            if (commandResult.state.phase !== "playing") throw gameError("gameNotPlaying");
            if (commandResult.state.players.player1.hand === null) throw gameError("emptyHandAccess");
            // Check deck card did land in player hand
            expect(compareCards(nextCardDeck, commandResult.state.players.player1.hand[3])).toBeTruthy();
            expect(compareCards(commandResult.state.deck[commandResult.state.deck.length - 1], nextnextCardDeck)).toBeTruthy();
        }
    });
    it('applyTrade NOK cannotTrade not enough points', () => {
        const action : GameAction = { kind: "trade", card: cardToPlay }

        const commandResult : CommandResult = applyTrade(state, action, player1);
        expect(commandResult.ok).toBeFalsy();
        if (!commandResult.ok) expect(commandResult.error).toEqual(gameError("cannotTrade"));
    });
    it('applyTrade NOK cannotTrade already traded once', () => {
        if (stateScored.players.player1.hand === null) throw gameError("emptyHandAccess");
        const action : GameAction = { kind: "trade", card: stateScored.players.player1.hand[3] }

        const commandResult : CommandResult = applyTrade(stateScored, action, player1);
        expect(commandResult.ok).toBeFalsy();
        if (!commandResult.ok) expect(commandResult.error).toEqual(gameError("cannotTrade"));
    });
    it('applyTrade NOK playerNotFound', () => {
        const action : GameAction = { kind: "trade", card: cardToPlay }

        const commandResult : CommandResult = applyTrade(state, action, player3);
        expect(commandResult.ok).toBeFalsy();
        if (!commandResult.ok) expect(commandResult.error).toEqual(gameError("playerNotFound"));
    });
    it('applyTrade NOK gameNotPlaying', () => {
        const cardToPlay : Card = { rank: 13, suit: "moons" }
        const action : GameAction = { kind: "trade", card: cardToPlay }

        const stateEnd : GameState = endGame(state);
        const commandResult : CommandResult = applyTrade(stateEnd, action, player1);
        expect(commandResult.ok).toBeFalsy();
        if (!commandResult.ok) expect(commandResult.error).toEqual(gameError("gameNotPlaying"));
    });
});

describe('gameEngine applySteal', () => {
    let state : GameState = initGame();
    // When seed 1, first card drawn
    const cardToPlay : Card = { rank: 13, suit: "moons" }
    // When seed 1, last card drawns
    const player1 : User = {userId: 1, displayName: "test"};
    const player2 : User = {userId: 2, displayName: "test"};
    const player3 : User = {userId: 3, displayName: "test"};
    state = joinGamePlayer(state, player1);
    state = joinGamePlayer(state, player2);
    state = startGame(state, 1);
    if (state.phase !== "playing") throw gameError("gameNotPlaying");
    
    const newState : GameState = {...state, board: [null, null, null, null, { rank: 5, suit: "suns" }, null, null, null, null, null, null, null, { suit: "moons" }]}

    it('applySteal OK', () => {
        const action : GameAction = { kind: "stealJoker", card: cardToPlay };

        const commandResult : CommandResult = applySteal(newState, action, player1);
        expect(commandResult.ok).toBeTruthy();
        if (commandResult.ok) {
            if (commandResult.state.phase !== "playing") throw gameError("gameNotPlaying");

            const handAfterTrade : Hand = [{ rank: 5, suit: "blooms" }, { rank: 9, suit: "suns" }, { rank: 10, suit: "blooms" }, { suit: "moons" }]
            // Check deck card did land in player hand
            expect(compareSlots(cardToPlay, commandResult.state.board[toIndex(cardToPlay.rank)])).toBeTruthy();
            expect(compareHands(commandResult.state.players.player1.hand, handAfterTrade)).toBeTruthy();
        }
    });
    it('applySteal NOK stealNotJoker', () => {
        const action : GameAction = { kind: "stealJoker", card: { rank: 5, suit: "blooms" } };

        const commandResult : CommandResult = applySteal(newState, action, player1);
        expect(commandResult.ok).toBeFalsy();
        if (!commandResult.ok) expect(commandResult.error).toEqual(gameError("stealNotJoker"));
    });
    it('applySteal NOK stealWithJoker', () => {
        const action : GameAction = { kind: "stealJoker", card: { suit: "blooms" } };

        const commandResult : CommandResult = applySteal(newState, action, player1);
        expect(commandResult.ok).toBeFalsy();
        if (!commandResult.ok) expect(commandResult.error).toEqual(gameError("stealWithJoker"));
    });
    it('applySteal NOK playerNotFound', () => {
        const action : GameAction = { kind: "stealJoker", card: cardToPlay }

        const commandResult : CommandResult = applySteal(state, action, player3);
        expect(commandResult.ok).toBeFalsy();
        if (!commandResult.ok) expect(commandResult.error).toEqual(gameError("playerNotFound"));
    });
    it('applyPlay NOK gameNotPlaying', () => {
        const action : GameAction = { kind: "stealJoker", card: cardToPlay }

        const stateEnd : GameState = endGame(state);
        const commandResult : CommandResult = applySteal(stateEnd, action, player1);
        expect(commandResult.ok).toBeFalsy();
        if (!commandResult.ok) expect(commandResult.error).toEqual(gameError("gameNotPlaying"));
    });
});

describe('gameEngine applyDiscardHand', () => {
    let state : GameState = initGame();
    // When seed 1, first card drawn
    const cardToPlay : Card = { rank: 13, suit: "moons" }
    // When seed 1, last card drawns
    const nextCardDeck : Card = { rank: 1, suit: "moons" };
    const nextnextCardDeck : Card = { suit: 'suns', rank: 7 };
    const player1 : User = {userId: 1, displayName: "test"};
    const player2 : User = {userId: 2, displayName: "test"};
    const player3 : User = {userId: 3, displayName: "test"};
    state = joinGamePlayer(state, player1);
    state = joinGamePlayer(state, player2);
    state = startGame(state, 1);
    if (state.phase !== "playing") throw gameError("gameNotPlaying");

    const newState : GameState = {...state, board: [null, null, null, null, { rank: 5, suit: "suns" }, null, null, null, { rank: 9, suit: "suns" }, { rank: 10, suit: "suns" }, null, null, { rank: 13, suit: "moons" }]}

    it('applyDiscardHand OK', () => {
        const nextHand: Hand = [state.deck[state.deck.length - 1], state.deck[state.deck.length - 2], state.deck[state.deck.length - 3], state.deck[state.deck.length - 4]];
        const commandResult : CommandResult = applyDiscardHand(newState, player1);
        if (!commandResult.ok) console.log(commandResult.error);
        expect(commandResult.ok).toBeTruthy();
        
        if (commandResult.ok) {
            if (commandResult.state.phase !== "playing") throw gameError("gameNotPlaying");
            if (commandResult.state.phase !== "playing") throw gameError("gameNotPlaying");
            if (commandResult.state.players.player1.hand === null) throw gameError("emptyHandAccess");
            // Check deck card did land in player hand
            expect(compareHands(nextHand, commandResult.state.players.player1.hand)).toBeTruthy();
            expect(compareCards(commandResult.state.deck[commandResult.state.deck.length - 1], state.deck[state.deck.length - 5])).toBeTruthy();
        }
    });
});
