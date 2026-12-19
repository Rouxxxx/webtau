import type { FastifyInstance } from "fastify";
import defaultRoute from "./default.ts";
import healthcheckRoute from "./health.ts";
import adminRoutes from "./admin.ts";
import roomRoutes from "./room.ts";

export default async function routes(app: FastifyInstance) {
    await app.register(defaultRoute);
    await app.register(healthcheckRoute);
    await app.register(adminRoutes);
    await app.register(roomRoutes);
}