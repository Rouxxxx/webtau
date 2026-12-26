import type { FastifyInstance } from "fastify";

import dotenv from "dotenv";
dotenv.config({ path: ".env" });

const { buildApp } = await import("./app.ts");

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