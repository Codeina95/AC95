/**
 * Shared client-side fetch utilities for API calls.
 */

export async function fetchJson<T>(url: string, options?: RequestInit): Promise<T> {
    const response = await fetch(url, {
        headers: { 'Content-Type': 'application/json' },
        ...options
    });
    return response.json() as Promise<T>;
}

export async function postJson<T>(url: string, body: unknown): Promise<T> {
    return fetchJson<T>(url, {
        method: 'POST',
        body: JSON.stringify(body)
    });
}
