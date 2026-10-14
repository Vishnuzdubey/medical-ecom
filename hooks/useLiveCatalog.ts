import { useQuery } from '@tanstack/react-query';
import { getAllInventoryItems, getInventoryCategories } from '@/services/inventory';
import { toLiveCategory, toLiveProduct } from '@/services/catalog-view';
import type { LiveCategory, LiveProduct } from '@/services/catalog-view';
import { useStore } from '@/store/StoreContext';

export interface LiveCatalog {
  categories: LiveCategory[];
  products: LiveProduct[];
  categoriesById: Record<string, LiveCategory>;
  isLoading: boolean;
  isError: boolean;
  errorMessage: string;
  refetch: () => void;
}

/**
 * Single source of truth for the live catalogue: categories + every product,
 * fetched once and shared across screens through the React Query cache.
 */
export function useLiveCatalog(): LiveCatalog {
  const { token, user, hydrated } = useStore();
  const enabled = hydrated && !!token;

  const categoriesQuery = useQuery({
    queryKey: ['inventory', 'categories', user?.id],
    queryFn: () => getInventoryCategories(token!),
    enabled,
    staleTime: 5 * 60 * 1000,
  });

  const itemsQuery = useQuery({
    queryKey: ['inventory', 'items', user?.id],
    queryFn: () => getAllInventoryItems(token!),
    enabled,
    staleTime: 5 * 60 * 1000,
  });

  const categories = (categoriesQuery.data ?? []).map(toLiveCategory);
  const products = (itemsQuery.data ?? []).map(toLiveProduct);
  const categoriesById: Record<string, LiveCategory> = {};
  for (const category of categories) categoriesById[category.id] = category;

  const error = categoriesQuery.error ?? itemsQuery.error;

  return {
    categories,
    products,
    categoriesById,
    isLoading: enabled && (categoriesQuery.isLoading || itemsQuery.isLoading),
    isError: enabled && (categoriesQuery.isError || itemsQuery.isError),
    errorMessage: error instanceof Error ? error.message : 'Unable to load the catalogue.',
    refetch: () => {
      void categoriesQuery.refetch();
      void itemsQuery.refetch();
    },
  };
}

export function useLiveProducts(): LiveProduct[] {
  return useLiveCatalog().products;
}

export function useLiveCategories(): LiveCategory[] {
  return useLiveCatalog().categories;
}
