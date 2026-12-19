import { describe, it, expect, } from 'vitest';
import type { Rng } from '@webtau/shared';
import { seed, randomInt } from '../src/rng';

// constants
const LENGTH_ARRAY_TEST = 20;
const MIN_RANDOM = 1;
const MAX_RANDOM = 100;

describe('seed (mulberry32)', () => {
    const rngA : Rng = seed(1);
    const rngB : Rng = seed(1);
    const rngC : Rng = seed(2);
    const arrayA : Array<number> = Array.from({ length: LENGTH_ARRAY_TEST }, () => rngA());
    const arrayB : Array<number> = Array.from({ length: LENGTH_ARRAY_TEST }, () => rngB());
    const arrayC : Array<number> = Array.from({ length: LENGTH_ARRAY_TEST }, () => rngC());
    const arrayD : Array<number> = [
        0.6270739405881613, 0.002735721180215478, 0.5274470399599522, 0.9810509674716741, 0.9683778982143849, 0.281103502959013,0.6128388606011868, 0.7207431411370635, 0.425796952098608, 0.9948229456786066,
        0.45527112716808915, 0.48878831742331386, 0.13893358339555562, 0.40374476509168744, 0.24752389639616013, 0.15449313493445516, 0.48914389545097947, 0.0673698834143579, 0.3946193160954863, 0.7671080259606242
    ]
    it('same seed = same sequence', () => {
        expect(arrayA).toEqual(arrayB);
    });
    it('diff seed = diff sequence', () => {
        expect(arrayA).not.toEqual(arrayC);
    });
    it('rng stays constant, algo didnt change', () => {
        expect(arrayA).toEqual(arrayD);
    });
});

describe('randomInt', () => {
    const rngA : Rng = seed(1);
    const rngB : Rng = seed(1);
    const rngC : Rng = seed(2);
    const arrayA : Array<number> = Array.from({ length: LENGTH_ARRAY_TEST }, () => randomInt(rngA, MIN_RANDOM, MAX_RANDOM));
    const arrayB : Array<number> = Array.from({ length: LENGTH_ARRAY_TEST }, () => randomInt(rngB, MIN_RANDOM, MAX_RANDOM));
    const arrayC : Array<number> = Array.from({ length: LENGTH_ARRAY_TEST }, () => randomInt(rngC, MIN_RANDOM, MAX_RANDOM));
    const arrayD : Array<number> = [63,  1,  53, 99, 97, 29, 62, 73, 43, 100, 46, 49, 14, 41, 25, 16,  49,  7, 40, 77];

    it('same seed = same sequence', () => {
        expect(arrayA).toEqual(arrayB);
    });
    it('diff seed = diff sequence', () => {
        expect(arrayA).not.toEqual(arrayC);
    });
    it('rng stays constant', () => {
        expect(arrayA).toEqual(arrayD);
    });
    it('returns MIN when MIN === MAX', () => {
        const arrayE : Array<number> = Array.from({ length: LENGTH_ARRAY_TEST }, () => randomInt(rngA, MIN_RANDOM, MIN_RANDOM));
        const arrayF : Array<number> = Array(LENGTH_ARRAY_TEST).fill(MIN_RANDOM);
        expect(arrayE).toEqual(arrayF);
    });
});