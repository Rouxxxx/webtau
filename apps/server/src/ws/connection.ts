import type { ClientAction, ClientMessage, User, ServerMessage } from "@webtau/shared";
import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import WebSocket from "ws";
import { handleClientAction } from "../rooms/handleClientMessage.ts";
import { resolveSessionUser } from "../rooms/session.ts";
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
export function removeAllWSClients() {
    clients.forEach(socket => {
        if (socket.readyState === WebSocket.OPEN) socket.close(1000, "Client removed");
    });
    clients.clear();
}
function broadcast(message: object) {
    const data = JSON.stringify(message);

    clients.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) client.send(data)
    });
}
function broadcastAllButOne(message: object, socket: WebSocket) {
    const data = JSON.stringify(message);

    clients.forEach((client) => {
        if (client.readyState === WebSocket.OPEN && client !== socket) client.send(data)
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

            const user : User | null = resolveSessionUser(message.sessionToken);
            const serverMessage : ServerMessage = handleClientAction(message.clientAction, user, socket);

            switch (serverMessage.type) {
                case "hello":
                    // User only gets the hello
                    // Everyone else gets gameUpdate
                    socket.send(JSON.stringify(serverMessage));
                    const updateMessage : ServerMessage = {type: "gameUpdate", state: serverMessage.state};
                    broadcastAllButOne(updateMessage, socket);
                    break;

                // Game lifecycle
                case "gameUpdate":  broadcast(serverMessage); break;
                case "error":       return socket.send(JSON.stringify(serverMessage));
                case "gameStart":   broadcast(serverMessage); break;
                case "gameEnd":     broadcast(serverMessage); break;
                default:            return socket.send(JSON.stringify({ status: "ko", error: ""}));
            }
        });

        socket.on("close", () => {removeClient(socket)});
    });
}
