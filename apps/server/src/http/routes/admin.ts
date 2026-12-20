import { randomUUID } from "node:crypto";
import { config } from "../../config.ts";
import { createRoom } from "../../rooms/singleRoom.ts";
import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";

// Prehandler checking if user owns valid Bearer-token
async function requireAdmin(req: FastifyRequest, reply: FastifyReply) {
    const token : string = req.headers.authorization?.replace(/^Bearer /, "") ?? "";
    if (!config.adminTokens.has(token)) return reply.code(401).send({status: "ko", error: "unauthorized"});
}

export default async function adminRoutes(app: FastifyInstance) {
    // Check if user is an admin
    app.get("/admin", {preHandler: requireAdmin}, async (req, reply) => {
        return reply.code(200).send({status: "ok", message: "isadmin"});
    });

    // Create a room
    app.post("/admin/room/create", {
        preHandler: requireAdmin,
        config: { rateLimit: { max: 5, timeWindow: "1 minute" } }
    }, async (req, reply) => {
        // Generate room ID
        const uid : string = randomUUID();
        const isCreated : boolean = createRoom(uid);
        if (!isCreated) return reply.code(409).send({status: "ko", error: "Game is already running"});
        
        return reply.code(201).send({status: "ok", message: uid})
    });
}