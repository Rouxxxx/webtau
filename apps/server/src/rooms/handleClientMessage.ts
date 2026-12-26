import { findRole, gameError, toPublicGameState, type ClientAction, type ClientRole, type CommandResult, type GameAction, type GameState, type PublicGameState, type ServerMessage, type User } from "@webtau/shared";
import { getGamestate, submitAction } from "./singleRoom.ts";
import { randomUUID } from "node:crypto";
import { createSession, resolveSessionUserFromUserId, type Session } from "./session.ts";
import type { WebSocket } from "ws";
import { config } from "../config.ts";


function sendCommandToEngine(message: ClientAction, user: User, clientRole: ClientRole, isGameLobby: boolean): CommandResult {
    let gameAction : GameAction;
    if (clientRole.type === "none") return {ok: false, error: gameError("userNotExist")};

    switch (message.type) {
        // Game lifecycle
        case "startGame":       gameAction = { kind: "start",  number: 1 };                                             break;
        case "endGame":         gameAction = { kind: "stop" };                                                          break;
        case "playerJoin":      gameAction = { kind: (clientRole.type === "player" ? "playerConnect" : "playerJoin") }; break;
        case "spectatorJoin":   gameAction = { kind: "spectatorJoin" };                                                 break;
        case "play":            gameAction = { kind: "play", card: message.card, slot: message.slot };                  break;
        case "trade":           gameAction = { kind: "trade", card: message.card };                                     break;
        case "stealJoker":      gameAction = { kind: "stealJoker", card: message.card };                                break;
        case "discardHand":     gameAction = { kind: "discardHand" };                                                   break;
        case "leave":           gameAction = { kind: clientRole.type === "player" ? (isGameLobby ? "playerLeave" : "playerDisconnect") : "spectatorLeave"}; break;

        default:                return {ok: false, error: gameError("unrecognizedAction")};
    }
    return submitAction(gameAction, user);
}


export function createUserIfNull(action: ClientAction, state: PublicGameState, user: User | null, socket: WebSocket) : ServerMessage {
    if (action.type !== "hello") return { type: "error", error: gameError("malformedRequest")};
    
    let sessionToken : string | null = null;
    let uid : string;
    let commandResult : CommandResult;
    let isAdmin : boolean = false;
    // User reconnects to app
    if (user !== null) {
        uid = user.userId
        const userRole : ClientRole = findRole(user.userId, state);
        const action : ClientAction = (userRole.type === "player") ? { type: "playerJoin" } : { type: "spectatorJoin" };
        const session : Session | null = resolveSessionUserFromUserId(user.userId);
        isAdmin = (session !== null && session.isAdmin)
        commandResult = sendCommandToEngine(action, user, userRole, state.phase === "lobby");
    }
    // First connection to app
    else {
        // Empty displayName on first connection
        if (action.displayName === "" || action.displayName == null) return { type: "error", error: gameError("malformedRequest")};

        // Create new user
        uid = randomUUID();
        const adminToken : string | null = action.adminToken;
        isAdmin = (adminToken != null && adminToken !== "" && config.adminTokens.has(adminToken));
        sessionToken = createSession(uid, action.displayName, socket, isAdmin);

        // Join new user as spectator
        const newUser : User = {userId: uid, displayName: action.displayName}
        commandResult = submitAction({ kind: "spectatorJoin" }, newUser);
    }

    if (!commandResult.ok) return { type: "error", error: commandResult.error };
    return { type: "hello", state: commandResult.state, uid: uid, sessionToken: sessionToken, isAdmin: isAdmin };
}

export function handleClientAction(action: ClientAction, user: User | null, socket: WebSocket) : ServerMessage {
    const beforeMessageState : GameState | null = getGamestate();
    if (beforeMessageState === null) return { type: "error", error: gameError("thisShouldntHappen") }

    if (action.type === "hello") return createUserIfNull(action, toPublicGameState(beforeMessageState), user, socket);

    // User cannot be null if not hello request
    if (user == null) return { type: "error", error: gameError("userNotExist") };

    // Send the command to the game engine
    const userRole : ClientRole = findRole(user.userId, beforeMessageState);
    const isGameLobby : boolean = beforeMessageState.phase === "lobby";
    const commandResult: CommandResult = sendCommandToEngine(action, user, userRole, isGameLobby);

    // Retrieve result
    if (!commandResult.ok) return { type: "error", error: commandResult.error }
    const afterMessageState : GameState = commandResult.state;
    // Redact sensitive fields
    const publicState = toPublicGameState(afterMessageState);

    // Handle game changes
    if (beforeMessageState.phase === "lobby" && afterMessageState.phase === "playing") return { type: "gameStart",  state: publicState }
    if (beforeMessageState.phase === "playing" && afterMessageState.phase === "ended") return { type: "gameEnd",    state: publicState }
    return { type: "gameUpdate", state: publicState};
}