import type { APIRoute } from 'astro';
import { getStore } from '@netlify/blobs';

export const prerender = false;

const MAX_KEY_LENGTH = 128;
const KEY_PATTERN = /^[a-zA-Z0-9][a-zA-Z0-9_-]*$/;

export const GET: APIRoute = async (context) => {
    const urlParams = new URL(context.url);
    const key = urlParams.searchParams.get('key');
    if (!key || key.length > MAX_KEY_LENGTH || !KEY_PATTERN.test(key)) {
        return new Response(JSON.stringify({ error: 'Invalid or missing key parameter' }), { status: 400 });
    }

    const blobStore = getStore('shapes');
    const blob = await blobStore.get(key, { type: 'json' });
    if (!blob) {
        return new Response(JSON.stringify({ error: 'Not found' }), { status: 404 });
    }
    return new Response(
        JSON.stringify({
            blob
        })
    );
};
