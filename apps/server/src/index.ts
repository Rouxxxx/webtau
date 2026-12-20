import type { FastifyInstance } from "fastify";

import dotenv from "dotenv";
import { buildApp } from "./app.ts";
dotenv.config({ path: ".env" });

const start = async () => {
    const app : FastifyInstance = await buildApp();
    try {
        await app.listen({
            port: 3001,
            host: "0.0.0.0"
        });
    } catch (error) {
        app.log.error(error);
        process.exit(1);
    }
};

start();