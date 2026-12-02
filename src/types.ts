export type CakeCategory =
  | 'Birthday'
  | 'Wedding'
  | 'Anniversary'
  | 'Cupcakes'
  | 'Chocolate'
  | 'Fruit Cakes'
  | 'Custom/Theme Cakes'
  | 'Vegan/Eggless';

export type QualityTier = 'Classic' | 'Premium' | 'Deluxe';

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Baking'
  | 'Delivered'
  | 'Cancelled';

export interface CakeSize {
  label: string;
  price: number;
}

export interface Cake {
  id: string;
  name: string;
  description: string;
  category: CakeCategory;
  tier: QualityTier;
  flavor: string;
  imageUrl: string;
  sizes: CakeSize[];
  minPrice: number;
  maxPrice: number;
  isFeatured: boolean;
  isAvailable: boolean;
  avgRating: number;
  reviewCount: number;
  createdAt?: unknown;
}

export interface Review {
  id: string;
  cakeId: string;
  cakeName: string;
  reviewerName: string;
  rating: number;
  comment: string;
  userId?: string | null;
  createdAt?: unknown;
}

export interface CartItem {
  cakeId: string;
  cakeName: string;
  imageUrl: string;
  tier: QualityTier;
  category: CakeCategory;
  sizeLabel: string;
  unitPrice: number;
  quantity: number;
}

export interface OrderItemPayload {
  cakeId: string;
  cakeName: string;
  sizeLabel: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  phone: string;
  email: string;
  deliveryAddress: string;
  deliveryDate: string;
  cakeMessage: string;
  items: OrderItemPayload[];
  totalAmount: number;
  status: OrderStatus;
  userId?: string | null;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'Unread' | 'Read';
  createdAt?: unknown;
}

export type PageRoute =
  | 'home'
  | 'cakes'
  | 'cake-detail'
  | 'cart'
  | 'about'
  | 'contact'
  | 'admin';

export const CAKE_CATEGORIES: CakeCategory[] = [
  'Birthday',
  'Wedding',
  'Anniversary',
  'Cupcakes',
  'Chocolate',
  'Fruit Cakes',
  'Custom/Theme Cakes',
  'Vegan/Eggless',
];

export const QUALITY_TIERS: {
  name: QualityTier;
  tagline: string;
  description: string;
  rangeLabel: string;
  accentHex: string;
  surfaceClass: string;
}[] = [
  {
    name: 'Classic',
    tagline: 'Everyday Joy',
    description: 'Simple, affordable cakes baked daily with fresh, good-quality local ingredients.',
    rangeLabel: 'KES 800 – 1,800',
    accentHex: '#64FFDA',
    surfaceClass: 'bg-[#E0FBF4] border-[#64FFDA]',
  },
  {
    name: 'Premium',
    tagline: 'Elevated Celebrations',
    description: 'Richer flavor pairings, glossy chocolate glaze drips, sweet toppings, and neat piping.',
    rangeLabel: 'KES 2,000 – 4,500',
    accentHex: '#B388FF',
    surfaceClass: 'bg-[#F3ECFF] border-[#B388FF]',
  },
  {
    name: 'Deluxe',
    tagline: 'Bespoke Luxury',
    description: 'Multi-layer architectural centerpieces, sculpted fondant, and imported delicacies.',
    rangeLabel: 'KES 5,000 – 15,000',
    accentHex: '#FFD54F',
    surfaceClass: 'bg-[#FFF6D6] border-[#FFD54F]',
  },
];
