import type { APIRoute } from 'astro';
import { purgeCache } from '@netlify/functions';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
    let body;
    try {
        body = await request.json();
    } catch {
        return new Response(JSON.stringify({ error: 'Invalid JSON in request body' }), {
            status: 400,
            headers: { 'Content-Type': 'application/json' }
        });
    }

    const { tags } = body;
    if (!Array.isArray(tags)) {
        return new Response(
            JSON.stringify({
                error: `Expected tags attribute with array of strings in the body, got ${typeof tags}`
            }),
            { status: 400, headers: { 'Content-Type': 'application/json' } }
        );
    }

    try {
        await purgeCache({ tags });
        return new Response(JSON.stringify({ invalidated: tags }), {
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (error) {
        console.error('Failed to purge cache:', error);
        return new Response(JSON.stringify({ error: 'Failed to purge cache' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
};
