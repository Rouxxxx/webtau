import { gameError, toPublicGameState, type ClientAction, type CommandResult, type GameAction, type GameState, type PublicGameState, type ServerMessage, type User } from "@webtau/shared";
import { getGamestate, submitAction } from "./singleRoom.ts";
import { randomUUID } from "node:crypto";
import { createSession } from "./session.ts";
import type { WebSocket } from "ws";


function sendCommandToEngine(message: ClientAction, user: User): CommandResult {
    let gameAction : GameAction;
    switch (message.type) {
        // Game lifecycle
        case "startGame":       gameAction = { kind: "start",  number: 1 };                             break;
        case "endGame":         gameAction = { kind: "stop" };                                          break;
        //case "leave":           return {ok: true, state: state} // TODO : handle leave
        case "playerJoin":      gameAction = { kind: "playerJoin" };                                    break;
        case "spectatorJoin":   gameAction = { kind: "spectatorJoin" };                                 break;
        case "play":            gameAction = { kind: "play", card: message.card, slot: message.slot };  break;
        case "trade":           gameAction = { kind: "trade", card: message.card };                     break;
        case "stealJoker":      gameAction = { kind: "stealJoker", card: message.card };                break;
        case "discardHand":     gameAction = { kind: "discardHand" };                                   break;

        default:                return {ok: false, error: gameError("unrecognizedAction")};
    }
    return submitAction(gameAction, user);
}


export function createUserIfNull(action: ClientAction, state: PublicGameState, user: User | null, socket: WebSocket) : ServerMessage {
    if (action.type !== "hello") return { type: "error", error: gameError("malformedRequest")};
    
    // User reconnects to app
    if (user !== null) return { type: "hello", state: state, uid: user.userId, sessionToken: null };

    // Empty displayName on first connection
    if (action.displayName === "" || action.displayName == null) return { type: "error", error: gameError("malformedRequest")};

    // Create new user
    const uid : string = randomUUID();
    const sessionToken : string = createSession(uid, action.displayName, socket);

    // Add new user to spectators
    const newUser : User = {userId: uid, displayName: action.displayName}
    const result : CommandResult = submitAction({ kind: "spectatorJoin" }, newUser);
    // TODO : fix game error name
    if (!result.ok) return { type: "error", error: gameError("userNotExist") };

    return { type: "hello", state: result.state, uid: uid, sessionToken: sessionToken };
}

export function handleClientAction(action: ClientAction, user: User | null, socket: WebSocket) : ServerMessage {
    const beforeMessageState : GameState | null = getGamestate();
    if (beforeMessageState === null) return { type: "error", error: gameError("thisShouldntHappen") }

    if (action.type === "hello") return createUserIfNull(action, toPublicGameState(beforeMessageState), user, socket);

    // User cannot be null if not hello request
    if (user == null) return { type: "error", error: gameError("userNotExist") };

    const commandResult: CommandResult = sendCommandToEngine(action, user);
    if (!commandResult.ok) return { type: "error", error: commandResult.error }
    const afterMessageState : GameState = commandResult.state;
    const publicState = toPublicGameState(afterMessageState);

    if (beforeMessageState.phase === "lobby" && afterMessageState.phase === "playing") return { type: "gameStart",  state: publicState }
    if (beforeMessageState.phase === "playing" && afterMessageState.phase === "ended") return { type: "gameEnd",    state: publicState }
    return { type: "gameUpdate", state: publicState};
}