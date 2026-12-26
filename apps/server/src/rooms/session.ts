import type { User } from "@webtau/shared";
import { randomBytes } from "node:crypto";
import type { WebSocket } from "ws";

// TODO : add a way to log who's admin
export type Session = { user: User; socket: WebSocket | null; isAdmin: boolean};
export type LogSession = Omit<Session, "socket"> & { sessionToken: string };
const sessions = new Map<string, Session>();

// Add session from map
export function createSession(uid: string, displayName: string, socket: WebSocket, isAdmin: boolean = false) : string {
    const sessionToken = randomBytes(24).toString("hex");
    const user : User = { userId: uid, displayName: displayName }
    sessions.set(sessionToken, { user: user, socket: socket, isAdmin: isAdmin });
    return sessionToken;
}
export function addSession(sessionToken: string, uid: string, displayName: string, isAdmin: boolean) {
    const user : User = { userId: uid, displayName: displayName }
    sessions.set(sessionToken, { user: user, socket: null, isAdmin: isAdmin });
}
export function setSessionSocket(sessionToken: string, socket: WebSocket) {
    if (sessionToken === "") return;
    const session : Session | undefined = sessions.get(sessionToken);
    if (session == null) return;
    session.socket = socket;
}

// Fetch user from socket
export function resolveSessionFromSocket(socket: WebSocket): [string, Session | null] {
    for (const [key, session] of sessions.entries()) {
        if (session.socket === socket) return [key, session];
    }

    return ["", null];
}

export function resolveSessionUserFromUserId(userId: string): Session | null {
    for (const session of sessions.values()) {
        if (session.user.userId === userId) return session;
    }
    return null;
}
// Fetch user from token
export function resolveSessionUser(sessionToken: string | null): User | null {
    if (sessionToken === null) return null;
    const session : Session | undefined = sessions.get(sessionToken);
    return (!session) ? null : session.user;
}
// Fetch session from token
export function resolveSession(sessionToken: string | null): Session | null {
    if (sessionToken === null) return null;
    const session : Session | undefined = sessions.get(sessionToken);
    return (!session) ? null : session;
}
// Remove session from map
export function dropSession(sessionToken: string): void {
    sessions.delete(sessionToken);
}
export function dropAllSessions(): void {
    sessions.clear();
}

export function getSessions(): LogSession[] {
    return Array.from(sessions.entries(), ([sessionToken, { socket, ...session }]) => ({
        sessionToken,
        ...session
    }));
}