import type { FastifyInstance } from "fastify";

export default async function defaultRoute(app: FastifyInstance) {
    app.get("/", async () => { return { message: "Hello webtau" }; });
}