import { describe, it, expect, vi, beforeEach } from 'vitest';

const mockSetJSON = vi.fn();
const mockList = vi.fn();
vi.mock('@netlify/blobs', () => ({
    getStore: () => ({
        setJSON: mockSetJSON,
        list: mockList
    })
}));

vi.mock('../../src/utils', async (importOriginal) => {
    const actual = await importOriginal<typeof import('../../src/utils')>();
    return {
        ...actual,
        uploadDisabled: false
    };
});

import { POST, GET } from '../../src/pages/api/blobs';

describe('api/blobs POST', () => {
    beforeEach(() => {
        mockSetJSON.mockReset();
        mockSetJSON.mockResolvedValue(undefined);
    });

    function createPostContext(body: any) {
        return {
            request: new Request('http://localhost/api/blobs', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            })
        } as any;
    }

    it('stores blob parameters and returns success message', async () => {
        const parameters = { name: 'cool-blob-123', size: 512, edges: 5 };
        const context = createPostContext(parameters);
        const response = await POST(context);

        expect(response.status).toBe(200);
        expect(mockSetJSON).toHaveBeenCalledWith('cool-blob-123', parameters);

        const data = await response.json();
        expect(data.message).toBe('Stored shape "cool-blob-123"');
    });

    it('uses the name field as the key', async () => {
        const parameters = { name: 'my-shape', size: 256, edges: 10 };
        const context = createPostContext(parameters);
        await POST(context);

        expect(mockSetJSON).toHaveBeenCalledWith('my-shape', parameters);
    });
});

describe('api/blobs GET', () => {
    beforeEach(() => {
        mockList.mockReset();
    });

    function createGetContext() {
        return {
            request: new Request('http://localhost/api/blobs', {
                method: 'GET',
                headers: { 'Content-Type': 'application/json' }
            })
        } as any;
    }

    it('returns list of blob keys', async () => {
        mockList.mockResolvedValue({
            blobs: [{ key: 'blob-1' }, { key: 'blob-2' }, { key: 'blob-3' }]
        });

        const context = createGetContext();
        const response = await GET(context);

        expect(response.status).toBe(200);
        const data = await response.json();
        expect(data.keys).toEqual(['blob-1', 'blob-2', 'blob-3']);
    });

    it('returns empty keys array when no blobs exist', async () => {
        mockList.mockResolvedValue({ blobs: [] });

        const context = createGetContext();
        const response = await GET(context);

        expect(response.status).toBe(200);
        const data = await response.json();
        expect(data.keys).toEqual([]);
    });

    it('returns empty keys with error message on failure', async () => {
        mockList.mockRejectedValue(new Error('Store unavailable'));

        const context = createGetContext();
        const response = await GET(context);

        expect(response.status).toBe(200);
        const data = await response.json();
        expect(data.keys).toEqual([]);
        expect(data.error).toBe('Failed listing blobs');
    });
});
