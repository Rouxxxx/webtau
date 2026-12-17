// Card ranks are similar as any card-game
// 1 - 10 , J , Q , K
// To this we add jokers, rank-less
export const RANKS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13] as const;
export type Rank = typeof RANKS[number];

export type Card = { readonly suit: Suit; readonly rank: Rank } | { readonly suit: Suit };

// Suits in portau are suns, moons, blooms, cores
export const SUITS = ["suns", "moons", "blooms", "cores"] as const;
export type Suit = (typeof SUITS)[number];

// Slot defines a board card
// Either there's a card, or nothing
export type Slot = Card | null;

// How to award player pointd
export const bonusExactMiddle : number = 7;
export const bonusUnequal : number = 4;
export const bonusDefault : number = 2;