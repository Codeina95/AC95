import { describe, it, expect, vi, beforeEach } from 'vitest';

const mockGet = vi.fn();
vi.mock('@netlify/blobs', () => ({
    getStore: () => ({
        get: mockGet
    })
}));

import { GET } from '../../src/pages/api/blob';

describe('api/blob GET', () => {
    beforeEach(() => {
        mockGet.mockReset();
    });

    function createContext(searchParams: Record<string, string> = {}) {
        const url = new URL('http://localhost/api/blob');
        for (const [key, value] of Object.entries(searchParams)) {
            url.searchParams.set(key, value);
        }
        return { url } as any;
    }

    it('returns 400 when key parameter is missing', async () => {
        const context = createContext();
        const response = await GET(context);

        expect(response.status).toBe(400);
        const text = await response.text();
        expect(text).toBe('Bad Request');
    });

    it('returns blob data when key exists', async () => {
        const blobData = { name: 'test-blob', size: 512, edges: 5 };
        mockGet.mockResolvedValue(blobData);

        const context = createContext({ key: 'test-key' });
        const response = await GET(context);

        expect(response.status).toBe(200);
        expect(mockGet).toHaveBeenCalledWith('test-key', { type: 'json' });

        const data = await response.json();
        expect(data.blob).toEqual(blobData);
    });

    it('returns null blob when key does not exist', async () => {
        mockGet.mockResolvedValue(null);

        const context = createContext({ key: 'nonexistent' });
        const response = await GET(context);

        expect(response.status).toBe(200);
        const data = await response.json();
        expect(data.blob).toBeNull();
    });
});
