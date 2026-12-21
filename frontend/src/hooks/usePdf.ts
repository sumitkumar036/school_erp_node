import { useQuery } from '@tanstack/react-query';
import { api } from '../api/client';
import { useScopedKey } from './useGet';

export function usePdf(id: string) {
  return useQuery({ queryKey: useScopedKey('pdf', id), queryFn: () => api<Blob>(`/documents/${id}/stream`, undefined, true), gcTime: 0, staleTime: Infinity });
}
