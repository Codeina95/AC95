import type { APIRoute } from 'astro';
import { purgeCache } from '@netlify/functions';
import { jsonResponse, errorResponse } from '../../lib/api-helpers';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
    const { tags } = await request.json();

    if (!Array.isArray(tags)) {
        return errorResponse(`Bad Request: expected tags attribute with array of strings in the body, got ${typeof tags}`);
    }

    await purgeCache({ tags });
    return jsonResponse({ invalidated: tags });
};
