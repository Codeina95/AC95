import { describe, it, expect, vi, beforeEach } from 'vitest';
import { randomInt, uniqueName, generateBlob, cacheHeaders, getNetlifyContext } from '../src/utils';

describe('randomInt', () => {
    it('returns an integer within the specified range', () => {
        for (let i = 0; i < 100; i++) {
            const result = randomInt(1, 10);
            expect(result).toBeGreaterThanOrEqual(1);
            expect(result).toBeLessThanOrEqual(10);
            expect(Number.isInteger(result)).toBe(true);
        }
    });

    it('returns the same value when min equals max', () => {
        expect(randomInt(5, 5)).toBe(5);
    });

    it('handles negative ranges', () => {
        for (let i = 0; i < 50; i++) {
            const result = randomInt(-10, -1);
            expect(result).toBeGreaterThanOrEqual(-10);
            expect(result).toBeLessThanOrEqual(-1);
        }
    });

    it('handles zero in range', () => {
        for (let i = 0; i < 50; i++) {
            const result = randomInt(-5, 5);
            expect(result).toBeGreaterThanOrEqual(-5);
            expect(result).toBeLessThanOrEqual(5);
        }
    });
});

describe('uniqueName', () => {
    it('returns a string', () => {
        const name = uniqueName();
        expect(typeof name).toBe('string');
    });

    it('follows the pattern: adjective-animal-number', () => {
        const name = uniqueName();
        const parts = name.split('-');
        expect(parts.length).toBe(3);
        // Last part should be a number between 100 and 999
        const num = parseInt(parts[2], 10);
        expect(num).toBeGreaterThanOrEqual(100);
        expect(num).toBeLessThanOrEqual(999);
    });

    it('generates different names on subsequent calls', () => {
        const names = new Set(Array.from({ length: 20 }, () => uniqueName()));
        // With randomness, we expect most names to be unique
        expect(names.size).toBeGreaterThan(1);
    });
});

describe('generateBlob', () => {
    it('returns an object with svgPath and parameters', () => {
        const result = generateBlob();
        expect(result).toHaveProperty('svgPath');
        expect(result).toHaveProperty('parameters');
        expect(typeof result.svgPath).toBe('string');
    });

    it('parameters contain expected fields', () => {
        const result = generateBlob();
        const { parameters } = result;
        expect(parameters).toHaveProperty('seed');
        expect(parameters).toHaveProperty('size');
        expect(parameters).toHaveProperty('edges');
        expect(parameters).toHaveProperty('growth');
        expect(parameters).toHaveProperty('name');
        expect(parameters).toHaveProperty('colors');
    });

    it('uses default size of 512', () => {
        const result = generateBlob();
        expect(result.parameters.size).toBe(512);
    });

    it('generates edges between 3 and 20', () => {
        for (let i = 0; i < 20; i++) {
            const result = generateBlob();
            expect(result.parameters.edges).toBeGreaterThanOrEqual(3);
            expect(result.parameters.edges).toBeLessThanOrEqual(20);
        }
    });

    it('generates growth between 2 and 9', () => {
        for (let i = 0; i < 20; i++) {
            const result = generateBlob();
            expect(result.parameters.growth).toBeGreaterThanOrEqual(2);
            expect(result.parameters.growth).toBeLessThanOrEqual(9);
        }
    });

    it('colors is an array of two strings', () => {
        const result = generateBlob();
        expect(Array.isArray(result.parameters.colors)).toBe(true);
        expect(result.parameters.colors).toHaveLength(2);
        expect(typeof result.parameters.colors[0]).toBe('string');
        expect(typeof result.parameters.colors[1]).toBe('string');
    });

    it('accepts custom parameters that override defaults', () => {
        const customParams = { size: 256, edges: 5, growth: 3 };
        const result = generateBlob(customParams);
        expect(result.parameters.size).toBe(256);
        expect(result.parameters.edges).toBe(5);
        expect(result.parameters.growth).toBe(3);
    });

    it('preserves seed in output parameters', () => {
        const result = generateBlob({ seed: 42 });
        expect(result.parameters.seed).toBeDefined();
    });

    it('generates a valid SVG path string', () => {
        const result = generateBlob();
        expect(result.svgPath).toMatch(/^M/);
    });
});

describe('cacheHeaders', () => {
    it('returns default headers with 365 day max-age', () => {
        const headers = cacheHeaders();
        expect(headers['Cache-Control']).toBe('public, max-age=0, must-revalidate');
        expect(headers['Netlify-CDN-Cache-Control']).toBe(
            `public, max-age=${365 * 86400}, must-revalidate`
        );
    });

    it('uses custom maxAgeDays for CDN header', () => {
        const headers = cacheHeaders(7);
        expect(headers['Netlify-CDN-Cache-Control']).toBe(
            `public, max-age=${7 * 86400}, must-revalidate`
        );
    });

    it('does not include Cache-Tag header when no tags provided', () => {
        const headers = cacheHeaders();
        expect(headers['Cache-Tag']).toBeUndefined();
    });

    it('does not include Cache-Tag header when empty tags array provided', () => {
        const headers = cacheHeaders(365, []);
        expect(headers['Cache-Tag']).toBeUndefined();
    });

    it('includes Cache-Tag header with comma-separated tags', () => {
        const headers = cacheHeaders(365, ['tag1', 'tag2', 'tag3']);
        expect(headers['Cache-Tag']).toBe('tag1,tag2,tag3');
    });

    it('includes Cache-Tag header with single tag', () => {
        const headers = cacheHeaders(365, ['my-tag']);
        expect(headers['Cache-Tag']).toBe('my-tag');
    });
});

describe('getNetlifyContext', () => {
    beforeEach(() => {
        delete process.env.CONTEXT;
    });

    it('returns the CONTEXT environment variable', () => {
        process.env.CONTEXT = 'production';
        expect(getNetlifyContext()).toBe('production');
    });

    it('returns undefined when CONTEXT is not set', () => {
        expect(getNetlifyContext()).toBeUndefined();
    });
});
