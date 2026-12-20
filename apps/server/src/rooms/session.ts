import type { User } from "@webtau/shared";
import { randomBytes } from "node:crypto";

const sessions = new Map<string, User>();

// Add session from map
export function createSession(uid: string, displayName: string) : string {
    const sessionToken = randomBytes(24).toString("hex")
    sessions.set(sessionToken, { userId: uid, displayName: displayName });
    return sessionToken;
}

// Fetch userUID from token
export function resolveSession(sessionToken: string | null): User | null {
    if (sessionToken === null) return null;
    const session : User | undefined = sessions.get(sessionToken);
    return (!session) ? null : session;
}
// Remove session from map
export function dropSession(sessionToken: string): void {
    sessions.delete(sessionToken);
}