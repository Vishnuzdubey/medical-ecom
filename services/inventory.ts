import { API_BASE_URL } from '@/services/auth';

export interface InventoryCategory {
  id: string;
  title: string;
  slug: string;
  description: string;
  imageUrl: string;
  bannerUrl: string | null;
  parentId: string | null;
  isActive: boolean;
  sortOrder: number;
  metaTitle: string;
  metaDesc: string;
  createdAt: string;
}

export interface InventoryVariant {
  id: string;
  name: string;
  images: string[];
  sku: string;
  mrp: string;
  sellingPrice: string;
  stockQty: number;
  isDefault: boolean;
  weight: string | null;
  averageRating: number | null;
  totalReviews: number;
  isAddedToCart: boolean;
  isAddedToWishlist: boolean;
}

export interface InventoryItem {
  id: string;
  title: string;
  slug: string;
  images: string[];
  featuredImage: string | null;
  availability: string;
  unit?: string;
  shortDescription: string;
  description: string;
  warranty: string | null;
  addons: unknown[];
  tags: string[];
  howToUse: string | null;
  productHowToVidLink: string | null;
  productYtLink: string | null;
  isFeatured: boolean;
  isBestSeller: boolean;
  isBundle: boolean;
  createdAt: string;
  categoryId: string;
  category: Pick<InventoryCategory, 'id' | 'title' | 'slug'> & Partial<Pick<InventoryCategory, 'imageUrl' | 'bannerUrl' | 'parentId'>>;
  shopkeeper: {
    id: string;
    shopname: string;
    shopaddress: { city: string; state: string; pincode: string }[];
  };
  defaultVariant?: InventoryVariant | null;
  variants?: InventoryVariant[];
  faqs?: unknown[];
  sections?: unknown[];
}

async function getInventory<T>(path: string, token: string, key: 'categories' | 'items'): Promise<T[]> {
  const response = await fetch(`${API_BASE_URL}/user/inventory/${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const result = await response.json().catch(() => null) as {
    success?: boolean;
    categories?: T[];
    items?: T[];
    message?: string;
    error?: string;
  } | null;

  if (!response.ok || !result?.success) {
    throw new Error(result?.message || result?.error || 'Unable to load the catalogue. Please try again.');
  }
  return result[key] ?? [];
}

export function getInventoryCategories(token: string): Promise<InventoryCategory[]> {
  return getInventory<InventoryCategory>('categories/', token, 'categories');
}

export function getAllInventoryItems(token: string): Promise<InventoryItem[]> {
  return getInventory<InventoryItem>('items', token, 'items');
}

export async function searchInventoryItems(token: string, query: string): Promise<InventoryItem[]> {
  const response = await fetch(`${API_BASE_URL}/user/inventory/items/search?q=${encodeURIComponent(query)}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const result = await response.json().catch(() => null) as {
    success?: boolean;
    items?: InventoryItem[];
    total?: number;
    message?: string;
    error?: string;
  } | null;

  if (!response.ok || !result?.success) {
    throw new Error(result?.message || result?.error || 'Unable to search the catalogue. Please try again.');
  }
  return result.items ?? [];
}

export function getCategoryItems(token: string, categoryId: string): Promise<InventoryItem[]> {
  return getInventory<InventoryItem>(`category/${encodeURIComponent(categoryId)}/items`, token, 'items');
}

export async function getInventoryItem(itemId: string, token?: string): Promise<InventoryItem> {
  const response = await fetch(`${API_BASE_URL}/user/inventory/item/${encodeURIComponent(itemId)}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });
  const result = await response.json().catch(() => null) as {
    success?: boolean;
    item?: InventoryItem;
    message?: string;
    error?: string;
  } | null;

  if (!response.ok || !result?.success || !result.item) {
    throw new Error(result?.message || result?.error || 'Unable to load this product. Please try again.');
  }
  return result.item;
}