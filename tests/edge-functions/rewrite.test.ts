import { describe, it, expect } from 'vitest';
import rewrite, { config } from '../../netlify/edge-functions/rewrite.js';

describe('edge-functions/rewrite', () => {
    const baseUrl = 'https://example.com';

    function createRequest(path: string = '/edge') {
        return new Request(`${baseUrl}${path}`);
    }

    function createContext(countryCode?: string) {
        return {
            geo: countryCode ? { country: { code: countryCode } } : undefined
        };
    }

    it('redirects to /edge/australia when country code is AU', async () => {
        const request = createRequest();
        const context = createContext('AU');
        const response = await rewrite(request, context);

        expect(response).toBeInstanceOf(Response);
        expect(response.status).toBe(302);
        expect(response.headers.get('location')).toBe(`${baseUrl}/edge/australia`);
    });

    it('redirects to /edge/not-australia when country code is not AU', async () => {
        const request = createRequest();
        const context = createContext('US');
        const response = await rewrite(request, context);

        expect(response.status).toBe(302);
        expect(response.headers.get('location')).toBe(`${baseUrl}/edge/not-australia`);
    });

    it('redirects to /edge/not-australia when country code is GB', async () => {
        const request = createRequest();
        const context = createContext('GB');
        const response = await rewrite(request, context);

        expect(response.headers.get('location')).toBe(`${baseUrl}/edge/not-australia`);
    });

    it('redirects to /edge/not-australia when geo is undefined', async () => {
        const request = createRequest();
        const context = createContext();
        const response = await rewrite(request, context);

        expect(response.headers.get('location')).toBe(`${baseUrl}/edge/not-australia`);
    });

    it('redirects to /edge/not-australia when geo.country is undefined', async () => {
        const request = createRequest();
        const context = { geo: {} };
        const response = await rewrite(request, context);

        expect(response.headers.get('location')).toBe(`${baseUrl}/edge/not-australia`);
    });

    describe('config', () => {
        it('has path set to /edge', () => {
            expect(config.path).toBe('/edge');
        });
    });
});
