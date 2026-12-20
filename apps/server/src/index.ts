import Fastify from "fastify";
import websocket from "@fastify/websocket";

import dotenv from "dotenv";
dotenv.config({ path: ".env" });

// Import routes after dotenv
const routes = (await import("./http/routes/index.ts")).default;

const app = Fastify({logger: true});
await app.register(websocket);
await app.register(routes);

app.setNotFoundHandler(async (_req, reply) => {
    reply.code(404).send({ error: "not_found" });
});

const start = async () => {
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