import type { APIRoute } from 'astro';
import { getShapesStore } from '../../lib/blob-store';
import { jsonResponse, errorResponse } from '../../lib/api-helpers';

export const prerender = false;

export const GET: APIRoute = async (context) => {
    const urlParams = new URL(context.url);
    const key = urlParams.searchParams.get('key');
    if (!key) {
        return errorResponse('Bad Request');
    }

    const blobStore = getShapesStore();
    const blob = await blobStore.get(key, { type: 'json' });
    return jsonResponse({ blob });
};
