import type { FastifyInstance } from "fastify";

export default async function healthcheckRoute(app: FastifyInstance) {
    app.get("/health", async () => ({ status: "ok" }));
}