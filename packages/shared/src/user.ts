import type { Card } from "./cards.ts";

// User both has an UserID and a name to be displayed for everyone
export type UserID = number;
export type DisplayName = string;
export interface User { userId: UserID; displayName : DisplayName }

// In Portau, players have 4 cards and cant have any less : the deck refills player hand at every end of turn
export const HAND_SIZE = 4;
export type Hand = readonly [Card, Card, Card, Card] | null;

// For now, spectator is just a basic user
export type Spectator = User;
// A player is a user with a hand + a score
export type Player = User & { hand: Hand; score: number; isConnected: boolean };
