import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from './api';
import type { PlanConfig, ShoppingItem, ShoppingList } from './types';

export const keys = {
  me: ['me'] as const,
  stores: ['stores'] as const,
  appliances: ['appliances'] as const,
  plan: (id: string) => ['plan', id] as const,
  menu: (id: string) => ['plan', id, 'menu'] as const,
  list: (id: string) => ['plan', id, 'shopping-list'] as const,
  comparison: (id: string) => ['plan', id, 'comparison'] as const,
};

export const useMe = () => useQuery({ queryKey: keys.me, queryFn: api.me });
export const useAppliances = () =>
  useQuery({ queryKey: keys.appliances, queryFn: api.appliances, staleTime: Infinity });

/** Consulta el plan cada segundo mientras se genera (ADR-05). */
export const usePlan = (id: string) =>
  useQuery({
    queryKey: keys.plan(id),
    queryFn: () => api.plan(id),
    refetchInterval: (q) => (q.state.data?.status === 'generating' ? 1000 : false),
  });

export const useMenu = (id: string) => useQuery({ queryKey: keys.menu(id), queryFn: () => api.menu(id) });
export const useShoppingList = (id: string) =>
  useQuery({ queryKey: keys.list(id), queryFn: () => api.shoppingList(id) });
export const useComparison = (id: string) =>
  useQuery({ queryKey: keys.comparison(id), queryFn: () => api.comparison(id) });

export const useCreatePlan = () => useMutation({ mutationFn: (c: PlanConfig) => api.createPlan(c) });

/** Marca un producto con actualización optimista. */
export function useToggleItem(planId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ item, value }: { item: ShoppingItem; value: boolean }) => api.toggleItem(planId, item, value),
    onMutate: async ({ item, value }) => {
      await qc.cancelQueries({ queryKey: keys.list(planId) });
      const prev = qc.getQueryData<ShoppingList>(keys.list(planId));
      if (prev) {
        qc.setQueryData<ShoppingList>(keys.list(planId), {
          ...prev,
          stores: prev.stores.map((s) => ({
            ...s,
            items: s.items.map((i) => (i.id === item.id ? { ...i, checked: value } : i)),
          })),
        });
      }
      return { prev };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.prev) qc.setQueryData(keys.list(planId), ctx.prev);
    },
  });
}
