import type { FastifyInstance } from "fastify";
import defaultRoute from "./default.ts";
import healthcheckRoute from "./health.ts";

export default async function routes(app: FastifyInstance) {
    await app.register(defaultRoute);
    await app.register(healthcheckRoute);
}