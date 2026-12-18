export type OrderStatus = 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
export type PaymentMethod = 'cod' | 'bkash_advance' | 'nagad_advance';

export interface Product {
  id: string;
  slug: string;
  sku: string;
  nameBn: string;
  nameEn: string;
  categorySlug: string;
  brandSlug: string;
  compatibleModels: string[];
  variants: string[];
  price: number;
  oldPrice: number;
  wholesalePrice: number;
  showWholesalePrice: boolean;
  stock: number;
  descriptionBn: string;
  images: string[];
  featured: boolean;
  bestSeller: boolean;
  isSample: boolean;
  salesCount: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Category {
  id: string;
  slug: string;
  nameBn: string;
  nameEn: string;
  iconName: string;
  sortOrder: number;
  active: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Brand {
  id: string;
  slug: string;
  name: string;
  models: string[];
  sortOrder: number;
  active: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface OrderItem {
  productId: string;
  slug: string;
  sku: string;
  nameBn: string;
  nameEn: string;
  variant: string;
  qty: number;
  price: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  phone: string;
  district: string;
  upazila: string;
  address: string;
  note: string;
  items: OrderItem[];
  subtotal: number;
  deliveryCharge: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  trxId: string;
  status: OrderStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface OrderTracking {
  id: string;
  orderNumber: string;
  district: string;
  itemCount: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface StoreSettings {
  deliveryInsideKhulna: number;
  deliveryOutsideKhulna: number;
  advanceDeliveryEnabled: boolean;
  bkashNumber: string;
  nagadNumber: string;
  whatsappNumber: string;
  phoneNumber: string;
  contactEmail: string;
  facebookUrl: string;
  shopAddressBn: string;
  openingHoursBn: string;
  wholesaleMinQty: number;
  wholesaleMinAmount: number;
  heroBannerTitleBn: string;
  heroBannerSubtitleBn: string;
  fbPixelId: string;
  gaMeasurementId: string;
  updatedAt?: unknown;
}

export interface Review {
  id: string;
  authorName: string;
  bikeModel: string;
  rating: number;
  commentBn: string;
  isSample: boolean;
  createdAt?: unknown;
}

export interface CartItem {
  product: Product;
  variant: string;
  qty: number;
}
