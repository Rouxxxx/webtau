import type { GameState, GameAction, CommandResult, Rng, Turn, Player, Hand, Card, Board, User, Players, Deck } from "@webtau/shared";
import { assertNever, calculatePoints, canTradeCard, findCardIndex, findRole, gameError, isBoardSlotTaken, isCardSuited, isGameError, toIndex } from "@webtau/shared";
import { buildDeck, switchCard } from "./deck.ts";
import { randomInt, seed } from './rng.ts';
import { initBoard, isBoardFull, isLegalCardPlace, placeCardBoard } from "./board.ts";
import { canDiscardHand, discardCard, discardHand, disconnectPlayer, editPlayer, getPlayer, getPlayerWithIndex, insertCardInHand, isCardInHand, isPlayerTurn, joinGamePlayer, joinGameSpectator, leaveGamePlayer, leaveGameSpectator, switchTurn, switchUser } from "./user.ts";

// Init the GameState object
export function initGame() : GameState {
    return { 
        phase: "lobby", 
        players : {player1: null, player2: null}, 
        spectators : []
    }
}

export function sendCommand(state: GameState, action: GameAction, user: User): CommandResult {
    switch (action.kind) {
        // Game lifecycle
        case "start":       return sendLifecycleAction(state, action, user);
        case "stop":        return sendLifecycleAction(state, action, user);

        // Player game actions
        case "play":        return applyPlayerAction(state, action, user);
        case "trade":       return applyPlayerAction(state, action, user);
        case "discardHand": return applyPlayerAction(state, action, user);
        case "stealJoker":  return applyPlayerAction(state, action, user);

        // User actions
        case "playerJoin":          return sendUserAction(state, action, user);
        case "playerLeave":         return sendUserAction(state, action, user);
        case "playerConnect":       return sendUserAction(state, action, user);
        case "playerDisconnect":    return sendUserAction(state, action, user);
        case "spectatorJoin":       return sendUserAction(state, action, user);
        case "spectatorLeave":      return sendUserAction(state, action, user);
        case "switchRole":          return sendUserAction(state, action, user);

        default:                    return assertNever(action);
    }
}

export function sendLifecycleAction(state: GameState, action: GameAction, user: User): CommandResult {
    try {
        switch (action.kind) {
            case "start":   return {ok: true, state: startGame(state, action.number)};
            case "stop":    return {ok: true, state: leaveGamePlayer(state, user)};
            default:        throw new Error("NonLifecycle action");
        }
    } catch (error) {
        if (isGameError(error)) return {ok: false, error: error};
        throw new Error(`Got error that is not a game error`); 
    }
}

export function sendUserAction(state: GameState, action: GameAction, user: User): CommandResult {
    // Handle switching roles
    const role = findRole(user.userId, state);
    if ((role.type === "player" && action.kind === "spectatorJoin") || ((role.type === "spectator" && action.kind === "playerJoin"))) {
        action = { kind: "switchRole" };
    }
    try {
        switch (action.kind) {
            case "playerJoin":          return {ok: true, state: joinGamePlayer(state, user)};
            case "playerLeave":         return {ok: true, state: leaveGamePlayer(state, user)};
            // TODO : ADD CONNECT PLAYER
            case "playerConnect":       return {ok: true, state: state};
            case "playerDisconnect":    return {ok: true, state: disconnectPlayer(state, user)};
            case "spectatorJoin":       return {ok: true, state: joinGameSpectator(state, user)};
            case "spectatorLeave":      return {ok: true, state: leaveGameSpectator(state, user)};
            case "switchRole":          return {ok: true, state: switchUser(state, user)};
            default:                    throw new Error("NonUser action");
        }
    } catch (error) {
        if (isGameError(error)) return {ok: false, error: error};
        throw new Error(`Got error that is not a game error`); 
    }
}

// Start a game
export function startGame(state: GameState, gameSeed: number) : GameState {
    if (state.phase !== "lobby")                                            throw gameError("gameNotLobby");
    if (state.players.player1 === null || state.players.player2 === null)   throw gameError("gameNotLobby");

    const rng : Rng = seed(gameSeed);
    const deck : Deck = buildDeck(rng);
    const turn: Turn = (randomInt(rng, 0, 1) === 0) ? "player1" : "player2";

    // Create new GameState
    let playingState : GameState = {
        ...state,
        phase: "playing",
        players: { player1: state.players.player1, player2: state.players.player2 },
        board: initBoard(),
        deck: deck,
        turn: turn,
        gameSeed : gameSeed,
        tradesThisTurn: 0
    }

    // Both players draw cards
    playingState = discardHand(state.players.player1, playingState, true);
    playingState = discardHand(state.players.player2, playingState, true);

    return playingState;
}

// End a game
export function endGame(state: GameState) : GameState {
    if (state.phase !== "playing") throw gameError("gameNotPlaying");
    const endState : GameState = { ...state, phase: "ended" }
    return endState
}

export function applyPlayerAction(state: GameState, action: GameAction, user: User): CommandResult {
    if (state.phase !== "playing") throw gameError("gameNotPlaying");
    // Get player info
    const player = getPlayer(user, state);

    // Throws if not player turn
    const isTurn : boolean = isPlayerTurn(user, state);
    if (!isTurn) return {ok: false, error: gameError("notPlayerTurn")};

    // If user plays a card, check they actually own it
    if ('card' in action) {
        const isInHand : boolean = isCardInHand(action.card, player.hand);
        if (!isInHand) throw gameError("cardNotInHand");
    }

    
    switch (action.kind) {
        // Place card on the board
        case "play":        return applyPlay(state, action, player);
        // Discard a card and gets one from deck
        case "trade":       return applyTrade(state, action, player);
        // Discard whole hand
        case "discardHand": return applyDiscardHand(state, player);
        // Steal joker on board
        case "stealJoker":  return applySteal(state, action, player);
        default:            throw new Error("NonPlayer action");
    }
}

export function applyPlay(state: GameState, action: Extract<GameAction, { kind: "play" }>, user: User) : CommandResult {
    try {
        if (state.phase !== "playing") throw gameError("gameNotPlaying");

        // Throws if not found
        const [playerID, player] = getPlayerWithIndex(user, state);

        if (!isLegalCardPlace(action.card, action.slot)) throw gameError("mismatchCardSlot");
        // applyPlay is only for placing cards on empty slots      
        if (isBoardSlotTaken(action.slot, state.board)) throw gameError("slotOccupied");

        const scoreToGive : number = calculatePoints(action.slot, state.board);
        const newBoard = placeCardBoard(action.card, state.board, action.slot) 
        const [newHand, newDeck] = discardCard(action.card, player.hand, state.deck);

        // Update player info
        const newPlayer = { ...player, hand: newHand, score: player.score += scoreToGive };

        // Update players table
        const newPlayers : Players = editPlayer(newPlayer, playerID, state.players);

        const newState : GameState = { ...state, players: newPlayers, board: newBoard, deck: newDeck };
        if (isBoardFull(newBoard)) return {ok: true, state: endGame(newState)};

        // Placing card ends turn
        const newStateTurn : GameState = switchTurn(newState);
        return {ok: true, state: newStateTurn};
    } catch (error) {
        if (isGameError(error)) return {ok: false, error: error};
        throw new Error(`Got error that is not a game error`); 
    }
}
export function applyTrade(state: GameState, action: Extract<GameAction, { kind: "trade" }>, user: User) : CommandResult {
    try {
        if (state.phase !== "playing") throw gameError("gameNotPlaying");

        // Throws if not found
        let player : Player = getPlayer(user, state);

        // Find which card to switch
        // card in hand is tested above
        const index : number = findCardIndex(action.card, player.hand);

        // Player needs at least 1 point to trade card
        // Player cannot trade a card they already got by trade this turn
        if (!canTradeCard(player, index, state.tradesThisTurn)) throw gameError("cannotTrade");

        const newState : GameState = switchCard(player, state, index);
        if (newState.phase !== "playing") throw gameError("gameNotPlaying");

        // Player trading loses 1 point
        let playerID;
        [playerID, player] = getPlayerWithIndex(user, newState);
        const playerApplyPoint = {...player, score: player.score - 1};
        // Update players table
        const newPlayers : Players = editPlayer(playerApplyPoint, playerID, state.players);
        return {ok: true, state: {
            ...newState,
            phase: "playing", 
            players: newPlayers, 
            tradesThisTurn: newState.tradesThisTurn + 1} 
        };
    } catch (error) {
        if (isGameError(error)) return {ok: false, error: error};
        throw new Error(`Got error that is not a game error`); 
    }
}
export function applyDiscardHand(state: GameState, user: User) : CommandResult {
    try {
        if (state.phase !== "playing") throw gameError("gameNotPlaying");
        // Throws if not found
        const player = getPlayer(user, state);

        if (!canDiscardHand(player, state.board)) throw gameError("cannotDiscard");

        const newState : GameState = discardHand(player, state);
        // Discarding hand ends turn
        const newStateTurn : GameState = switchTurn(newState);
        return {ok: true, state: newStateTurn};
    } catch (error) {
        if (isGameError(error)) return {ok: false, error: error};
        throw new Error(`Got error that is not a game error`); 
    }
    
}
export function applySteal(state: GameState, action: Extract<GameAction, { kind: "stealJoker" }>, user: User) : CommandResult {
    try {
        if (state.phase !== "playing") throw gameError("gameNotPlaying");

        // Throws if not found
        const [playerID, player] = getPlayerWithIndex(user, state);
        if (playerID !== 1 && playerID !== 2) throw gameError("playerNotFound");

        // joker cant steal jokers
        if (!isCardSuited(action.card)) throw gameError("stealWithJoker");
        // can only steal jokers
        const cardOnSlot = state.board[toIndex(action.card.rank)]!;
        if (isCardSuited(cardOnSlot)) throw gameError("stealNotJoker");

        const indexBoard : number = toIndex(action.card.rank);
        const boardCard : Card = state.board[indexBoard] as Card;

        const indexHand : number = findCardIndex(action.card, player.hand);

        // Insert Joker in hand
        const newHand : Hand = insertCardInHand(boardCard, indexHand, player.hand);
        // Replace card on board
        const newBoard : Board = placeCardBoard(action.card, state.board, action.card.rank);

        // Steal awards a point
        const playerApplyPoint = {...player, score: player.score + 1, hand: newHand};
        const newPlayers : typeof state.players = editPlayer(playerApplyPoint, playerID, state.players);

        const newState : GameState = {...state, players: newPlayers, board: newBoard};
        return {ok: true, state: newState};
    } catch (error) {
        if (isGameError(error)) return {ok: false, error: error};
        throw new Error(`Got error that is not a game error: ${error}`); 
    }
}