import { useEffect, useRef, useState } from "react";
import { useRoom } from "../rooms/room.ts";
import { LobbyView } from "../components/lobbyView.tsx";
import { GameView } from "../components/gameView.tsx";

const API_URL = "http://localhost:3001";


export function RoomPage({ roomID } : { roomID: string | null }) {
    const [roomStatus, setRoomStatus] = useState<"checking" | "available" | "unavailable" | "error">("checking");
    const [displayName, setDisplayName] = useState(() => localStorage.getItem("displayName") ?? "");
    const [connecting, setConnecting] = useState(false);
    
    const sentRequest = useRef(false);

    // Check room exists
    useEffect(() => {
        if (!roomID) {
            setRoomStatus("unavailable");
            return;
        }

        const controller = new AbortController();
        async function checkRoom() {
            try {
                const res = await fetch(`${API_URL}/api/room/${roomID}`,{ signal: controller.signal });
                setRoomStatus(res.status === 200 ? "available" : "unavailable");
            } catch {
                if (!controller.signal.aborted) setRoomStatus("error");
            }
        }
        checkRoom();
        if (!connecting) {
            const roomId : string | null = localStorage.getItem("roomId");
            const sessionToken : string | null = localStorage.getItem("sessionToken");
            if (roomId !== null && roomId === roomID && sessionToken !== null && sessionToken !== "") setConnecting(true);
        }
        return () => controller.abort();
    }, [roomID]);
    
    // Connect after the user clicks Join
    const { status, state, userId, role, rejected, sendMessage } = useRoom(connecting ? roomID : null);

    // Send displayName to the server - join game
    useEffect(() => {
        if (status !== "open" || !connecting || sentRequest.current) return;
        sentRequest.current = true;
        sendMessage({ type: "hello", displayName: displayName.trim() });
    }, [status, connecting, displayName, sendMessage]);

    function handleJoin() {
        if (!displayName.trim() || !roomID) return;
        localStorage.setItem("displayName", displayName.trim());
        sentRequest.current = false;
        setConnecting(true);
    }

    

    // Room validation
    if (roomStatus === "checking")      return <p>Checking room...</p>;
    if (roomStatus === "unavailable")   return <p>Room not found.</p>;
    if (roomStatus === "error")         return <p>Unable to contact the server.</p>;

    // DisplayName prompt
    if (!connecting) {
        return (
            <div>
                <h2>Join room</h2>
                <input placeholder="tosi" value={displayName} onChange={(e) => setDisplayName(e.target.value)}/>
                <button onClick={handleJoin} disabled={!displayName.trim()}> Join </button>
            </div>
        );
    }

    // Connection / authentication
    if (status !== "open") return <p>Connecting...</p>;
    if (rejected) return <p>Connection rejected</p>;

    if (state == null) return <p>Waiting for game...</p>;
    if (userId === null) return;

    let renderDiv;


    switch (state.phase) {
        case "lobby":     renderDiv = <LobbyView     state={state} role={role} sendMessage={sendMessage}/>; break;
        case "playing":   renderDiv = <GameView      state={state} role={role} sendMessage={sendMessage} userId={userId}/>; break;
    }
    return (
        <div className="game-viewport">
            
            <div className="game-root">
                <div className="game-background" />
                
                {renderDiv}
            </div>
        </div>
    )
}