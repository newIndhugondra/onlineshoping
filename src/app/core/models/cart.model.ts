export interface CartItem {
  id: string;
  productId: string;
  variantId?: string;
  quantity: number;
  price: number;
  totalPrice: number;
  product: CartProduct;
  addedAt: Date;
  isSavedForLater: boolean;
}

export interface CartProduct {
  id: string;
  name: string;
  image: string;
  sku: string;
  brand: string;
  variant?: CartProductVariant;
}

export interface CartProductVariant {
  id: string;
  name: string;
  attributes: { [key: string]: string };
}

export interface Cart {
  id: string;
  userId?: string;
  sessionId: string;
  items: CartItem[];
  subtotal: number;
  taxAmount: number;
  shippingAmount: number;
  discountAmount: number;
  totalAmount: number;
  currency: string;
  couponCode?: string;
  appliedDiscounts: AppliedDiscount[];
  estimatedDelivery?: Date;
  createdAt: Date;
  updatedAt: Date;
  expiresAt?: Date;
}

export interface AppliedDiscount {
  code: string;
  type: 'percentage' | 'fixed' | 'shipping' | 'buy_x_get_y';
  amount: number;
  description: string;
}

export interface AddToCartRequest {
  productId: string;
  variantId?: string;
  quantity: number;
}

export interface UpdateCartItemRequest {
  itemId: string;
  quantity: number;
}

export interface RemoveCartItemRequest {
  itemId: string;
}

export interface ApplyCouponRequest {
  couponCode: string;
}

export interface CartSummary {
  itemCount: number;
  subtotal: number;
  totalItems: number;
  estimatedTax: number;
  estimatedShipping: number;
  totalSavings: number;
  total: number;
  currency: string;
}

export interface CartValidationError {
  code: string;
  message: string;
  field?: string;
  itemId?: string;
}

export interface WishlistItem {
  id: string;
  productId: string;
  addedAt: Date;
  product: WishlistProduct;
}

export interface WishlistProduct {
  id: string;
  name: string;
  image: string;
  price: number;
  salePrice?: number;
  rating: number;
  inStock: boolean;
  category: string;
}

export interface Wishlist {
  id: string;
  userId: string;
  name: string;
  isDefault: boolean;
  isPublic: boolean;
  items: WishlistItem[];
  createdAt: Date;
  updatedAt: Date;
}

