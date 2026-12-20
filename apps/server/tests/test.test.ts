import type { FastifyInstance } from "fastify";
import { describe, it, expect, afterAll, beforeAll, } from 'vitest';
import { buildApp } from "../src/app.ts";


describe('FastifyInstance', () => {
    let app : FastifyInstance;

    beforeAll(async () => {
        app = await buildApp(false);
    });

    // Joker can be played on any slot
    it('healthCheck', async () => {
        const response = await app.inject({method: "GET", url: "/health" });
        expect(response.statusCode).toBe(200);
        expect(response.json()).toEqual({ status: "ok" });
    });

    afterAll(async () => {
        await app.close();
    });
});
