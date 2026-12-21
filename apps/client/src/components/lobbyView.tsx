import type { ClientRole, ClientAction, Player, PublicGameState } from "@webtau/shared";

type LobbyState = Extract<PublicGameState, { phase: "lobby" }>;

export function LobbyView({ state, role, sendMessage }: { state: LobbyState, role: ClientRole, sendMessage: (action: ClientAction) => boolean }) {
    const player1 : Player | null       = state.players.player1;
    const player2 : Player | null       = state.players.player2;
    const isFirstslotTaken  : boolean   = (player1 !== null);
    const isSecondslotTaken : boolean   = (player2 !== null);
    const canTakeFirstSlot  : boolean   = (role.type !== "player" && !isFirstslotTaken);
    const canTakeSecondSlot : boolean   = (role.type !== "player" && !isSecondslotTaken);

    const canJoinPlayers = (canTakeFirstSlot || canTakeSecondSlot);
    const canJoinSpectators = (role.type !== "spectator");
    const canStartGame : boolean = (isFirstslotTaken && isSecondslotTaken);

    return (
        <div className="lobby-view">
            <h2 className="lobby-title">Game lobby</h2>
            {/* Player slots */}
            <h3 className="lobby-players">Players</h3>
                <div key={1}>
                    <h4>Player {1}</h4>
                    {(player1 !== null) ? ( <p> {player1.displayName} {" — "} {player1.isConnected ? "Connected" : "Disconnected"} </p>) :
                    (<p>Empty slot</p>)}
                </div>
                <div key={2}>
                    <h4>Player {2}</h4>
                    {(player2 !== null) ? ( <p> {player2.displayName} {" — "} {player2.isConnected ? "Connected" : "Disconnected"} </p>) :
                    (<p>Empty slot</p>)}
                </div>

            {/* Spectators */}
            <h3 className="lobby-spectators">Spectators ({state.spectators.length})</h3>

            {state.spectators.length === 0 ? (<p>No spectators</p>) : 
            (
                <ul>
                    {state.spectators.map(spectator => (<li key={spectator.userId}> {spectator.displayName}</li>))}
                </ul>
            )}

            {/* Membership controls */}
            <h3 className="lobby-options">Your options</h3>
            <div className="lobby-options">
                {canJoinPlayers &&          <button onClick={() => sendMessage({ type: "playerJoin" })}>    Join as player </button>}
                {canJoinSpectators &&       <button onClick={() => sendMessage({ type: "spectatorJoin" })}> Join as spectator </button>}
                {(role.type !== "none") &&  <button onClick={() => sendMessage({ type: "leave" })}>         Leave room </button>}
                {(canStartGame) &&          <button onClick={() => sendMessage({ type: "startGame" })}>     Start game </button>}
            </div>
        </div>
    );

}