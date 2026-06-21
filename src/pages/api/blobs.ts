import type { APIRoute } from 'astro';
import { getStore } from '@netlify/blobs';
import { uploadDisabled } from '../../utils';

export const prerender = false;

const MAX_BLOB_NAME_LENGTH = 128;
const BLOB_NAME_PATTERN = /^[a-zA-Z0-9][a-zA-Z0-9_-]*$/;

function isValidColor(color: unknown): boolean {
    return typeof color === 'string' && /^#[0-9A-Fa-f]{6}$/.test(color);
}

function validateBlobParameters(params: unknown): string | null {
    if (typeof params !== 'object' || params === null || Array.isArray(params)) {
        return 'Request body must be a JSON object';
    }

    const p = params as Record<string, unknown>;

    if (typeof p.name !== 'string' || p.name.length === 0) {
        return 'Missing or invalid "name" field';
    }
    if (p.name.length > MAX_BLOB_NAME_LENGTH) {
        return `"name" must be at most ${MAX_BLOB_NAME_LENGTH} characters`;
    }
    if (!BLOB_NAME_PATTERN.test(p.name)) {
        return '"name" must start with an alphanumeric character and contain only alphanumeric characters, hyphens, or underscores';
    }
    if (typeof p.seed !== 'number' || !Number.isFinite(p.seed)) {
        return '"seed" must be a finite number';
    }
    if (typeof p.size !== 'number' || !Number.isInteger(p.size) || p.size < 1 || p.size > 4096) {
        return '"size" must be an integer between 1 and 4096';
    }
    if (typeof p.edges !== 'number' || !Number.isInteger(p.edges) || p.edges < 3 || p.edges > 20) {
        return '"edges" must be an integer between 3 and 20';
    }
    if (typeof p.growth !== 'number' || !Number.isInteger(p.growth) || p.growth < 2 || p.growth > 9) {
        return '"growth" must be an integer between 2 and 9';
    }
    if (!Array.isArray(p.colors) || p.colors.length !== 2 || !p.colors.every(isValidColor)) {
        return '"colors" must be an array of exactly 2 hex color strings (e.g. "#FF0000")';
    }

    return null;
}

export const POST: APIRoute = async ({ request }) => {
    if (uploadDisabled) {
        return new Response(JSON.stringify({ error: 'Uploads are disabled' }), { status: 403 });
    }

    let parameters: unknown;
    try {
        parameters = await request.json();
    } catch {
        return new Response(JSON.stringify({ error: 'Invalid JSON body' }), { status: 400 });
    }

    const validationError = validateBlobParameters(parameters);
    if (validationError) {
        return new Response(JSON.stringify({ error: validationError }), { status: 400 });
    }

    const p = parameters as Record<string, unknown>;
    const sanitized = {
        name: p.name,
        seed: p.seed,
        size: p.size,
        edges: p.edges,
        growth: p.growth,
        colors: p.colors
    };

    const blobStore = getStore('shapes');
    await blobStore.setJSON(sanitized.name as string, sanitized);
    return new Response(
        JSON.stringify({
            message: `Stored shape "${sanitized.name}"`
        })
    );
};

export const GET: APIRoute = async () => {
    try {
        const blobStore = getStore({ name: 'shapes', consistency: 'strong' });
        const data = await blobStore.list();
        const keys = data.blobs.map(({ key }) => key);
        return new Response(
            JSON.stringify({
                keys
            })
        );
    } catch {
        return new Response(
            JSON.stringify({
                keys: [],
                error: 'Failed listing blobs'
            }),
            { status: 500 }
        );
    }
};
