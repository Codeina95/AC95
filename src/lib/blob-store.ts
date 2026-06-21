/**
 * Shared blob store access.
 */
import { getStore } from '@netlify/blobs';

const STORE_NAME = 'shapes';

export function getShapesStore(options?: { consistency?: 'strong' | 'eventual' }) {
    if (options?.consistency) {
        return getStore({ name: STORE_NAME, consistency: options.consistency });
    }
    return getStore(STORE_NAME);
}
