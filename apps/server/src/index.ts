import Fastify from "fastify";
import routes from "./http/routes/index.ts";
import websocket from "@fastify/websocket";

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