import type { FastifyInstance } from "fastify";
import { checkRoomID } from "../../rooms/singleRoom.ts";

export default async function roomRoutes(app: FastifyInstance) {
    app.get("/room/:roomId", async (req, reply) => {
        const { roomId } = req.params as { roomId: string };
        if (checkRoomID(roomId)) return {status: "ok", message: roomId}

        return reply.code(404).send({status: "ko", error: "Not found"});
    });
}