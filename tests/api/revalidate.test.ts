import { describe, it, expect, vi, beforeEach } from 'vitest';

const mockPurgeCache = vi.fn();
vi.mock('@netlify/functions', () => ({
    purgeCache: (...args: any[]) => mockPurgeCache(...args)
}));

import { POST } from '../../src/pages/api/revalidate';

describe('api/revalidate', () => {
    beforeEach(() => {
        mockPurgeCache.mockReset();
        mockPurgeCache.mockResolvedValue(undefined);
    });

    function createRequest(body: any) {
        return {
            request: new Request('http://localhost/api/revalidate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            })
        } as any;
    }

    it('returns 400 when tags is not an array', async () => {
        const context = createRequest({ tags: 'not-an-array' });
        const response = await POST(context);

        expect(response.status).toBe(400);
        const text = await response.text();
        expect(text).toContain('Bad Request');
        expect(text).toContain('string');
    });

    it('returns 400 when tags is a number', async () => {
        const context = createRequest({ tags: 123 });
        const response = await POST(context);

        expect(response.status).toBe(400);
    });

    it('returns 400 when tags is null', async () => {
        const context = createRequest({ tags: null });
        const response = await POST(context);

        expect(response.status).toBe(400);
        const text = await response.text();
        expect(text).toContain('object');
    });

    it('calls purgeCache with valid tags and returns invalidated tags', async () => {
        const tags = ['tag1', 'tag2'];
        const context = createRequest({ tags });
        const response = await POST(context);

        expect(response.status).toBe(200);
        expect(mockPurgeCache).toHaveBeenCalledWith({ tags });

        const data = await response.json();
        expect(data.invalidated).toEqual(tags);
    });

    it('calls purgeCache with an empty array', async () => {
        const tags: string[] = [];
        const context = createRequest({ tags });
        const response = await POST(context);

        expect(response.status).toBe(200);
        expect(mockPurgeCache).toHaveBeenCalledWith({ tags: [] });

        const data = await response.json();
        expect(data.invalidated).toEqual([]);
    });

    it('calls purgeCache with a single tag', async () => {
        const tags = ['my-cache-tag'];
        const context = createRequest({ tags });
        const response = await POST(context);

        expect(response.status).toBe(200);
        expect(mockPurgeCache).toHaveBeenCalledWith({ tags });

        const data = await response.json();
        expect(data.invalidated).toEqual(['my-cache-tag']);
    });
});
