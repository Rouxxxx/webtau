import { initGame, sendCommand, startGame } from "@webtau/engine"; // whatever your engine exports
import { type GameAction, type User, type CommandResult, type RoomInfo, type GameState, gameError, isGameError } from "@webtau/shared";

let roomInfo : RoomInfo = { phase: "empty" }

export function checkRoomID(uid: string) : boolean {
    if (roomInfo.phase === "empty") return false;
    return (roomInfo.uid === uid);
}
// Initializes the room
export function createRoom(uid: string) : boolean {
    if (roomInfo.phase === "playing" && roomInfo.state.phase === "playing") return false;
    // TODO : kick all ws
    roomInfo = {phase: "playing", uid: uid, state: initGame()};
    return true
}

// TODO : error handling and feedback
// Start Game
export function start() : boolean {
    if (roomInfo.phase === "empty" || roomInfo.phase === "ended") return false;
    try {
        roomInfo.state = startGame(roomInfo.state, 42);
        return true;
    } catch (error) {
        return false;
    }
}

// Submit an action to the game engine
export function submitAction(action: GameAction, user: User) : CommandResult {
    if (roomInfo.phase === "empty" || roomInfo.phase === "ended") return {ok: false, error: gameError("gameNotPlaying")};
    try {
        const commandResult : CommandResult = sendCommand(roomInfo.state, action, user);
        if (commandResult.ok) {
            roomInfo.state = commandResult.state;
            return commandResult;
        }
        return commandResult;
    } catch (error) {
        if (isGameError(error)) return {ok: false, error: error};
        return {ok: false, error: gameError("gameNotPlaying")}
    }
}

// Get game state
export function getGamestate() : GameState | null {
    if (roomInfo.phase === "empty") return null;
    return {...roomInfo.state};
}
// Set game state
export function setGamestate(state: GameState) {
    if (roomInfo.phase === "empty") return;
    roomInfo.state = {...state};
}