import type { InventoryCategory, InventoryItem, InventoryVariant } from '@/services/inventory';
import type { LucideIcon } from 'lucide-react-native';
import {
    Baby, Bath, Coffee, Cookie, CookingPot, CupSoda, Dog, Droplets, Flame, Milk,
    Package, Pencil, Pill, Salad, ShoppingBasket, Sparkles, SprayCan, Wheat,
} from 'lucide-react-native';

export interface LiveCategory {
  id: string;
  title: string;
  slug: string;
  description: string;
  imageUrl: string;
  bannerUrl: string | null;
  icon: LucideIcon;
  tint: string;
  soft: string;
}

export interface LiveVariant {
  id: string;
  name: string;
  mrp: number;
  price: number;
  stockQty: number;
  images: string[];
  averageRating: number | null;
  totalReviews: number;
  isDefault: boolean;
}

export interface LiveProduct {
  id: string;
  title: string;
  brand: string;
  size: string;
  categoryId: string;
  categoryTitle: string;
  shopname: string;
  image?: string;
  images: string[];
  price: number;
  mrp: number;
  discount: number;
  rating: number;
  reviews: number;
  unit: string;
  availability: string;
  shortDescription: string;
  description: string;
  isBestSeller: boolean;
  isFeatured: boolean;
  tags: string[];
  variants: LiveVariant[];
  defaultVariant?: LiveVariant;
  createdAt: string;
}

const TINTS = ['#0B7A43', '#D97706', '#CA8A04', '#A16207', '#DC2626', '#7C3AED', '#0284C7', '#0EA5E9', '#0891B2', '#DB2777'];

const CATEGORY_ICONS: { match: string[]; icon: LucideIcon }[] = [
  { match: ['moistur', 'cream', 'lotion', 'serum', 'sunscreen', 'face', 'skin', 'beauty', 'cosmetic'], icon: Sparkles },
  { match: ['hair', 'shampoo', 'oil'], icon: Droplets },
  { match: ['bath', 'body', 'soap', 'hygiene'], icon: Bath },
  { match: ['health', 'medicine', 'pharma', 'supplement'], icon: Pill },
  { match: ['baby', 'kid', 'infant'], icon: Baby },
  { match: ['snack', 'biscuit', 'chips', 'namkeen'], icon: Cookie },
  { match: ['tea', 'coffee'], icon: Coffee },
  { match: ['dairy', 'milk', 'breakfast'], icon: Milk },
  { match: ['beverage', 'drink', 'juice', 'soda'], icon: CupSoda },
  { match: ['clean', 'household', 'detergent'], icon: SprayCan },
  { match: ['spice', 'masala'], icon: Flame },
  { match: ['rice', 'flour', 'atta', 'dal', 'pulse', 'grain'], icon: Wheat },
  { match: ['kitchen', 'cook', 'utensil'], icon: CookingPot },
  { match: ['stationery', 'pen', 'pencil', 'book'], icon: Pencil },
  { match: ['pet', 'dog', 'cat'], icon: Dog },
  { match: ['food', 'grocery', 'staple'], icon: ShoppingBasket },
  { match: ['salad', 'vegetable', 'fruit', 'fresh'], icon: Salad },
];

export function categoryIcon(title: string, slug: string): LucideIcon {
  const haystack = `${title} ${slug}`.toLowerCase();
  for (const entry of CATEGORY_ICONS) {
    if (entry.match.some(token => haystack.includes(token))) return entry.icon;
  }
  return Package;
}

export function categoryTint(id: string): string {
  let hash = 0;
  for (let i = 0; i < id.length; i += 1) hash = (hash * 31 + id.charCodeAt(i)) % 100000;
  return TINTS[hash % TINTS.length];
}

export function toLiveCategory(category: InventoryCategory): LiveCategory {
  const tint = categoryTint(category.id);
  return {
    id: category.id,
    title: category.title,
    slug: category.slug,
    description: category.description,
    imageUrl: category.imageUrl,
    bannerUrl: category.bannerUrl,
    icon: categoryIcon(category.title, category.slug),
    tint,
    soft: `${tint}1A`,
  };
}

export function toLiveVariant(variant: InventoryVariant): LiveVariant {
  return {
    id: variant.id,
    name: variant.name,
    mrp: Number(variant.mrp) || 0,
    price: Number(variant.sellingPrice) || 0,
    stockQty: variant.stockQty ?? 0,
    images: variant.images ?? [],
    averageRating: variant.averageRating ?? null,
    totalReviews: variant.totalReviews ?? 0,
    isDefault: variant.isDefault ?? false,
  };
}

export function toLiveProduct(item: InventoryItem): LiveProduct {
  const variants = (item.variants?.length ? item.variants : item.defaultVariant ? [item.defaultVariant] : []).map(toLiveVariant);
  const defaultVariant = variants.find(variant => variant.isDefault) ?? variants[0];
  const price = defaultVariant?.price ?? 0;
  const mrp = defaultVariant?.mrp ?? 0;
  const images = [...new Set([item.featuredImage, ...(item.images ?? []), ...(defaultVariant?.images ?? [])].filter((image): image is string => !!image))];
  return {
    id: item.id,
    title: item.title,
    brand: item.shopkeeper?.shopname ?? item.category?.title ?? 'Manav Sewa Ecart',
    size: defaultVariant?.name ?? item.unit ?? '',
    categoryId: item.categoryId,
    categoryTitle: item.category?.title ?? '',
    shopname: item.shopkeeper?.shopname ?? '',
    image: images[0],
    images,
    price,
    mrp,
    discount: mrp > price && mrp > 0 ? Math.round(((mrp - price) / mrp) * 100) : 0,
    rating: defaultVariant?.averageRating ?? 0,
    reviews: defaultVariant?.totalReviews ?? 0,
    unit: item.unit ?? '',
    availability: item.availability ?? '',
    shortDescription: item.shortDescription ?? '',
    description: item.description ?? '',
    isBestSeller: item.isBestSeller ?? false,
    isFeatured: item.isFeatured ?? false,
    tags: item.tags ?? [],
    variants,
    defaultVariant,
    createdAt: item.createdAt ?? '',
  };
}

export function sortLiveProducts(products: LiveProduct[], sort: string): LiveProduct[] {
  const list = [...products];
  if (sort === 'price-asc') list.sort((a, b) => a.price - b.price);
  if (sort === 'price-desc') list.sort((a, b) => b.price - a.price);
  if (sort === 'rating') list.sort((a, b) => b.rating - a.rating);
  if (sort === 'discount') list.sort((a, b) => b.discount - a.discount);
  if (sort === 'newest') list.sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? ''));
  return list;
}

export function uniqueShops(products: LiveProduct[]): string[] {
  return [...new Set(products.map(product => product.shopname).filter(Boolean))].slice(0, 12);
}

export function searchLiveProducts(products: LiveProduct[], query: string): LiveProduct[] {
  const term = query.trim().toLowerCase();
  if (!term) return products;
  return products.filter(product =>
    product.title.toLowerCase().includes(term)
    || product.brand.toLowerCase().includes(term)
    || product.categoryTitle.toLowerCase().includes(term)
    || product.tags.some(tag => tag.toLowerCase().includes(term)),
  );
}
