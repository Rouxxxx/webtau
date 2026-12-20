import type{ ClientAction, ClientMessage, User } from "@webtau/shared";
import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import  WebSocket from "ws";
import { handleClientAction, type ServerResponse } from "../rooms/handleClientMessage.ts";
import { resolveSession } from "../rooms/session.ts";
import { checkRoomID } from "../rooms/singleRoom.ts";

const clients = new Set<WebSocket>();

function addClient(socket: WebSocket) {
    clients.add(socket);
}
 function removeClient(socket: WebSocket) {
    clients.delete(socket);
    if (socket.readyState === WebSocket.OPEN) {
        socket.close(1000, "Client removed");
    }
}
function broadcast(message: object) {
    const data = JSON.stringify(message);

    clients.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) client.send(data)
    });
}

// Before processing the message, validate the structure:
function verifyClientMessage(messageObject : unknown) : string | null {
    if (messageObject == null || typeof messageObject !== 'object' || Array.isArray(messageObject)) {
        return "Invalid message structure";
    }
    const message = messageObject as ClientMessage;

    if (message.sessionToken !== null && typeof message.sessionToken !== 'string') {
        return "Invalid session token";
    }
    if (message.clientAction == null || typeof message.clientAction !== "object") {
        return "Invalid client action";
    }
    const action : ClientAction = message.clientAction;
    if (action.type !== "hello" && message.sessionToken == null) {
        return "No session token found";
    }
    
    // Check required fields based on action type
    switch (action.type) {
        case 'hello':           return (typeof action.displayName === 'string' && action.displayName.trim() !== '') ? null : "Invalid display name";
        case 'startGame':       return null;
        case 'endGame':         return null;
        case 'leave':           return null;
        case 'playerJoin':      return null;
        case 'spectatorJoin':   return null;
        case 'discardHand':     return null;
        case 'play':            return (action.card !== null && typeof action.card === 'object' && Number.isInteger(action.slot) && action.slot >= 0) ? null : "Invalid play structure";
        case 'trade':           return (action.card !== null && typeof action.card === 'object') ? null : "Invalid trade structure"
        case 'stealJoker':      return (action.card !== null && typeof action.card === 'object') ? null : "Invalid stealJoker structure"

        default:                return "Unknown action type"
    }
}

// Prehandler checking if room running matches URL
async function rejectBadURL(req: FastifyRequest, reply: FastifyReply) {
    const { roomId } = req.params as { roomId: string };

    if (!checkRoomID(roomId)) {
        return reply.code(404).send({status: "ko",error: "room_not_found"});
    }
}


export default async function wsConnectionRoutes(app: FastifyInstance) {
    app.get("/ws/:roomId", { websocket: true, preHandler: rejectBadURL }, (socket, req) => {
        addClient(socket);

        socket.send(JSON.stringify({ status: "ok", message: "Connected" }));

        socket.on("message", (raw: Buffer) => {
            let message : ClientMessage;
            try {
                const rawMessage = raw.toString().trim();
                if (!rawMessage) return socket.send(JSON.stringify({status: "ko", error: "Empty message"}));

                // Validate the structure
                const messageObject: unknown = JSON.parse(rawMessage);
                const messageError : string | null = verifyClientMessage(messageObject);
                if (messageError !== null) { 
                    return socket.send(JSON.stringify({status: "ko", error: messageError}))
                }
                message = messageObject as ClientMessage;

            } catch (error) {
                return socket.send(JSON.stringify({ status: "ko", error: "Wrong JSON format" }));
            }

            const user : User | null = resolveSession(message.sessionToken);
            const serverResponse : ServerResponse = handleClientAction(message.clientAction, user);
            switch (serverResponse.type) {
                case "hello":         return socket.send(JSON.stringify({ state: serverResponse.state, uid: serverResponse.uid, sessionToken: serverResponse.sessionToken }));
                // Game lifecycle
                case "success":       broadcast({ type: "gameUpdate",   state: serverResponse.state }); break;
                case "error":         return socket.send(JSON.stringify({ status: "ko", error: `Error: ${serverResponse.error.kind}`}));
                case "gameStart":     broadcast({ type: "gameStart",    state: serverResponse.state }); break;
                case "gameEnd":       broadcast({ type: "gameEnd",      state: serverResponse.state }); break;

                default:              return socket.send(JSON.stringify({ status: "ko", error: ""}));
            }
        });

        socket.on("close", () => {removeClient(socket)});
    });
}
