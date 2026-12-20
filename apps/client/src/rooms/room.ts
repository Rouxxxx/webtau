
import { findRole, type ClientAction, type ClientMessage, type ClientRole, type GameState, type ServerMessage } from "@webtau/shared";
import { useCallback, useEffect, useRef, useState } from "react";

const API_URL = "ws://localhost:3001";

type ConnectionStatus = "connecting" | "open" | "closed" | "error";
type JoinStatus = "pending" | "joined" | "rejected";


export function useRoom(roomID: string | null) {
    const wsRef = useRef<WebSocket | null>(null);

    const [status, setStatus] = useState<ConnectionStatus>("closed");
    const [joinStatus, setJoinStatus] = useState<JoinStatus>("pending");
    const [uid, setUID] = useState<string | null>(null);
    const [sessionToken, setSessionToken] = useState<string | null>(null);

    const [state, setState] = useState<GameState | null>(null);
    const [role, setRole] = useState<ClientRole>({type: "none"});

    useEffect(() => {
        if (uid !== null && state !== null) setRole(findRole(uid, state));
    }, [uid, state]);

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
                case "hello":   setJoinStatus("joined"); setUID(message.uid); setSessionToken(message.sessionToken); break;
                case "error":   setJoinStatus("rejected");      return;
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
        ws.send(JSON.stringify(message));
        return true;
    }, [sessionToken]);

    return { status, joinStatus, state, role, rejected: joinStatus === "rejected", sendMessage };
}
