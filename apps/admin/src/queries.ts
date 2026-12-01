import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import {
  categoriesSchema,
  categorySchema,
  lotDetailsSchema,
  lotSummariesSchema,
  publicUserSchema,
  signInResponseSchema,
  type LoginDto,
  type CreateCategoryDto,
  type LotStatus,
} from '@app/contracts';
import { request } from './api';

export const adminKeys = {
  me: ['auth', 'me'] as const,
  lots: (status?: LotStatus) => ['admin', 'lots', status ?? 'all'] as const,
  allLots: ['admin', 'lots'] as const,
  categories: ['admin', 'categories'] as const,
};

export function useMe() {
  return useQuery({
    queryKey: adminKeys.me,
    queryFn: () => request('/auth/me', publicUserSchema),
    retry: false,
  });
}

export function useLots(status?: LotStatus) {
  const search = new URLSearchParams({ limit: '100' });
  if (status) search.set('status', status);
  return useQuery({
    queryKey: adminKeys.lots(status),
    queryFn: () => request(`/lots/moderation?${search}`, lotSummariesSchema),
  });
}

export function useSignIn() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (credentials: LoginDto) =>
      request('/auth/sign-in', signInResponseSchema, {
        method: 'POST',
        body: JSON.stringify(credentials),
      }),
    onSuccess: ({ mfaRequired }) => {
      if (!mfaRequired)
        void client.invalidateQueries({ queryKey: adminKeys.me });
    },
  });
}

export function useSignOut() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () =>
      request('/auth/sign-out', z.unknown(), { method: 'POST' }),
    onSettled: () => {
      client.removeQueries({ queryKey: ['admin'] });
      void client.invalidateQueries({ queryKey: adminKeys.me });
    },
  });
}

export type LotAction = 'approve' | 'reject' | 'block' | 'unblock';

export function useLotAction() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, action }: { id: string; action: LotAction }) =>
      request(`/lots/${id}/${action}`, lotDetailsSchema, { method: 'POST' }),
    onSettled: () => client.invalidateQueries({ queryKey: adminKeys.allLots }),
  });
}

export function useCategories() {
  return useQuery({
    queryKey: adminKeys.categories,
    queryFn: () => request('/categories', categoriesSchema),
  });
}

export function useCreateCategory() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateCategoryDto) =>
      request('/categories', categorySchema.partial(), {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    onSuccess: () =>
      client.invalidateQueries({ queryKey: adminKeys.categories }),
  });
}

export function useDeleteCategory() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: number) =>
      request(`/categories/${id}`, z.undefined(), { method: 'DELETE' }),
    onSuccess: () =>
      client.invalidateQueries({ queryKey: adminKeys.categories }),
  });
}
