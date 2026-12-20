import Fastify, { type FastifyInstance } from "fastify";
import websocket from "@fastify/websocket";
import rateLimit from "@fastify/rate-limit";
import helmet from "@fastify/helmet";

export async function buildApp(isLogging: boolean = true) : Promise<FastifyInstance> {
    // Import routes after dotenv
    const routes = (await import("./http/routes/index.ts")).default;

    const logger : boolean | object = (!isLogging) ? false : {
        level: process.env.NODE_ENV === "production" ? "info" : "debug",
        redact: {
            paths: ["req.headers.authorization", "req.headers.cookie", "req.headers['x-api-key']"],
            censor: "[REDACTED]"
        },
    }
    const app = Fastify({bodyLimit: 1024 * 1024, logger: logger,});

    // Security headers
    await app.register(helmet);

    // Rate limiting
    await app.register(rateLimit, {
        global: true,
        max: process.env.NODE_ENV === "test" ? 10000 : 100,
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
    return app;
}