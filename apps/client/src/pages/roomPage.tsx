import { useEffect, useRef, useState } from "react";
import { useRoom } from "../rooms/room.ts";

const API_URL = "http://localhost:3001";


export function RoomPage({ roomID } : { roomID: string | null }) {
    const [roomStatus, setRoomStatus] = useState<"checking" | "available" | "unavailable" | "error">("checking");
    const [displayName, setDisplayName] = useState("");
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
        return () => controller.abort();
    }, [roomID]);

    // Connect after the user clicks Join
    const { status, state, role, rejected, sendMessage } = useRoom(
        connecting ? roomID : null
    );

    // Send displayName to the server - join game
    useEffect(() => {
        if (status !== "open" || !connecting || sentRequest.current) return;
        sentRequest.current = true;
        sendMessage({ type: "hello", displayName: displayName });
    }, [status, connecting, displayName, sendMessage]);

    function handleJoin() {
        if (!displayName.trim() || !roomID) return;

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

    if (state === null) return <p>Waiting for game...</p>;
    return <p>OK CONNECTED</p>

    // Your existing game UI goes here
    /*switch (state.phase) {
        case "lobby":
            return (
                <LobbyView
                    role={role}
                    onStart={() => send({ type: "start" })}
                />
            );

        case "playing":
            return <GameView game={state} />;

        case "ended":
            return <EndedView game={state} />;
    }*/
}