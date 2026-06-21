import type { APIRoute } from 'astro';
import { getStore } from '@netlify/blobs';
import { uploadDisabled } from '../../utils';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
    if (uploadDisabled) {
        return new Response(JSON.stringify({ error: 'Uploads are disabled' }), {
            status: 403,
            headers: { 'Content-Type': 'application/json' }
        });
    }

    let parameters;
    try {
        parameters = await request.json();
    } catch {
        return new Response(JSON.stringify({ error: 'Invalid JSON in request body' }), {
            status: 400,
            headers: { 'Content-Type': 'application/json' }
        });
    }

    const key = parameters.name;
    if (!key || typeof key !== 'string') {
        return new Response(JSON.stringify({ error: 'Missing or invalid "name" in request body' }), {
            status: 400,
            headers: { 'Content-Type': 'application/json' }
        });
    }

    try {
        const blobStore = getStore('shapes');
        await blobStore.setJSON(key, parameters);
        return new Response(JSON.stringify({ message: `Stored shape "${key}"` }), {
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (error) {
        console.error(`Failed to store shape "${key}":`, error);
        return new Response(JSON.stringify({ error: 'Failed to store shape' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
};

export const GET: APIRoute = async () => {
    try {
        const blobStore = getStore({ name: 'shapes', consistency: 'strong' });
        const data = await blobStore.list();
        const keys = data.blobs.map(({ key }) => key);
        return new Response(JSON.stringify({ keys }), {
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (error) {
        console.error('Failed to list blobs:', error);
        return new Response(JSON.stringify({ error: 'Failed to list blobs' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
};
