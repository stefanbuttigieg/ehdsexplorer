import { supabase } from '@/integrations/supabase/client';

class ServiceError extends Error {
  context?: Response;
}

/** Preserves the old invoke result contract while calling the co-deployed service. */
export async function invokeService<T = any>(name: string, options?: { body?: unknown; headers?: Record<string, string>; method?: string }) {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    const headers = new Headers(options?.headers);
    if (session?.access_token && !headers.has('Authorization')) headers.set('Authorization', `Bearer ${session.access_token}`);
    const body = options?.body;
    const isNativeBody = body instanceof FormData || body instanceof Blob || body instanceof ArrayBuffer || typeof body === 'string';
    if (!isNativeBody) headers.set('Content-Type', 'application/json');
    const response = await fetch(`/api/services/${encodeURIComponent(name)}`, {
      method: options?.method ?? 'POST', headers,
      ...(body !== undefined ? { body: isNativeBody ? body : JSON.stringify(body) } : {}),
    });
    if (!response.ok) {
      const error = new ServiceError(`Service request failed (${response.status})`);
      error.context = response;
      return { data: null as T | null, error };
    }
    const type = response.headers.get('Content-Type') ?? '';
    const data: T = type.includes('application/json') ? await response.json() : type.includes('audio/') ? await response.blob() : await response.text();
    return { data, error: null };
  } catch (error) { return { data: null as T | null, error: error instanceof ServiceError ? error : new ServiceError(error instanceof Error ? error.message : 'Service request failed') }; }
}
