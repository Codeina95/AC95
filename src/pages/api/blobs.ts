import type { APIRoute } from 'astro';
import { getShapesStore } from '../../lib/blob-store';
import { jsonResponse } from '../../lib/api-helpers';
import { uploadDisabled } from '../../utils';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
    if (uploadDisabled) throw new Error('Sorry, uploads are disabled');

    const parameters = await request.json();
    const blobStore = getShapesStore();
    const key = parameters.name;
    await blobStore.setJSON(key, parameters);
    return jsonResponse({ message: `Stored shape "${key}"` });
};

export const GET: APIRoute = async ({ request }) => {
    try {
        const blobStore = getShapesStore({ consistency: 'strong' });
        const data = await blobStore.list();
        const keys = data.blobs.map(({ key }) => key);
        return jsonResponse({ keys });
    } catch (e) {
        console.error(e);
        return jsonResponse({ keys: [], error: 'Failed listing blobs' });
    }
};
