import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import {
  categoriesSchema,
  lotDetailsSchema,
  lotImageUploadResponseSchema,
  lotImageUploadSchema,
  lotSummariesSchema,
  publicUserSchema,
  type LotDetails,
} from '@app/contracts';
import { ApiError, request } from './api';

export const keys = {
  me: ['auth', 'me'] as const,
  catalog: (categoryId?: number) =>
    ['lots', 'catalog', categoryId ?? 'all'] as const,
  allCatalog: ['lots', 'catalog'] as const,
  lot: (id: string) => ['lots', 'detail', id] as const,
  categories: ['categories'] as const,
};

export function useMe() {
  return useQuery({
    queryKey: keys.me,
    queryFn: async () => {
      try {
        return await request('/auth/me', publicUserSchema);
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) return null;
        throw error;
      }
    },
    retry: false,
    staleTime: 60_000,
  });
}

export function useSignOut() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () =>
      request('/auth/sign-out', z.unknown(), { method: 'POST' }),
    onSettled: () => client.setQueryData(keys.me, null),
  });
}

export function useCategories() {
  return useQuery({
    queryKey: keys.categories,
    queryFn: () => request('/categories', categoriesSchema),
    staleTime: 5 * 60_000,
  });
}

export function useCatalog(categoryId?: number) {
  const search = new URLSearchParams({ limit: '60' });
  if (categoryId) search.set('categoryId', String(categoryId));
  return useQuery({
    queryKey: keys.catalog(categoryId),
    queryFn: () => request(`/lots?${search}`, lotSummariesSchema),
    refetchInterval: 30_000,
  });
}

export function useLot(id: string) {
  return useQuery({
    queryKey: keys.lot(id),
    queryFn: () => request(`/lots/${id}`, lotDetailsSchema),
    refetchInterval: 10_000,
  });
}

export function usePlaceBid(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (amount: string) =>
      request(`/lots/${id}/bids`, lotDetailsSchema, {
        method: 'POST',
        body: JSON.stringify({ amount }),
      }),
    onSuccess: (lot: LotDetails) => {
      client.setQueryData(keys.lot(id), lot);
      void client.invalidateQueries({ queryKey: keys.allCatalog });
    },
  });
}

export async function uploadLotImage(file: File): Promise<string> {
  const body = lotImageUploadSchema.parse({
    contentType: file.type,
    size: file.size,
  });
  const ticket = await request(
    '/uploads/lot-images',
    lotImageUploadResponseSchema,
    { method: 'POST', body: JSON.stringify(body) },
  );
  const response = await fetch(ticket.uploadUrl, {
    method: ticket.method,
    headers: ticket.headers,
    body: file,
  });
  if (!response.ok) {
    throw new ApiError(
      response.status,
      `Image upload failed (${response.status})`,
    );
  }
  return ticket.publicUrl;
}

export function useUploadLotImage() {
  return useMutation({ mutationFn: uploadLotImage });
}
