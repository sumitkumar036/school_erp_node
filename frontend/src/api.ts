import { useQuery } from '@tanstack/react-query';
import { store, useApp, queryClient } from './store';
import { loggedOut } from './authSlice';

export async function api<T>(path: string, body?: unknown, blob = false): Promise<T> {
  const token = store.getState().auth.session?.token;
  const res = await fetch(import.meta.env.VITE_API_URL + path, {
    method: body ? 'POST' : 'GET',
    headers: { ...(token && { Authorization: `Bearer ${token}` }), ...(body ? { 'Content-Type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined
  });
  if (res.status === 401 && token) { store.dispatch(loggedOut()); queryClient.clear(); }
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || res.statusText);
  return (blob ? res.blob() : res.json()) as Promise<T>;
}
// Every key is scoped by school and ward so cached data never crosses between them.
export function useScopedKey(...rest: unknown[]) {
  const s = useApp(x => x.auth.session);
  return ['school', s?.schoolId, 'ward', s?.activeWardId, ...rest];
}
export function useGet<T>(path: string) {
  return useQuery({ queryKey: useScopedKey(path), queryFn: () => api<T>(path) });
}
export function usePdf(id: string) {
  return useQuery({ queryKey: useScopedKey('pdf', id), queryFn: () => api<Blob>(`/documents/${id}/stream`, undefined, true), gcTime: 0, staleTime: Infinity });
}
