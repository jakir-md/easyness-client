import { UserRole } from "@/lib/auth-utils";

export interface UserInfo {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  avatarUrl?: string | null;
  role: UserRole;
  roles: UserRole[];
  status: "ACTIVE" | "BLOCKED";
  shopName?: string | null;
  shopSlug?: string | null;
  shopBio?: string | null;
  shopLogoUrl?: string | null;
  shopBannerUrl?: string | null;
  shopBannerTitle?: string | null;
  shopBannerSubtitle?: string | null;
  hasPassword?: boolean;
  createdAt?: string;
}

export interface ShopSummary {
  id: string;
  name: string;
  shopName: string | null;
  shopSlug: string | null;
  shopBio?: string | null;
  shopLogoUrl?: string | null;
  shopBannerUrl?: string | null;
  shopBannerTitle?: string | null;
  shopBannerSubtitle?: string | null;
  avatarUrl?: string | null;
  _count?: {
    products: number;
    categories: number;
  };
}

export interface Category {
  id: string;
  sellerId?: string | null;
  name: string;
  slug: string;
  description?: string | null;
  imageUrl?: string | null;
  isActive: boolean;
  seller?: {
    id: string;
    name: string;
    shopName?: string | null;
    shopSlug?: string | null;
  } | null;
  _count?: { products: number };
}

export interface ProductReview {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  user: {
    id: string;
    name: string;
    avatarUrl?: string | null;
  };
}

export interface Product {
  id: string;
  sellerId: string;
  categoryId: string;
  title: string;
  slug: string;
  shortDescription?: string | null;
  description: string;
  price: number;
  compareAtPrice?: number | null;
  stock: number;
  sku?: string | null;
  images: string[];
  featured: boolean;
  isActive: boolean;
  soldCount: number;
  avgRating: number;
  reviewCount: number;
  createdAt: string;
  category: { id: string; name: string; slug: string };
  seller: {
    id: string;
    name: string;
    shopName?: string | null;
    shopSlug?: string | null;
    shopBio?: string | null;
    shopLogoUrl?: string | null;
    avatarUrl?: string | null;
  };
  reviews?: ProductReview[];
  relatedProducts?: Product[];
}

export interface CartItem {
  id: string;
  productId: string;
  quantity: number;
  lineTotal: number;
  product: {
    id: string;
    title: string;
    slug: string;
    price: number;
    compareAtPrice?: number | null;
    stock: number;
    isActive: boolean;
    images: string[];
    category: { id: string; name: string; slug: string };
    seller: { id: string; name: string; shopName?: string | null };
  };
}

export interface CartData {
  items: CartItem[];
  summary: {
    itemCount: number;
    subtotal: number;
    shippingFee: number;
    freeShippingThreshold: number;
    totalAmount: number;
  };
}

export interface Address {
  id: string;
  label: string;
  recipientName: string;
  phone: string;
  street: string;
  city: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

export type OrderStatus =
  | "PENDING"
  | "PAID"
  | "CONFIRMED"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

export type PaymentStatus =
  | "INITIATED"
  | "PAID"
  | "FAILED"
  | "CANCELLED"
  | "REFUNDED";

export interface OrderItem {
  id: string;
  productId: string;
  sellerId: string;
  productTitle: string;
  productImage?: string | null;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  seller?: { id: string; name: string; shopName?: string | null };
  product?: { id: string; slug: string };
}

export interface OrderStatusHistoryItem {
  id: string;
  status: OrderStatus;
  note?: string | null;
  changedByRole: string;
  createdAt: string;
}

export interface PaymentRecord {
  id: string;
  orderId: string;
  transactionId: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  gatewayValId?: string | null;
  gatewayBankTranId?: string | null;
  gatewayCardType?: string | null;
  verifiedAt?: string | null;
  createdAt: string;
  order?: {
    id: string;
    orderNumber: string;
    status: OrderStatus;
    shippingName: string;
    customer?: { id: string; name: string; email: string };
  };
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  subtotal: number;
  shippingFee: number;
  totalAmount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: string;
  transactionId: string;
  shippingName: string;
  shippingPhone: string;
  shippingStreet: string;
  shippingCity: string;
  shippingPostalCode: string;
  shippingNote?: string | null;
  trackingNote?: string | null;
  paidAt?: string | null;
  createdAt: string;
  customer?: { id: string; name: string; email: string; phone?: string | null };
  items: OrderItem[];
  payment?: PaymentRecord | null;
  statusHistory?: OrderStatusHistoryItem[];
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ChartPoint {
  key: string;
  label: string;
  revenue: number;
  orders: number;
}

export interface Banner {
  id: string;
  title: string;
  subtitle?: string | null;
  imageUrl: string;
  linkUrl: string;
  ctaLabel: string;
  position: "HERO" | "PROMO_BOTTOM";
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
}
