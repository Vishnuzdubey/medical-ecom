import {
  ShoppingBasket, Cookie, Droplets, Wheat, Flame, Coffee, Milk, CupSoda,
  SprayCan, Sparkles, Baby, Pencil, UtensilsCrossed, Dog, Package,
  Apple, Banana, Egg, Candy, Popcorn, Soup, Sandwich, Utensils, Pill,
  Salad, IceCreamCone, Donut, CookingPot, Bath,
} from 'lucide-react-native';
import type { Category, Coupon, Product, ProductTag } from '@/types';

export const CATEGORIES: Category[] = [
  { id: 'grocery', name: 'Grocery & Staples', icon: ShoppingBasket, tint: '#0B7A43', soft: '#E7F4EC' },
  { id: 'snacks', name: 'Biscuits & Snacks', icon: Cookie, tint: '#D97706', soft: '#FDF0DD' },
  { id: 'oil-ghee', name: 'Cooking Oil & Ghee', icon: Droplets, tint: '#CA8A04', soft: '#FBF3D5' },
  { id: 'rice-flour', name: 'Rice, Flour & Pulses', icon: Wheat, tint: '#A16207', soft: '#F5EDDC' },
  { id: 'spices', name: 'Spices & Masala', icon: Flame, tint: '#DC2626', soft: '#FDEAEA' },
  { id: 'tea-coffee', name: 'Tea & Coffee', icon: Coffee, tint: '#7C3AED', soft: '#F1EAFD' },
  { id: 'dairy', name: 'Dairy & Breakfast', icon: Milk, tint: '#0284C7', soft: '#E5F3FB' },
  { id: 'beverages', name: 'Beverages', icon: CupSoda, tint: '#0EA5E9', soft: '#E3F4FC' },
  { id: 'cleaning', name: 'Cleaning & Household', icon: SprayCan, tint: '#0891B2', soft: '#E3F3F7' },
  { id: 'personal-care', name: 'Personal Care', icon: Sparkles, tint: '#DB2777', soft: '#FCE9F2' },
  { id: 'baby', name: 'Baby Products', icon: Baby, tint: '#16A34A', soft: '#E7F4EC' },
  { id: 'stationery', name: 'Stationery', icon: Pencil, tint: '#4F46E5', soft: '#EAEAFD' },
  { id: 'home-kitchen', name: 'Home & Kitchen', icon: UtensilsCrossed, tint: '#78716C', soft: '#F0EDEA' },
  { id: 'pet', name: 'Pet Supplies', icon: Dog, tint: '#B45309', soft: '#F8ECDC' },
  { id: 'packaged', name: 'Packaged Foods', icon: Package, tint: '#EA580C', soft: '#FDEBDF' },
];

type CatId = Category['id'];

const p = (
  id: string, name: string, brand: string, category: CatId, size: string,
  price: number, mrp: number, rating: number, reviews: number,
  icon: Product['icon'], tint: string, soft: string,
  opts: { tags?: ProductTag[]; quick?: boolean; desc?: string } = {},
): Product => ({
  id, name, brand, category, size, price, mrp, rating, reviews,
  icon, tint, soft,
  quick: opts.quick ?? false,
  tags: opts.tags ?? [],
  desc: opts.desc ?? `Quality ${name.toLowerCase()} from ${brand}. Freshly stocked and quality-checked before every delivery.`,
});

export const PRODUCTS: Product[] = [
  // Dairy & Breakfast
  p('d1', 'Amul Gold Full Cream Milk', 'Amul', 'dairy', '500 ml Pouch', 33, 34, 4.6, 8421, Milk, '#0284C7', '#E5F3FB', { quick: true, tags: ['bestseller'], desc: 'Thick, creamy full cream milk — perfect for chai, coffee and homemade sweets.' }),
  p('d2', 'Amul Butter Pasteurised', 'Amul', 'dairy', '500 g', 275, 285, 4.7, 5230, Milk, '#0284C7', '#E5F3FB', { quick: true, tags: ['bestseller'] }),
  p('d3', 'Amul Masti Dahi', 'Amul', 'dairy', '400 g Cup', 35, 40, 4.4, 3110, Soup, '#0284C7', '#E5F3FB', { quick: true, tags: ['deal'] }),
  p('d4', 'Amul Cheese Slices', 'Amul', 'dairy', '200 g (10 slices)', 135, 145, 4.5, 1876, Sandwich, '#0284C7', '#E5F3FB', { quick: true }),
  p('d5', "Kellogg's Corn Flakes", "Kellogg's", 'dairy', '475 g', 199, 235, 4.3, 4402, Salad, '#0284C7', '#E5F3FB', { tags: ['deal'] }),
  p('d6', 'Quaker Oats', 'Quaker', 'dairy', '1 kg', 167, 221, 4.4, 6615, Soup, '#0284C7', '#E5F3FB', { quick: true }),
  p('d7', 'Britannia Whole Wheat Bread', 'Britannia', 'dairy', '400 g', 45, 50, 4.2, 9912, Sandwich, '#0284C7', '#E5F3FB', { quick: true, tags: ['bestseller'] }),
  p('d8', 'Farm Fresh Table Eggs', 'Eggoz', 'dairy', '6 pcs', 45, 54, 4.5, 2214, Egg, '#0284C7', '#E5F3FB', { quick: true, tags: ['deal'] }),

  // Biscuits & Snacks
  p('s1', 'Parle-G Original Glucose Biscuits', 'Parle', 'snacks', '800 g Pack', 85, 90, 4.7, 15230, Cookie, '#D97706', '#FDF0DD', { quick: true, tags: ['bestseller'] }),
  p('s2', 'Britannia Good Day Cashew', 'Britannia', 'snacks', '200 g', 30, 35, 4.5, 8712, Cookie, '#D97706', '#FDF0DD', { quick: true, tags: ['deal'] }),
  p('s3', 'Hide & Seek Chocolate Chip', 'Parle', 'snacks', '120 g', 35, 40, 4.4, 6521, Cookie, '#D97706', '#FDF0DD', { quick: true }),
  p("s4", "Haldiram's Aloo Bhujia", "Haldiram's", 'snacks', '400 g', 92, 108, 4.6, 9834, Popcorn, '#D97706', '#FDF0DD', { quick: true, tags: ['bestseller'] }),
  p('s5', "Lay's Classic Salted", "Lay's", 'snacks', '52 g', 20, 20, 4.3, 11240, Popcorn, '#D97706', '#FDF0DD', { quick: true }),
  p('s6', 'Kurkure Masala Munch', 'Kurkure', 'snacks', '90 g', 18, 20, 4.4, 9012, Popcorn, '#D97706', '#FDF0DD', { quick: true, tags: ['deal'] }),
  p('s7', 'Dairy Milk Silk', 'Cadbury', 'snacks', '150 g Bar', 180, 190, 4.8, 14320, Candy, '#D97706', '#FDF0DD', { quick: true, tags: ['bestseller'] }),
  p('s8', 'Oreo Vanilla Crème', 'Mondelez', 'snacks', '120 g', 30, 35, 4.5, 7215, Donut, '#D97706', '#FDF0DD', { quick: true }),
  p('s9', 'Bingo Mad Angles Masala', 'Bingo', 'snacks', '66 g', 20, 20, 4.2, 5410, Popcorn, '#D97706', '#FDF0DD', { quick: true }),

  // Grocery & Staples
  p('g1', 'Tata Salt Iodised', 'Tata', 'grocery', '1 kg', 28, 30, 4.8, 22310, CookingPot, '#0B7A43', '#E7F4EC', { quick: true, tags: ['bestseller'] }),
  p('g2', 'Madhur Pure Sugar', 'Madhur', 'grocery', '1 kg', 52, 58, 4.5, 8123, CookingPot, '#0B7A43', '#E7F4EC', { quick: true }),
  p('g3', 'Organic Jaggery Powder', 'Pure & Sure', 'grocery', '500 g', 95, 110, 4.3, 1902, CookingPot, '#0B7A43', '#E7F4EC', { tags: ['new'] }),
  p('g4', 'Honey Nectar', 'Dabur', 'grocery', '250 g', 148, 175, 4.5, 6721, Droplets, '#0B7A43', '#E7F4EC', { quick: true, tags: ['deal'] }),

  // Cooking Oil & Ghee
  p('o1', 'Fortune Sunlite Refined Oil', 'Fortune', 'oil-ghee', '1 L Pouch', 140, 165, 4.4, 11020, Droplets, '#CA8A04', '#FBF3D5', { tags: ['bestseller', 'deal'] }),
  p('o2', 'Saffola Gold Blended Oil', 'Saffola', 'oil-ghee', '1 L', 195, 225, 4.5, 8830, Droplets, '#CA8A04', '#FBF3D5', { quick: true }),
  p('o3', 'Amul Pure Ghee', 'Amul', 'oil-ghee', '1 L Jar', 625, 650, 4.7, 9442, Droplets, '#CA8A04', '#FBF3D5', { tags: ['bestseller'] }),

  // Rice, Flour & Pulses
  p('r1', 'India Gate Classic Basmati', 'India Gate', 'rice-flour', '1 kg', 145, 175, 4.6, 12230, Wheat, '#A16207', '#F5EDDC', { tags: ['deal'] }),
  p('r2', 'Aashirvaad Shudh Chakki Atta', 'Aashirvaad', 'rice-flour', '5 kg', 245, 270, 4.7, 18540, Wheat, '#A16207', '#F5EDDC', { tags: ['bestseller'] }),
  p('r3', 'Daawat Rozana Rice', 'Daawat', 'rice-flour', '1 kg', 92, 110, 4.3, 7120, Wheat, '#A16207', '#F5EDDC', { quick: true }),
  p('r4', 'Tata Sampann Toor Dal', 'Tata Sampann', 'rice-flour', '1 kg', 160, 185, 4.5, 9021, Wheat, '#A16207', '#F5EDDC', { quick: true, tags: ['deal'] }),
  p('r5', 'Tata Sampann Moong Dal', 'Tata Sampann', 'rice-flour', '500 g', 95, 110, 4.4, 5230, Wheat, '#A16207', '#F5EDDC', { quick: true }),

  // Spices & Masala
  p('sp1', 'Everest Turmeric Powder', 'Everest', 'spices', '200 g', 62, 68, 4.6, 8412, Flame, '#DC2626', '#FDEAEA', { quick: true }),
  p('sp2', 'MDH Garam Masala', 'MDH', 'spices', '100 g', 85, 95, 4.7, 10120, Flame, '#DC2626', '#FDEAEA', { quick: true, tags: ['bestseller'] }),
  p('sp3', 'Everest Red Chilli Powder', 'Everest', 'spices', '200 g', 95, 110, 4.5, 6712, Flame, '#DC2626', '#FDEAEA', { quick: true, tags: ['deal'] }),

  // Tea & Coffee
  p('t1', 'Tata Tea Gold', 'Tata Tea', 'tea-coffee', '500 g', 255, 280, 4.6, 13320, Coffee, '#7C3AED', '#F1EAFD', { quick: true, tags: ['bestseller'] }),
  p('t2', 'Red Label Natural Care', 'Brooke Bond', 'tea-coffee', '500 g', 245, 270, 4.5, 11420, Coffee, '#7C3AED', '#F1EAFD', { quick: true }),
  p('t3', 'Nescafé Classic Instant Coffee', 'Nescafé', 'tea-coffee', '50 g Jar', 165, 180, 4.5, 9210, Coffee, '#7C3AED', '#F1EAFD', { quick: true, tags: ['deal'] }),
  p('t4', 'Tata Coffee Grand', 'Tata Coffee', 'tea-coffee', '50 g', 175, 195, 4.4, 5410, Coffee, '#7C3AED', '#F1EAFD', {}),

  // Beverages
  p('b1', 'Real Mixed Fruit Juice', 'Real', 'beverages', '1 L', 110, 120, 4.3, 6210, CupSoda, '#0EA5E9', '#E3F4FC', { quick: true }),
  p('b2', 'Thums Up', 'Thums Up', 'beverages', '750 ml Bottle', 40, 45, 4.6, 18320, CupSoda, '#0EA5E9', '#E3F4FC', { quick: true, tags: ['bestseller'] }),
  p('b3', 'Maaza Mango Drink', 'Maaza', 'beverages', '600 ml', 38, 42, 4.5, 12210, CupSoda, '#0EA5E9', '#E3F4FC', { quick: true }),
  p('b4', 'Bisleri Mineral Water', 'Bisleri', 'beverages', '1 L', 20, 22, 4.7, 24310, Droplets, '#0EA5E9', '#E3F4FC', { quick: true }),

  // Packaged Foods
  p('pk1', 'Maggi 2-Minute Masala Noodles', 'Maggi', 'packaged', '4 x 70 g', 56, 60, 4.6, 28120, Soup, '#EA580C', '#FDEBDF', { quick: true, tags: ['bestseller'] }),
  p('pk2', 'Kissan Mixed Fruit Jam', 'Kissan', 'packaged', '500 g', 145, 160, 4.4, 7210, Candy, '#EA580C', '#FDEBDF', { quick: true }),
  p('pk3', "Haldiram's Pani Puri Kit", "Haldiram's", 'packaged', '260 g', 65, 75, 4.2, 3120, CookingPot, '#EA580C', '#FDEBDF', { quick: true, tags: ['new'] }),
  p('pk4', 'Saffola Masala Oats Peppery', 'Saffola', 'packaged', '400 g', 145, 165, 4.3, 4210, Soup, '#EA580C', '#FDEBDF', {}),

  // Cleaning & Household
  p('c1', 'Surf Excel Easy Wash Detergent', 'Surf Excel', 'cleaning', '4 kg', 499, 560, 4.5, 14210, SprayCan, '#0891B2', '#E3F3F7', { tags: ['bestseller', 'deal'] }),
  p('c2', 'Vim Dishwash Lemon Bar', 'Vim', 'cleaning', '200 g (3 bars)', 54, 60, 4.6, 11320, Utensils, '#0891B2', '#E3F3F7', { quick: true }),
  p('c3', 'Lizol Floor Cleaner Citrus', 'Lizol', 'cleaning', '2 L', 338, 399, 4.5, 8210, SprayCan, '#0891B2', '#E3F3F7', { tags: ['deal'] }),
  p('c4', 'Harpic Power Plus Toilet Cleaner', 'Harpic', 'cleaning', '1 L', 189, 210, 4.6, 9820, Bath, '#0891B2', '#E3F3F7', { quick: true }),

  // Personal Care
  p('pc1', 'Colgate MaxFresh Toothpaste', 'Colgate', 'personal-care', '150 g', 99, 110, 4.6, 16210, Sparkles, '#DB2777', '#FCE9F2', { quick: true, tags: ['bestseller'] }),
  p('pc2', 'Dettol Original Handwash', 'Dettol', 'personal-care', '750 ml', 179, 225, 4.7, 15320, Pill, '#DB2777', '#FCE9F2', { quick: true, tags: ['deal'] }),
  p('pc3', 'Dove Cream Beauty Bar', 'Dove', 'personal-care', '100 g (3 bars)', 195, 225, 4.6, 11120, Bath, '#DB2777', '#FCE9F2', {}),
  p('pc4', 'Head & Shoulders Anti-Dandruff', 'Head & Shoulders', 'personal-care', '340 ml', 399, 450, 4.4, 8120, Bath, '#DB2777', '#FCE9F2', { tags: ['deal'] }),

  // Baby Products
  p('bb1', 'Pampers Pants Diapers', 'Pampers', 'baby', 'M (9-14 kg), 11 pcs', 379, 399, 4.7, 9210, Baby, '#16A34A', '#E7F4EC', {}),
  p('bb2', 'Himalaya Baby Powder', 'Himalaya', 'baby', '200 g', 185, 210, 4.5, 6120, Baby, '#16A34A', '#E7F4EC', { quick: true }),
  p('bb3', "Johnson's Baby Soap", "Johnson's", 'baby', '100 g (2 bars)', 148, 165, 4.4, 5230, Baby, '#16A34A', '#E7F4EC', {}),

  // Stationery
  p('st1', 'Classmate Notebook 172 pg', 'Classmate', 'stationery', 'Pack of 4', 140, 160, 4.7, 8320, Pencil, '#4F46E5', '#EAEAFD', { tags: ['deal'] }),
  p('st2', 'Nataraj 621 Pencils', 'Nataraj', 'stationery', 'Pack of 10', 50, 55, 4.6, 10210, Pencil, '#4F46E5', '#EAEAFD', { quick: true }),

  // Home & Kitchen
  p('h1', 'Milton Thermosteel Flask', 'Milton', 'home-kitchen', '500 ml', 749, 999, 4.5, 6210, CookingPot, '#78716C', '#F0EDEA', { tags: ['deal', 'new'] }),
  p('h2', 'Prestige Omega Granite Tawa', 'Prestige', 'home-kitchen', '28 cm', 549, 799, 4.4, 4120, UtensilsCrossed, '#78716C', '#F0EDEA', { tags: ['deal'] }),
  p('h3', 'Cello Storage Containers', 'Cello', 'home-kitchen', '6 pc Set', 399, 649, 4.3, 3210, Package, '#78716C', '#F0EDEA', { tags: ['new'] }),

  // Pet Supplies
  p('pt1', 'Whiskas Adult Cat Food Chicken', 'Whiskas', 'pet', '1.1 kg', 420, 470, 4.6, 3210, Dog, '#B45309', '#F8ECDC', {}),
  p('pt2', 'Pedigree Adult Dog Food', 'Pedigree', 'pet', '1.2 kg', 340, 380, 4.5, 5210, Dog, '#B45309', '#F8ECDC', { quick: true }),
];

// Small produce tiles used on Quick Delivery tab
export const FRESH_PICKS: Product[] = [
  p('f1', 'Fresh Bananas (Robusta)', 'Farm Fresh', 'grocery', '6 pcs', 42, 52, 4.4, 3210, Banana, '#CA8A04', '#FBF3D5', { quick: true, tags: ['deal'] }),
  p('f2', 'Kashmiri Apples', 'Farm Fresh', 'grocery', '1 kg', 165, 210, 4.5, 4120, Apple, '#DC2626', '#FDEAEA', { quick: true }),
  p('f3', 'Desi Tomatoes', 'Farm Fresh', 'grocery', '500 g', 28, 35, 4.2, 5210, Apple, '#DC2626', '#FDEAEA', { quick: true }),
  p('f4', 'Green Capsicum', 'Farm Fresh', 'grocery', '500 g', 35, 45, 4.3, 2210, Salad, '#0B7A43', '#E7F4EC', { quick: true }),
  p('f5', 'Ice Cream Vanilla Tub', 'Amul', 'dairy', '700 ml', 245, 275, 4.6, 8210, IceCreamCone, '#0284C7', '#E5F3FB', { quick: true, tags: ['bestseller'] }),
  p('f6', 'Paneer Fresh Malai', 'Amul', 'dairy', '200 g', 95, 105, 4.5, 6210, Soup, '#0284C7', '#E5F3FB', { quick: true }),
];

export const ALL_PRODUCTS: Product[] = [...PRODUCTS, ...FRESH_PICKS];

export const byId = (id: string): Product | undefined => ALL_PRODUCTS.find(pr => pr.id === id);

export const PRODUCTS_BY_CAT = (cat: CatId): Product[] => ALL_PRODUCTS.filter(pr => pr.category === cat);

export const BESTSELLERS = ALL_PRODUCTS.filter(pr => pr.tags.includes('bestseller'));
export const DEALS = ALL_PRODUCTS.filter(pr => pr.tags.includes('deal'));
export const NEW_ARRIVALS = ALL_PRODUCTS.filter(pr => pr.tags.includes('new'));
export const QUICK_PRODUCTS = ALL_PRODUCTS.filter(pr => pr.quick);
export const RECOMMENDED = ALL_PRODUCTS.filter(pr => pr.rating >= 4.5);

export const BRANDS = [
  'Amul', 'Tata', 'Britannia', "Haldiram's", 'Fortune', 'Surf Excel', 'Dettol', 'Nescafé',
];

export const COUPONS: Coupon[] = [
  { code: 'FIRST100', label: 'Flat ₹100 off', desc: 'On your first order above ₹599', type: 'flat', value: 100, min: 599 },
  { code: 'SAVE50', label: 'Flat ₹50 off', desc: 'On orders above ₹299', type: 'flat', value: 50, min: 299 },
  { code: 'FRESH10', label: '10% off up to ₹120', desc: 'On orders above ₹199', type: 'percent', value: 10, min: 199, max: 120 },
  { code: 'FREESHIP', label: 'Free delivery', desc: 'On any order, no minimum', type: 'freeship', value: 0, min: 0 },
];

export interface Banner {
  id: string;
  title: string;
  sub: string;
  bg: string;
  fg: string;
  chipBg: string;
  emoji: string;
}

export const BANNERS: Banner[] = [
  { id: 'bn1', title: 'Fresh Harvest Fest', sub: 'Farm-fresh produce up to 40% off this week', bg: '#0B7A43', fg: '#EAF7EF', chipBg: 'rgba(255,255,255,0.14)', emoji: '🥬' },
  { id: 'bn2', title: 'Express in 10 minutes', sub: 'Daily essentials delivered before your chai cools', bg: '#12211A', fg: '#D9E8DF', chipBg: 'rgba(255,255,255,0.1)', emoji: '⚡' },
  { id: 'bn3', title: 'Big Home Sale', sub: 'Kitchen & cleaning essentials up to 60% off', bg: '#7C2D12', fg: '#FFE8D6', chipBg: 'rgba(255,255,255,0.12)', emoji: '🏠' },
];
