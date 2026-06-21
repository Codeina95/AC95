import type { APIRoute } from 'astro';
import { getStore } from '@netlify/blobs';

export const prerender = false;

export const GET: APIRoute = async (context) => {
    const urlParams = new URL(context.url);
    const key = urlParams.searchParams.get('key');
    if (!key) {
        return new Response(JSON.stringify({ error: 'Missing required "key" parameter' }), {
            status: 400,
            headers: { 'Content-Type': 'application/json' }
        });
    }

    try {
        const blobStore = getStore('shapes');
        const blob = await blobStore.get(key, { type: 'json' });
        if (!blob) {
            return new Response(JSON.stringify({ error: `Blob not found for key "${key}"` }), {
                status: 404,
                headers: { 'Content-Type': 'application/json' }
            });
        }
        return new Response(JSON.stringify({ blob }), {
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (error) {
        console.error(`Failed to retrieve blob for key "${key}":`, error);
        return new Response(JSON.stringify({ error: 'Failed to retrieve blob' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
};
