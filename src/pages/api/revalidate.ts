import type { APIRoute } from 'astro';
import { purgeCache } from '@netlify/functions';

export const prerender = false;

const MAX_TAGS = 20;
const MAX_TAG_LENGTH = 256;
const TAG_PATTERN = /^[a-zA-Z0-9/_-]+$/;

export const POST: APIRoute = async ({ request }) => {
    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return new Response(JSON.stringify({ error: 'Invalid JSON body' }), { status: 400 });
    }

    if (typeof body !== 'object' || body === null || Array.isArray(body)) {
        return new Response(JSON.stringify({ error: 'Request body must be a JSON object' }), { status: 400 });
    }

    const { tags } = body as Record<string, unknown>;
    if (!Array.isArray(tags)) {
        return new Response(JSON.stringify({ error: 'Expected "tags" to be an array of strings' }), { status: 400 });
    }

    if (tags.length === 0 || tags.length > MAX_TAGS) {
        return new Response(JSON.stringify({ error: `"tags" must contain between 1 and ${MAX_TAGS} entries` }), { status: 400 });
    }

    for (const tag of tags) {
        if (typeof tag !== 'string' || tag.length === 0 || tag.length > MAX_TAG_LENGTH || !TAG_PATTERN.test(tag)) {
            return new Response(JSON.stringify({ error: 'Each tag must be a non-empty alphanumeric string (hyphens, underscores, slashes allowed)' }), { status: 400 });
        }
    }

    await purgeCache({ tags: tags as string[] });
    return new Response(
        JSON.stringify({
            invalidated: tags
        })
    );
};
