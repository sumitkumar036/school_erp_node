import { useQuery } from '@tanstack/react-query';
import { api } from '../api/client';
import { useApp } from '../store';

export function useScopedKey(...rest: unknown[]) {
  const s = useApp(x => x.auth.session);
  return ['school', s?.schoolId, 'ward', s?.activeWardId, ...rest];
}

export function useGet<T>(path: string) {
  return useQuery({ queryKey: useScopedKey(path), queryFn: () => api<T>(path) });
}
