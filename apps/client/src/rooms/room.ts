
import { findRole, type ClientAction, type ClientMessage, type ClientRole, type PublicGameState, type ServerMessage } from "@webtau/shared";
import { useCallback, useEffect, useRef, useState } from "react";

const API_URL = "ws://localhost:3001";

type ConnectionStatus = "connecting" | "open" | "closed" | "error";
type JoinStatus = "pending" | "joined" | "rejected";


export function useRoom(roomID: string | null) {
    const wsRef = useRef<WebSocket | null>(null);

    const [status, setStatus] = useState<ConnectionStatus>("closed");
    const [joinStatus, setJoinStatus] = useState<JoinStatus>("pending");
    const [userId, setUserId] = useState<string | null>(null);
    const [sessionToken, setSessionToken] = useState<string | null>(null);

    const [state, setState] = useState<PublicGameState | null>(null);
    const [role, setRole] = useState<ClientRole>({type: "none"});

    useEffect(() => {
        if (userId !== null && state !== null) setRole(findRole(userId, state));
    }, [userId, state]);

    // Connect to the room
    useEffect(() => {
        if (!roomID) {
            setStatus("closed");
            return;
        }

        const wsURL = API_URL
        const ws = new WebSocket(`${wsURL}/ws/${roomID}`);

        wsRef.current = ws;
        setStatus("connecting");
        setJoinStatus("pending");
        setState(null);
        setRole({type: "none"});

        ws.onopen = () => {
            setStatus("open");
            if (ws.readyState !== WebSocket.OPEN) return;

            const roomId : string | null = localStorage.getItem("roomId");
            if (roomId === null || roomId !== roomID) return;
            const sessionToken : string | null = localStorage.getItem("sessionToken");
            if (sessionToken === null || sessionToken === "") return;
            setSessionToken(sessionToken);
        };

        ws.onmessage = (event: MessageEvent) => {
            let message: ServerMessage;

            try {
                message = JSON.parse(event.data);
            } catch {
                console.error("Invalid WebSocket JSON:", event.data);
                return;
            }
            console.log(message);

            switch (message.type) {
                case "hello":  
                    setJoinStatus("joined");
                    setUserId(message.uid);
                    if (message.sessionToken !== null) {
                        setSessionToken(message.sessionToken);
                        localStorage.setItem("sessionToken", message.sessionToken);
                    }
                    localStorage.setItem("roomId", roomID!); 
                    break;

                case "error":   return;//setJoinStatus("rejected"); return;
                default:        break;
            }

            // Update game state when provided by the server
            if (message.state !== undefined) setState(message.state);
        };

        ws.onerror = () => {
            setStatus("error");
        };

        ws.onclose = () => {
            setStatus("closed");
            wsRef.current = null;
        };

        return () => {
            // Prevent old connections from interfering with new ones
            ws.onopen = null;
            ws.onmessage = null;
            ws.onerror = null;
            ws.onclose = null;

            ws.close();

            if (wsRef.current === ws) {
                wsRef.current = null;
            }
        };
    }, [roomID]);

    // Send a message to the server
    const sendMessage = useCallback((action: ClientAction): boolean => {
        const ws = wsRef.current;

        if (!ws || ws.readyState !== WebSocket.OPEN) {
            console.warn("Cannot send message: WebSocket is not open");
            return false;
        }
        const message: ClientMessage = {sessionToken: sessionToken, clientAction: action}
        console.log(action);
        ws.send(JSON.stringify(message));
        return true;
    }, [sessionToken]);

    return { status, joinStatus, userId, state, role, rejected: joinStatus === "rejected", sendMessage };
}
