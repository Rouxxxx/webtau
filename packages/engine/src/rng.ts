
import type { Rng } from '@webtau/shared';

// We use mulberry32 for simple seeded
// https://github.com/cprosche/mulberry32
// TODO : change to cryptographic randomization
export function seed(seed: number): Rng {
    return () => {
        let t = seed += 0x6D2B79F5;
        t = Math.imul(t ^ t >>> 15, t | 1);
        t ^= t + Math.imul(t ^ t >>> 7, t | 61);
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
}

// Generate a random int using our mulberry32
export function randomInt(rng: Rng, min: number, max: number): number {
    return Math.floor(rng() * (max - min + 1)) + min;
}
