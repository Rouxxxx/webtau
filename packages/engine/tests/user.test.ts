import { describe, it, expect, } from 'vitest';
import { Board, ClientRole, compareCards, compareHands, findRole, gameError, Spectator, type Card, type GameState, type Hand, type Player, type User } from '@webtau/shared';
import { isCardInHand, findUser, initPlayer, initSpectator, joinGamePlayer, joinGameSpectator, findCardIndex, insertCardInHand, getPlayer, getPlayerIndex, getPlayerWithIndex, getSpectator, isPlayerTurn, throwIfInGame, switchSpectatorPlayer, leaveGamePlayer, switchPlayerSpectator, disconnectPlayer, reconnectPlayer, canDiscardHand, switchTurn, discardHand, switchUser } from '../src/user';
import { endGame, initGame, startGame } from '../src/engine';
import { switchCard } from '../src/deck';

describe('isCardInHand', () => {
    const hand: Hand = [{suit: "blooms", rank: 1}, {suit: "moons"}, {suit: "blooms"}, {suit: "cores"}]
    it('test null', () => {
        expect(() => isCardInHand({ suit: "blooms", rank: 1}, null)).toThrow();
    });
    it('player owns suit', () => {
        const suit: Card = { suit: "blooms", rank: 1 };
        expect(isCardInHand(suit, hand)).toBeTruthy();
    });
    it('player owns joker', () => {
        const joker: Card = { suit: "blooms" };
        expect(isCardInHand(joker, hand)).toBeTruthy();
    });
    it('player doesnt own suit', () => {
        const unownedSuit: Card = { suit: "moons", rank: 2 };
        expect(isCardInHand(unownedSuit, hand)).toBeFalsy();
    });
    it('player doesnt own suit but hand has similar suit name', () => {
        const unownedSuitSameSuit: Card = { suit: "blooms", rank: 2 };
        expect(isCardInHand(unownedSuitSameSuit, hand)).toBeFalsy();
    });
    it('player doesnt own joker', () => {
        const unownedJoker: Card = { suit: "suns" };
        expect(isCardInHand(unownedJoker, hand)).toBeFalsy();
    });
});

describe('findCardIndex', () => {
    const hand: Hand = [{suit: "blooms", rank: 1}, {suit: "moons"}, {suit: "blooms"}, {suit: "cores"}]
    it('test null', () => {
        expect(() => findCardIndex({ suit: "blooms", rank: 1}, null)).toThrow();
    });
    it('player id 1', () => {
        const suit: Card = { suit: "blooms", rank: 1 };
        expect(findCardIndex(suit, hand)).toEqual(0);
    });
    it('player id 2', () => {
        const joker: Card = { suit: "moons" };
        expect(findCardIndex(joker, hand)).toEqual(1);
    });
    it('player id 3', () => {
        const joker: Card = { suit: "blooms" };
        expect(findCardIndex(joker, hand)).toEqual(2);
    });
    it('player id 4', () => {
        const joker: Card = { suit: "cores" };
        expect(findCardIndex(joker, hand)).toEqual(3);
    });
    it('player doesnt own suit', () => {
        const unownedSuit: Card = { suit: "moons", rank: 2 };
        expect(findCardIndex(unownedSuit, hand)).toEqual(-1);
    });
    it('player doesnt own suit but hand has similar suit name', () => {
        const unownedSuitSameSuit: Card = { suit: "blooms", rank: 2 };
        expect(findCardIndex(unownedSuitSameSuit, hand)).toEqual(-1);
    });
    it('player doesnt own joker', () => {
        const unownedJoker: Card = { suit: "suns" };
        expect(findCardIndex(unownedJoker, hand)).toEqual(-1);
    });
});

describe('insertCardInHand', () => {
    const hand : Hand = [{suit: "blooms", rank: 1}, {suit: "moons"}, {suit: "blooms"}, {suit: "cores"}];
    const card : Card = {suit: "blooms", rank: 2};

    it('test null', () => {
        expect(() => insertCardInHand({ suit: "blooms", rank: 1}, 0, null)).toThrow();
    });
    it('insert OOB', () => {
        expect(() => insertCardInHand({ suit: "blooms", rank: 1}, -1, hand)).toThrow();
        expect(() => insertCardInHand({ suit: "blooms", rank: 1}, 4, hand)).toThrow();
    });
    it('insert 1', () => {
        const ref : Hand = [hand[1], hand[2], hand[3], card];
        const newHand : Hand = insertCardInHand(card, 0, hand);
        expect(compareHands(newHand, ref)).toBeTruthy();
    });
    it('insert 2', () => {
        const ref : Hand = [hand[0], hand[2], hand[3], card];
        const newHand : Hand = insertCardInHand(card, 1, hand);
        expect(compareHands(newHand, ref)).toBeTruthy();
    });
    it('insert 3', () => {
        const ref : Hand = [hand[0], hand[1], hand[3], card];
        const newHand : Hand = insertCardInHand(card, 2, hand);
        expect(compareHands(newHand, ref)).toBeTruthy();
    });
    it('insert 4', () => {
        const ref : Hand = [hand[0], hand[1], hand[2], card];
        const newHand : Hand = insertCardInHand(card, 3, hand);
        expect(compareHands(newHand, ref)).toBeTruthy();
    });

});


describe('initUser', () => {
    const user : User = {userId: "1", displayName : "test1" }
    it('init player', () => {
        const player : Player = initPlayer(user);
        expect(user.userId).toEqual(player.userId);
        expect(user.displayName).toEqual(player.displayName);
        expect(player.score).toEqual(0);
        expect(player.hand).toEqual(null);
    });
    it('init spectator', () => {
        const spectator : Player = initPlayer(user);
        expect(user.userId).toEqual(spectator.userId);
        expect(user.displayName).toEqual(spectator.displayName);
    });
});


describe('findUser', () => {
    const player1 : User = {userId: "1", displayName : "test1" }
    const player2 : User = {userId: "2", displayName : "test2" }
    const spectator : User = {userId: "3", displayName : "testspect" }
    const notFound : User = {userId: "42", displayName : "testNotFound" }
    let gameState : GameState = initGame();
    gameState = joinGamePlayer(gameState, initPlayer(player1));
    gameState = joinGamePlayer(gameState, initPlayer(player2));
    gameState = joinGameSpectator(gameState, initSpectator(spectator));

    it('user present player1', () => {
        const user : User = findUser(player1.userId, gameState);
        expect(user.userId).toEqual(player1.userId);
    });
    it('user present player2', () => {
        const user : User = findUser(player2.userId, gameState);
        expect(user.userId).toEqual(player2.userId);
    });
    it('user present spectator', () => {
        const user : User = findUser(spectator.userId, gameState);
        expect(user.userId).toEqual(spectator.userId);
    });
    it('user absent', () => {
        expect(() => findUser(notFound.userId, gameState)).toThrow();
    });

    it('findRole player1', () => {
        const role : ClientRole = findRole(player1.userId, gameState);
        expect(role.type).toEqual("player");
    });
    it('findRole player2', () => {
        const role : ClientRole = findRole(player2.userId, gameState);
        expect(role.type).toEqual("player");
    });
    it('findRole spectator', () => {
        const role : ClientRole = findRole(spectator.userId, gameState);
        expect(role.type).toEqual("spectator");
    });
    it('findRole spectator', () => {
        const role : ClientRole = findRole(notFound.userId, gameState);
        expect(role.type).toEqual("none");
    });
});

describe('joinGamePlayer', () => {
    const game : GameState = initGame();
    const player1 : Player = initPlayer({userId: "1", displayName : "test1"});
    const player2 : Player = initPlayer({userId: "2", displayName : "test2"});
    const player3 : Player = initPlayer({userId: "3", displayName : "test3"});
    const spectator1 : Player = initPlayer({userId: "3", displayName : "test3"});

    it('user present player1 and player2', () => {
        let gameCopy : GameState = {...game};
        gameCopy = joinGamePlayer(gameCopy, player1);
        gameCopy = joinGamePlayer(gameCopy, player2);
        const user : User = findUser(player1.userId, gameCopy);
        const user2 : User = findUser(player2.userId, gameCopy);
        expect(user.userId).toEqual(player1.userId);
        expect(user2.userId).toEqual(player2.userId);
    });
    it('user present spectator', () => {
        let gameCopy : GameState = {...game};
        gameCopy = joinGameSpectator(gameCopy, spectator1);
        const user : User = findUser(spectator1.userId, gameCopy);
        expect(user.userId).toEqual(spectator1.userId);
    });
    it('3 players join', () => {
        let gameCopy : GameState = {...game};
        gameCopy = joinGamePlayer(gameCopy, player1);
        gameCopy = joinGamePlayer(gameCopy, player2);
        expect(() => joinGamePlayer(gameCopy, player3)).toThrow();
    });
    it('spectator switch player', () => {
        let gameCopy : GameState = {...game};
        gameCopy = joinGameSpectator(gameCopy, player1);
        gameCopy = switchUser(gameCopy, player1);
        expect(gameCopy.players.player1).not.toBeNull();
        expect(gameCopy.spectators).toEqual([]);
    });
    it('player switch spectator', () => {
        let gameCopy : GameState = {...game};
        gameCopy = joinGamePlayer(gameCopy, player1);
        gameCopy = switchUser(gameCopy, player1);
        expect(gameCopy.players.player1).toBeNull();
        expect(gameCopy.spectators.length).toEqual(1);
    });
});

describe('in game player tests', () => {
    const user1 : User = {userId: "11", displayName : "test1"};
    const user2 : User = {userId: "22", displayName : "test2"};
    const user3 : User = {userId: "3", displayName : "test3"};
    const user4 : User = {userId: "4", displayName : "test4"};
    let game : GameState = initGame();
    game = joinGamePlayer(game, user1);
    game = joinGamePlayer(game, user2);
    game = joinGameSpectator(game, user3);

    it('joinGamePlayer alreadyInGame', () => {
        expect(() => joinGamePlayer(game, user1)).toThrow()
    });
    
    it('getPlayer player1', () => {
        if (game.players.player1 === null) throw gameError("playerNotFound");
        expect(getPlayer(user1, game).userId).toEqual(game.players.player1.userId)
    });
    it('getPlayer player2', () => {
        if (game.players.player2 === null) throw gameError("playerNotFound");
        expect(getPlayer(user2, game).userId).toEqual(game.players.player2.userId)
    });
    it('getPlayer', () => {
        expect(() => getPlayer(user3, game)).toThrow();
    });
    it('getPlayer user', () => {
        expect(() => getPlayer(user4, game)).toThrow();
    });
    it('getPlayerIndex 1', () => {
        if (game.players.player1 === null) throw gameError("playerNotFound");
        expect(getPlayerIndex(user1, game)).toEqual(1)
    });
    it('getPlayerIndex 2', () => {
        if (game.players.player2 === null) throw gameError("playerNotFound");
        expect(getPlayerIndex(user2, game)).toEqual(2);
    });
    it('getPlayerIndex spectator', () => {
        expect(() => getPlayerIndex(user3, game)).toThrow();
    });
    it('getPlayerIndex nonexistent user', () => {
        expect(() => getPlayerIndex(user4, game)).toThrow();
    });

    it('getPlayerWithIndex 1', () => {
        if (game.players.player1 === null) throw gameError("playerNotFound");
        const [index, player] : [number, Player] = getPlayerWithIndex(user1, game);
        expect([player.userId, index]).toEqual([game.players.player1.userId, 1])
    });
    it('getPlayerWithIndex 2', () => {
        if (game.players.player2 === null) throw gameError("playerNotFound");
        const [index, player] : [number, Player] = getPlayerWithIndex(user2, game);
        expect([player.userId, index]).toEqual([game.players.player2.userId, 2])
    });
    it('getPlayerWithIndex spectator', () => {
        expect(() => getPlayerWithIndex(user3, game)).toThrow();
    });
    it('getPlayerWithIndex nonexistent user', () => {
        expect(() => getPlayerWithIndex(user4, game)).toThrow();
    });

    it('getSpectator in game', () => {
        const [index, spectator] : [number, Spectator] = getSpectator(user3, game);
        expect([spectator.userId, index]).toEqual([game.spectators[0].userId, 0]);
    });
    it('getSpectator player', () => {
        expect(() => getSpectator(user1, game)).toThrow();
    });
    it('getSpectator nonexistent', () => {
        expect(() => getSpectator(user4, game)).toThrow();
    });

    it('throwIfInGame player1', () => {
        expect(() => throwIfInGame(game, user1)).toThrow();
    });
    it('throwIfInGame player2', () => {
        expect(() => throwIfInGame(game, user2)).toThrow();
    });
    it('throwIfInGame spec', () => {
        expect(() => throwIfInGame(game, user3)).toThrow();
    });
    it('throwIfInGame nonexistent', () => {
        expect(() => throwIfInGame(game, user4)).not.toThrow();
    });

    it('switchSpectatorPlayer spec to player1', () => {
        let newGame : GameState = leaveGamePlayer(game, user1);
        newGame = switchSpectatorPlayer(newGame, user3);
        expect(newGame.spectators.length).toEqual(0);
        expect(newGame.players.player1?.userId).toEqual(user3.userId);
    });
    it('switchSpectatorPlayer spec to player2', () => {
        let newGame : GameState = leaveGamePlayer(game, user2);
        newGame = switchSpectatorPlayer(newGame, user3);
        expect(newGame.spectators.length).toEqual(0);
        expect(newGame.players.player2?.userId).toEqual(user3.userId);
    });
    it('switchSpectatorPlayer spec to game full', () => {
        expect(() => switchSpectatorPlayer(game, user3)).toThrow();
    });
    it('switchSpectatorPlayer user doesnt exist', () => {
        let newGame : GameState = leaveGamePlayer(game, user2);
        expect(() => switchSpectatorPlayer(newGame, user4)).toThrow();
    });
    it('switchSpectatorPlayer in game', () => {
        let newGame : GameState = startGame(game, 1);
        expect(() => switchSpectatorPlayer(newGame, user3)).toThrow();
        newGame = endGame(newGame);
        expect(() => switchSpectatorPlayer(newGame, user3)).toThrow();
    });
    it('switchPlayerSpectator player1', () => {
        let newGame : GameState = switchPlayerSpectator(game, user1);
        expect(newGame.spectators.length).toEqual(2);
        expect(newGame.players.player1).toEqual(null);
    });
    it('switchPlayerSpectator player2', () => {
        let newGame : GameState = switchPlayerSpectator(game, user2);
        expect(newGame.spectators.length).toEqual(2);
        expect(newGame.players.player2).toEqual(null);
    });
    it('switchPlayerSpectator nonplayer', () => {
        expect(() => switchPlayerSpectator(game, user3)).toThrow();
    });
    it('switchPlayerSpectator nonexistent', () => {
        expect(() => switchPlayerSpectator(game, user4)).toThrow();
    });
    it('switchPlayerSpectator ingame', () => {
        let newGame : GameState = startGame(game, 1);
        expect(() => switchPlayerSpectator(newGame, user1)).toThrow();
    });
    it('disconnectPlayer reconnectPlayer player1', () => {
        let newGame : GameState = disconnectPlayer(game, user1);
        expect(newGame.players.player1?.isConnected).toBeFalsy();
        newGame = reconnectPlayer(game, user1);
        expect(newGame.players.player1?.isConnected).toBeTruthy();
    });
    it('disconnectPlayer reconnectPlayer player2', () => {
        let newGame : GameState = disconnectPlayer(game, user2);
        expect(newGame.players.player2?.isConnected).toBeFalsy();
        newGame = reconnectPlayer(game, user2);
        expect(newGame.players.player2?.isConnected).toBeTruthy();
    })
    it('disconnectPlayer reconnectPlayer spectator', () => {
        expect(() => disconnectPlayer(game, user3)).toThrow();
        expect(() => reconnectPlayer(game, user3)).toThrow();
    })
    it('disconnectPlayer reconnectPlayer notfound', () => {
        expect(() => disconnectPlayer(game, user4)).toThrow();
        expect(() => reconnectPlayer(game, user4)).toThrow();
    })
});

describe('isPlayerTurn', () => {
    const user1 : User = {userId: "1", displayName : "test1"};
    const user2 : User = {userId: "2", displayName : "test2"};
    const user3 : User = {userId: "3", displayName : "test3"};
    const user4 : User = {userId: "4", displayName : "test4"};
    let game : GameState = initGame();
    game = joinGamePlayer(game, user1);
    game = joinGamePlayer(game, user2);
    game = joinGameSpectator(game, user3);
    let gameStarted : GameState = startGame(game, 1);
    if (gameStarted.phase !== "playing") throw gameError("gameNotPlaying");
    // Force turn on player1 for test
    gameStarted = {...gameStarted, turn: "player1"};

    it('check turn good', () => {
        expect(isPlayerTurn(user1, gameStarted)).toBeTruthy();
    });
    it('check turn bad', () => {
        expect(isPlayerTurn(user2, gameStarted)).toBeFalsy();
    });
    it('check turn spec', () => {
        expect(() => isPlayerTurn(user3, gameStarted)).toThrow();
    });
    it('check turn nonexistent', () => {
        expect(() => isPlayerTurn(user4, gameStarted)).toThrow();
    });
});


// TODO : add tests
describe('canDiscardHand', () => {
    it('canDiscardHand true', () => {
        let player : Player = initPlayer({userId: "1", "displayName": "test1"});
        player = {...player, hand: [{ suit: "moons", rank: 1 }, { suit: "moons", rank: 2 }, { suit: "blooms", rank: 1 }, { suit: "cores", rank: 1 }]};
        const board: Board = [{ suit: "suns", rank: 1 }, { suit: "suns", rank: 2 }, null, null, null, null, null, null, null, null, null, null, null];
        expect(canDiscardHand(player, board)).toBeTruthy();
    });
    it('canDiscardHand false', () => {
        let player : Player = initPlayer({userId: "1", "displayName": "test1"});
        player = {...player, hand: [{ suit: "moons", rank: 1 }, { suit: "moons", rank: 2 }, { suit: "blooms", rank: 1 }, { suit: "cores", rank: 1 }]};
        const board: Board = [null, { suit: "suns", rank: 2 }, null, null, null, null, null, null, null, null, null, null, null];
        expect(canDiscardHand(player, board)).toBeFalsy();
    });
});

describe('switchTurn', () => {
    const player1 : User = {userId: "1", displayName : "test1" }
    const player2 : User = {userId: "2", displayName : "test2" }
    let game : GameState = initGame();
    game = joinGamePlayer(game, initPlayer(player1));
    game = joinGamePlayer(game, initPlayer(player2));
    let gameStart = startGame(game, 1);
    if (gameStart.phase !== "playing") throw gameError("gameNotPlaying");
    gameStart = {...gameStart, turn: "player1", tradesThisTurn: 1};

    it('switchTurn player1', () => {
        const gameSwitch = switchTurn(gameStart);
        if (gameSwitch.phase !== "playing") throw gameError("gameNotPlaying");
        expect(gameSwitch.turn).toEqual("player2");
        expect(gameSwitch.tradesThisTurn).toEqual(0);
    });
    it('switchTurn player2', () => {
        let gameSwitch = switchTurn(gameStart);
        if (gameSwitch.phase !== "playing") throw gameError("gameNotPlaying");
        expect(gameSwitch.turn).toEqual("player2");
        expect(gameSwitch.tradesThisTurn).toEqual(0);

        gameSwitch = {...gameSwitch, tradesThisTurn: 1};
        gameSwitch = switchTurn(gameSwitch);
        if (gameSwitch.phase !== "playing") throw gameError("gameNotPlaying");
        expect(gameSwitch.turn).toEqual("player1");
        
    });
    it('switchTurn not playing', () => {
        const gameEnd : GameState = endGame(gameStart);
        expect(() => switchTurn(game)).toThrow();
        expect(() => switchTurn(gameEnd)).toThrow();
    });

});



describe('gameEngine game moves', () => {
    it('draw cards', () => {
        let gameState : GameState = initGame();
        const player1 : User = {userId: "1", displayName: "test"};
        const player2 : User = {userId: "2", displayName: "test"};

        gameState = joinGamePlayer(gameState, player1);
        gameState = joinGamePlayer(gameState, player2);

        gameState = startGame(gameState, 42);
        if (gameState.phase !== "playing") throw Error(`games not playing`);
        const card1 : Card = gameState.deck[gameState.deck.length - 1];
        const card2 : Card = gameState.deck[gameState.deck.length - 2];
        const card3 : Card = gameState.deck[gameState.deck.length - 3];
        const card4 : Card = gameState.deck[gameState.deck.length - 4];
        gameState = discardHand(gameState.players.player1, gameState);

        if (gameState.players.player1 === null || gameState.players.player1.hand === null) throw Error("Player or hand is null");
        expect(compareCards(card1, gameState.players.player1.hand[0])).toBeTruthy();
        expect(compareCards(card2, gameState.players.player1.hand[1])).toBeTruthy();
        expect(compareCards(card3, gameState.players.player1.hand[2])).toBeTruthy();
        expect(compareCards(card4, gameState.players.player1.hand[3])).toBeTruthy();
    });
    it('switch cards', () => {
        let gameState : GameState = initGame();
        const player1 : User = {userId: "1", displayName: "test"};
        const player2 : User = {userId: "2", displayName: "test"};

        gameState = joinGamePlayer(gameState, player1);
        gameState = joinGamePlayer(gameState, player2);
        gameState = startGame(gameState, 42);

        if (gameState.phase !== "playing") throw Error(`games not playing`);
        if (gameState.players.player1 === null || gameState.players.player1.hand === null) throw Error("Player or hand is null");
        const cardAtTopDeck = gameState.deck[gameState.deck.length - 1];
        const player1CardsBefore : Hand = [...gameState.players.player1.hand];
        
        gameState = switchCard(player1, gameState, 0);
        if (gameState.phase !== "playing") throw Error(`games not playing`);
        const cardAtBottomDeck = gameState.deck[0];

        if (gameState.players.player1 === null || gameState.players.player1.hand === null) throw Error("Player or hand is null");
        const player1CardsAfter : Hand = [...gameState.players.player1.hand];

        // Make sure deck correctly switched to the left
        for (let id = 0; id < 3; id++) {
            const cardBefore : Card = player1CardsBefore[id + 1];
            const cardAfter : Card = player1CardsAfter[id];
            expect(compareCards(cardAfter, cardBefore)).toBeTruthy();
        }
        // Make sure top deck card is card extracted
        expect(compareCards(cardAtTopDeck, player1CardsAfter[3])).toBeTruthy();
        // Make sure bottom deck card is the one switched
        expect(compareCards(cardAtBottomDeck,  player1CardsBefore[0])).toBeTruthy();

        // Make sure extracting last card doesnt break
        const cardAtTopDeck2 = gameState.deck[gameState.deck.length - 1];
        gameState = switchCard(player1, gameState, 3);
        if (gameState.players.player1 === null || gameState.players.player1.hand === null) throw Error("Player or hand is null");
        expect(compareCards(cardAtTopDeck2, gameState.players.player1.hand[3])).toBeTruthy();
    });
});