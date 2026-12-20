import type { Hand, Card, Player, GameState, Spectator, User, UserID, Deck, Turn, Mutable, Board, GameError, PlayersNullable, Players } from '@webtau/shared';
import  { compareCards, findRole, gameError, HAND_SIZE, isCardSuited, isGameFullPlayers } from '@webtau/shared';
import { drawCard } from './deck.ts';
import { canPlaceCard, isBoardFull } from './board.ts';

// Find card index in hand
export function findCardIndex(card: Card, hand: Hand) : number {
    if (hand === null) throw gameError("emptyHandAccess");
    for (let index = 0; index < HAND_SIZE; index++) {
        const handCard : Card = hand[index]!;
        if (compareCards(card, handCard)) return index;
    }
    return -1;
}
// Check if player owns the card they're trying to use
export function isCardInHand(card: Card, hand: Hand) : boolean {
    if (hand === null) throw gameError("emptyHandAccess");
    const index = findCardIndex(card, hand);
    return (index !== -1);
}

// Shift all cards to the left, and insert new card at the end
export function insertCardInHand(card: Card, index: number, hand: Hand) : Hand {
    if (hand === null) throw gameError("emptyHandAccess");
    if (index < 0 || index >= HAND_SIZE) throw gameError("indexOutOfHand");

    // Shift all cards and insert new card at the end
    let newHand: Mutable<Hand> = [...hand];
    for (let id = index; id < HAND_SIZE - 1; id++) {
        newHand[id] = newHand[id + 1]!;
    }
    newHand[3] = card;
    return newHand;
}

export function editPlayerNullable(player: Player | null, playerID: number, players: PlayersNullable) : PlayersNullable {
    if (players === null) throw gameError("playerNotFound");
    if (playerID === 1) {
        return {...players, player1: player};
    }
    if (playerID === 2) {
        return {...players, player2: player};
    }
    throw gameError("playerNotFound");
}
export function editPlayer(player: Player, playerID: number, players: Players) : Players {
    if (players === null) throw gameError("playerNotFound");
    if (playerID === 1) {
        return {...players, player1: player};
    }
    if (playerID === 2) {
        return {...players, player2: player};
    }
    throw gameError("playerNotFound");
}



// Init a player
export function initPlayer(user: User) : Player {
    return {...user, hand: null, score: 0, isConnected: true}
}
// Init a Spectator
export function initSpectator(user: User) : Spectator {
    return {...user}
}

// Find current player
export function getPlayer(user: User, state: GameState) : Player {
    if (state.players.player1 !== null && state.players.player1.userId === user.userId) {
        return state.players.player1;
    }
    if (state.players.player2 !== null && state.players.player2.userId === user.userId) {
        return state.players.player2;
    }
    throw gameError("playerNotFound");
}
// Find current player index
export function getPlayerIndex(user: User, state: GameState) : number {
    if (state.players.player1 !== null && state.players.player1.userId === user.userId) {
        return 1;
    }
    if (state.players.player2 !== null && state.players.player2.userId === user.userId) {
        return 2;
    }
    throw gameError("playerNotFound");
}
// Find current player (index + object)
export function getPlayerWithIndex(user: User, state: GameState) : [number, Player] {
    if (state.players.player1 !== null && state.players.player1.userId === user.userId) {
        return [1, state.players.player1];
    }
    if (state.players.player2 !== null && state.players.player2.userId === user.userId) {
        return [2, state.players.player2];
    }
    throw gameError("playerNotFound");
}
// Find current spectator
export function getSpectator(user: User, state: GameState) : [number, Spectator] {
    for (let index = 0; index < state.spectators.length; index++) {
        const spectator : Spectator = state.spectators[index]!;
        if (spectator.userId === user.userId) return [index, spectator];
    }
    throw gameError("spectatorNotFound");
}


// Check if player trying to play is allowed
export function isPlayerTurn(user: User, state: GameState) : boolean {
    if (state.phase !== "playing") throw gameError("gameNotPlaying");
    
    let playerFound : boolean = true;
    try { getPlayer(user, state) } 
    catch (error) { playerFound = false }
    if (!playerFound) throw gameError("playerNotFound");

    const turn : Turn = state.turn;
    if (turn === "player1" && state.players.player1.userId === user.userId) return true;
    if (turn === "player2" && state.players.player2.userId === user.userId) return true;
    return false;
}

// Throws in error if an user already in game tries to join
export function throwIfInGame(state : GameState, user: User) {
    let userFound : boolean = true;
    try { findUser(user.userId, state) } 
    catch (error) { userFound = false }
    if (userFound) throw gameError("userAlreadyInGame");
}

// Add a player to the current lobby
export function joinGamePlayer(state: GameState, user: User) : GameState {
    // Cant join a full or already started game
    if (state.phase !== "lobby") throw gameError("gameAlreadyStarted");
    if (isGameFullPlayers(state)) throw gameError("playersFull");

    throwIfInGame(state, user);
    const player : Player = initPlayer(user);

    // Add player in the list
    if (state.players.player1 === null) return {...state, players: {player1: player, player2: state.players.player2}}

    return {...state, players: {player1: state.players.player1, player2: player}}
}

// Leave player from current spot
export function leaveGamePlayer(state: GameState, user: User) : GameState {
    // Cant leave if not in game
    const playerID : number = getPlayerIndex(user, state); 

    // Players can only leave during lobby
    if (state.phase !== "lobby") throw gameError("gameAlreadyStarted");
    
    const newPlayers : PlayersNullable = editPlayerNullable(null, playerID, state.players);
    return {...state, players: newPlayers};
}

export function switchSpectatorPlayer(state: GameState, user: User) : GameState {
    let newState = leaveGameSpectator(state, user);
    newState = joinGamePlayer(newState, user);
    return newState;
}
export function switchPlayerSpectator(state: GameState, user: User) : GameState {
    let newState = leaveGamePlayer(state, user);
    newState = joinGameSpectator(newState, user);
    return newState;
}


// Add a player to the current lobby
export function joinGameSpectator(state: GameState, user: User) : GameState {
    // TODO : add max spectators ?
    throwIfInGame(state, user);
    const currentSpectators = state.spectators;
    const spectator : Spectator = initSpectator(user);
   
    return {...state, spectators: [...currentSpectators, spectator]}
}
// Leave user from current spot
export function leaveGameSpectator(state : GameState, user: User) : GameState {
    // Cant leave if not in game
    getSpectator(user, state)

    // Spectator can leave whenever
    return {...state, spectators: state.spectators.filter(spectator => spectator.userId !== user.userId)};
}


// Find an user in a game
export function findUser(userID: UserID, state : GameState) : User {
    if (state.players.player1 !== null && state.players.player1.userId === userID) return state.players.player1;
    if (state.players.player2 !== null && state.players.player2.userId === userID) return state.players.player2;
    for (const spectator of state.spectators) {
        if (spectator.userId === userID) return spectator;
    }
    throw gameError("userNotFound");
}

// Disconnect player from game, but keeps their data
export function disconnectPlayer(state : GameState, user: User) : GameState {
    const [playerID, player] = getPlayerWithIndex(user, state);
    const newPlayer = {...player, isConnected: false};

    if (state.phase === "lobby") {
        const newPlayers : PlayersNullable = editPlayerNullable(newPlayer, playerID, state.players);
        return {...state, players: newPlayers};
    }
    else if (state.phase === "playing" || state.phase === "ended") {
        const newPlayers : Players = editPlayer(newPlayer, playerID, state.players);
        return {...state, players: newPlayers};
    }
    throw gameError("thisShouldntHappen");
}
// Reconnect player to game
export function reconnectPlayer(state : GameState, user: User) : GameState {
    const [playerID, player] = getPlayerWithIndex(user, state);
    const newPlayer = {...player, isConnected: true};

    if (state.phase === "lobby") {
        const newPlayers : PlayersNullable = editPlayerNullable(newPlayer, playerID, state.players);
        return {...state, players: newPlayers};
    }
    else if (state.phase === "playing" || state.phase === "ended") {
        const newPlayers : Players = editPlayer(newPlayer, playerID, state.players);
        return {...state, players: newPlayers};
    }
    throw gameError("thisShouldntHappen");
}

// Draw a new hand at beginning of game
export function initHand(deck: Deck) : [Hand, Deck] {
    let newHand: Card[] = [];
    let newCard: Card;
    let newDeck: Deck = [...deck];
    // Draw 4 times
    for (let index = 0 ; index < HAND_SIZE; index++) {
        // Draw a card from deck
        [newCard, newDeck] = drawCard(newDeck);
        newHand.push(newCard);
        if (newHand === null) throw gameError("emptyHandAccess");
    }
    if (newHand.length !== HAND_SIZE) throw gameError("emptyHandAccess");
    return [newHand as unknown as Hand, newDeck];
}

// Draw a full hand for an user
export function discardHand(user: User, state: GameState, isEmptyHand: boolean = false) : GameState {
    if (state.phase !== "playing") throw gameError("gameNotPlaying");
    const [playerID, player] = getPlayerWithIndex(user, state);

    let newHand: Hand = null;
    let newDeck : Deck = [...state.deck]
    // Case : game starts, both players' hands are empty
    if (isEmptyHand) {
        [newHand, newDeck] = initHand(state.deck);
    }
    else {
        newHand = player.hand;
        if (newHand === null) throw gameError("emptyHandAccess");
        // Draw 4 times
        for (let index = HAND_SIZE -1 ; index >= 0; index--) {
            const card : Card = newHand[index]!;
            [newHand, newDeck] = discardCard(card, newHand, newDeck);
            if (newHand === null) throw gameError("emptyHandAccess");
        }
    }
    if (newHand === null) throw gameError("emptyHandAccess");
    
    const newPlayer = {...player, hand: newHand};
    const newPlayers : Players = editPlayer(newPlayer, playerID, state.players);
    return {...state, deck: newDeck, players: newPlayers}
}
// Discard a card from hand after placing it, then picks a new card from deck
export function discardCard(card: Card, hand: Hand, deck: Deck) : [Hand, Deck] {
    const index = findCardIndex(card, hand);
    if (index === -1) throw gameError("cardNotInHand");

    // Draw a card from deck
    const [newCard, newDeck] : [Card, Deck] = drawCard(deck);
    // Insert the card in player hand
    const newHand : Hand = insertCardInHand(newCard, index, hand);

    return [newHand, newDeck];
}


// Everytime a card is traded, new card is placed at end of hand
// To check if the card was traded this turn, we just check how "deep" it is in the end
// 1 trade: no last card, 2 trades: no 2 last cards, etc
export function canTradeCard(player : Player, indexToPlay: number, tradesThisTurn: number) : boolean {
    const maxIndex : number = (HAND_SIZE - 1) - tradesThisTurn;
    if (indexToPlay > maxIndex) return false;
    return player.score > 0;
}

// Player must be able to place 0 cards to discard hand
export function canDiscardHand(player : Player, board: Board) : boolean {
    if (player.hand === null) throw gameError("emptyHandAccess");

    for(const card of player.hand) {
        // Joker can be placed all the time if theres spot on board
        if (!isCardSuited(card) && !isBoardFull(board)) return false;
        // Suits cannot be placed if their slot is taken
        if (isCardSuited(card)) {
            const gameError : GameError | null = canPlaceCard(card, board, card.rank);
            // No error = suit can be placed = cannot discard hand
            if (gameError === null) return false;
        }
    }
    return true;
}

// Gives turn to next player
export function switchTurn(state: GameState) : GameState {
    if (state.phase !== "playing") throw gameError("gameNotPlaying");
    const newTurn = (state.turn === "player1") ? "player2" : "player1";
    return {...state, turn: newTurn, tradesThisTurn: 0};
}

// Switch an user from player <-> spectator
export function switchUser(state: GameState, user: User) {
    if (state.phase !== "lobby") throw gameError("gameAlreadyStarted");
    const role = findRole(user.userId, state);
    if (role.type === "none") throw gameError("thisShouldntHappen");

    // If players are full, spectator cant switch
    if (isGameFullPlayers(state) && role.type === "spectator") throw gameError("playersFull");
    if (role.type === "spectator") {
        const withoutSpectator = leaveGameSpectator(state, user);
        return joinGamePlayer(withoutSpectator, user);
    }
    const withoutPlayer = leaveGamePlayer(state, user);
    return joinGameSpectator(withoutPlayer, user);
}