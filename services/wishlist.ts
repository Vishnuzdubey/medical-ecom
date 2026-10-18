import { API_BASE_URL } from '@/services/auth';
import type { InventoryItem, InventoryVariant } from '@/services/inventory';

export interface ServerWishlistItem {
  id: string;
  productId?: string;
  variantId?: string;
  item?: Partial<InventoryItem> | null;
  variant?: Partial<InventoryVariant> | null;
}

type WishlistResponse = {
  success?: boolean;
  message?: string;
  error?: string;
  wishlist?: ServerWishlistItem[] | { items?: ServerWishlistItem[] };
  items?: ServerWishlistItem[];
  data?: ServerWishlistItem[] | { items?: ServerWishlistItem[] };
};

async function readResponse(response: Response, fallback: string): Promise<WishlistResponse> {
  const result = await response.json().catch(() => null) as WishlistResponse | null;
  if (!response.ok || !result?.success) {
    throw new Error(result?.message || result?.error || fallback);
  }
  return result;
}

function extractItems(result: WishlistResponse): ServerWishlistItem[] {
  const value = result.wishlist ?? result.items ?? result.data ?? [];
  return Array.isArray(value) ? value : value.items ?? [];
}

export async function getWishlist(token: string): Promise<ServerWishlistItem[]> {
  const response = await fetch(`${API_BASE_URL}/user/wishlist`, {
    headers: { Authorization: 'Bearer ' + token },
  });
  return extractItems(await readResponse(response, 'Unable to load your wishlist.'));
}

export async function addWishlistItem(token: string, productId: string, variantId: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/user/wishlist`, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify({ productId, variantId }),
  });
  await readResponse(response, 'Unable to add this product to your wishlist.');
}

export async function removeWishlistItem(token: string, wishlistId: string, productId: string, variantId: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/user/wishlist/items/${encodeURIComponent(wishlistId)}`, {
    method: 'DELETE',
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify({ productId, variantId }),
  });
  await readResponse(response, 'Unable to remove this product from your wishlist.');
}

export async function moveWishlistItemToCart(token: string, productId: string, variantId: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/user/wishlist/move-to-cart`, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify({ productId, variantId }),
  });
  await readResponse(response, 'Unable to move this product to your cart.');
}
