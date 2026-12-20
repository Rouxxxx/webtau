import type { FastifyInstance } from "fastify";
import { describe, it, expect, afterAll, beforeAll, } from 'vitest';
import dotenv from "dotenv";
dotenv.config({ path: ".env" });
import { buildApp } from "../src/app.ts";
import { AddressInfo } from "ws";
import WebSocket from "ws";
import { ServerMessage } from "@webtau/shared";

describe('defaults', () => {
    let app : FastifyInstance;
    beforeAll(async () => { app = await buildApp(false); });
    afterAll(async () => { await app.close(); });

    // / endpoint
    it('GET /api', async () => {
        const response = await app.inject({method: "GET", url: "/api" });
        expect(response.statusCode).toBe(200);
        expect(response.json()).toEqual({ message: "Hello webtau" });
    });

    // Healthcheck
    it('GET /health', async () => {
        const response = await app.inject({method: "GET", url: "/api/health" });
        expect(response.statusCode).toBe(200);
        expect(response.json()).toEqual({ status: "ok" });
    });

    afterAll(async () => {
        await app.close();
    });
});

describe('admin', () => {
    let app : FastifyInstance;
    beforeAll(async () => { app = await buildApp(false); });
    afterAll(async () => { await app.close(); });

    it('GET /admin authenticated', async () => {
        const response = await app.inject({method: "GET", url: "/api/admin", headers: {authorization: `Bearer ${process.env.TEST_ADMIN_TOKEN}`} });
        expect(response.statusCode).toBe(200);
        expect(response.json()).toEqual({status: "ok", message: "isadmin"});
    });
    it('GET /admin unauthenticated', async () => {
        const response = await app.inject({method: "GET", url: "/api/admin" });
        expect(response.statusCode).toBe(401);
        expect(response.json()).toEqual({status: "ko", error: "unauthorized"});
    });


    it('POST /admin/room/create authenticated', async () => {
        const response = await app.inject({method: "POST", url: "/api/admin/room/create", headers: {authorization: `Bearer ${process.env.TEST_ADMIN_TOKEN}`} });
        expect(response.statusCode).toBe(201);

        const uid: string = response.json().message;
        expect(response.json()).toEqual({status: "ok", message: uid});
    });
    it('POST /admin/room/create unauthenticated', async () => {
        const response = await app.inject({method: "POST", url: "/api/admin/room/create" });
        expect(response.statusCode).toBe(401);
        expect(response.json()).toEqual({status: "ko", error: "unauthorized"});
    });
    
});

describe('rooms', () => {
    let app : FastifyInstance;
    beforeAll(async () => { app = await buildApp(false); });
    afterAll(async () => { await app.close(); });

    it('GET /room not exist', async () => {
        const response = await app.inject({method: "GET", url: "/api/room/toto" });
        expect(response.statusCode).toBe(404);
        expect(response.json()).toEqual({status: "ko", error: "Not found"});
    });
    it('GET /room exist', async () => {
        const createResponse = await app.inject({method: "POST", url: "/api/admin/room/create", headers: {authorization: `Bearer ${process.env.TEST_ADMIN_TOKEN}`} });
        expect(createResponse.statusCode).toBe(201);
        const uid: string = createResponse.json().message;
        expect(createResponse.json()).toEqual({status: "ok", message: uid});

        const response = await app.inject({method: "GET", url: `/api/room/${uid}` });
        expect(response.statusCode).toBe(200);
        expect(response.json()).toEqual({status: "ok", message: uid});
    });
});

describe('ws', () => {
    let app : FastifyInstance;
    let address : AddressInfo;

    beforeAll(async () => { 
        app = await buildApp(false);
        await app.listen({port: 0, host: "127.0.0.1"})
        address = app.server.address() as AddressInfo;
    });
    afterAll(async () => { await app.close(); });

    it('ws /ws/roomID room not exist', async () => {
        const roomAddress : string = `ws://${address.address}:${address.port}/ws/toto`
        const ws = new WebSocket(roomAddress);

        const statusCode = await new Promise<number>((resolve, reject) => {
            ws.once("open", () => {reject(new Error("Connection should have been rejected"));});
            ws.once("error", reject);
            ws.once("unexpected-response", (_request, response) => {resolve(response.statusCode!);});
        });
        expect(statusCode).toBe(404);
    });
    it('ws /ws/roomID room exist', async () => {
        const createResponse = await app.inject({method: "POST", url: "/api/admin/room/create", headers: {authorization: `Bearer ${process.env.TEST_ADMIN_TOKEN}`} });
        expect(createResponse.statusCode).toBe(201);
        const uid: string = createResponse.json().message;
        expect(createResponse.json()).toEqual({status: "ok", message: uid});

        const roomAddress : string = `ws://${address.address}:${address.port}/ws/${uid}`
        const ws = new WebSocket(roomAddress);

        await new Promise<void>((resolve, reject) => {
            ws.once("open", resolve);
            ws.once("error", reject);
        });
        expect(ws.readyState).toBe(WebSocket.OPEN);
    });

    // If reconnect, server shouldnt send a new user but keep the old one
    it('ws /ws/roomID room exist try reconnect', async () => {
        const createResponse = await app.inject({method: "POST", url: "/api/admin/room/create", headers: {authorization: `Bearer ${process.env.TEST_ADMIN_TOKEN}`} });
        expect(createResponse.statusCode).toBe(201);
        const roomUID: string = createResponse.json().message;
        expect(createResponse.json()).toEqual({status: "ok", message: roomUID});

        const roomAddress : string = `ws://${address.address}:${address.port}/ws/${roomUID}`
        const ws = new WebSocket(roomAddress);
        
        await new Promise<void>((resolve, reject) => {
            ws.once("open", resolve);
            ws.once("error", reject);
        });
        expect(ws.readyState).toBe(WebSocket.OPEN);

        // Send message and wait for response
        const responsePromise = new Promise<string>((resolve, reject) => {
            ws.once("message", (data) => resolve(data.toString()));
            ws.once("error", reject);
        });
        
        ws.send(JSON.stringify({
            "sessionToken": null,
            "clientAction": {
                "type": "hello",
                "displayName": "Player1"
            }
        }));

        let response = await responsePromise;
        let serverMessage : ServerMessage = JSON.parse(response);
        if (serverMessage.type !== "hello") throw Error(`message response not hello`);
        if (serverMessage.sessionToken == null) throw Error(`sessionToken empty`);
        const uid : string = serverMessage.uid;
        const sessionToken : string = serverMessage.sessionToken;

        ws.send(JSON.stringify({
            "sessionToken": sessionToken,
            "clientAction": {
                "type": "hello",
                "displayName": "Player1"
            }
        }));
        response = await responsePromise;
        serverMessage = JSON.parse(response);

        if (serverMessage.type !== "hello") throw Error(`message response not hello`);
        if (serverMessage.sessionToken == null) throw Error(`sessionToken empty`);

        const newUID : string = serverMessage.uid;
        const newSessionToken : string = serverMessage.sessionToken;

        expect(sessionToken).toEqual(newSessionToken);
        expect(uid).toEqual(newUID);
    });
});
