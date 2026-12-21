import { store, queryClient } from '../store';
import { loggedOut } from '../store/authSlice';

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

export async function upload(form: FormData) {
  const res = await fetch(`${import.meta.env.VITE_API_URL}/documents`, { method: 'POST', body: form,
    headers: { Authorization: `Bearer ${store.getState().auth.session?.token}` } });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || res.statusText);
}
