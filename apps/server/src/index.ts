import Fastify from "fastify";
import websocket from "@fastify/websocket";
import rateLimit from "@fastify/rate-limit";
import helmet from "@fastify/helmet";

import dotenv from "dotenv";
dotenv.config({ path: ".env" });

// Import routes after dotenv
const routes = (await import("./http/routes/index.ts")).default;
const app = Fastify({bodyLimit: 1024 * 1024, logger: {
    level: process.env.NODE_ENV === "production" ? "info" : "debug",
    redact: {
        paths: ["req.headers.authorization", "req.headers.cookie", "req.headers['x-api-key']"],
        censor: "[REDACTED]"
    },
}});

// Security headers
await app.register(helmet);

// Rate limiting
await app.register(rateLimit, {
    global: true,
    max: 100,
    timeWindow: "1 minute",
    errorResponseBuilder: (_req, context) => ({
        status: "ko",
        error: "rate_limit_exceeded",
        retryAfter: context.after
    })
});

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