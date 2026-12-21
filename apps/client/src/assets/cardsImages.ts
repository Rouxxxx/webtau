import { RANKS, SUITS } from "@webtau/shared";


export const cardImages = {
    // suited cards
    ...Object.fromEntries(
        SUITS.flatMap(suit => RANKS.map(rank => [
            `${suit[0]}${rank}`,
            `/cards/${suit[0]}${rank}.png`,
        ]))
    ),
    // jokers
    ...Object.fromEntries(
    SUITS.map(suit => [
        suit[0],
        `/cards/${suit[0]}.png`,
    ])
),
} as const;