export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  status: OrderStatus;
  items: OrderItem[];
  shippingAddress: OrderAddress;
  billingAddress: OrderAddress;
  payment: OrderPayment;
  totals: OrderTotals;
  tracking: OrderTracking[];
  timeline: OrderTimelineEvent[];
  notes?: string;
  metadata: { [key: string]: any };
  createdAt: Date;
  updatedAt: Date;
  shippedAt?: Date;
  deliveredAt?: Date;
  cancelledAt?: Date;
}

export type OrderStatus = 
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'refunded'
  | 'returned';

export interface OrderItem {
  id: string;
  productId: string;
  variantId?: string;
  quantity: number;
  price: number;
  totalPrice: number;
  product: OrderProduct;
  customization?: ProductCustomization;
  status: 'pending' | 'fulfilled' | 'cancelled' | 'returned';
}

export interface OrderProduct {
  id: string;
  name: string;
  image: string;
  sku: string;
  brand: string;
  variant?: OrderProductVariant;
}

export interface OrderProductVariant {
  id: string;
  name: string;
  attributes: { [key: string]: string };
}

export interface ProductCustomization {
  type: 'engraving' | 'color' | 'size' | 'other';
  description: string;
  value: string;
  additionalCost: number;
}

export interface OrderAddress {
  firstName: string;
  lastName: string;
  company?: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone?: string;
  email?: string;
}

export interface OrderPayment {
  method: PaymentMethod;
  status: PaymentStatus;
  transactionId?: string;
  gateway: PaymentGateway;
  gatewayTransactionId?: string;
  gatewayResponse?: any;
  authorizedAt?: Date;
  capturedAt?: Date;
  refundedAt?: Date;
  failureReason?: string;
}

export type PaymentMethod = 
  | 'credit_card'
  | 'debit_card'
  | 'paypal'
  | 'apple_pay'
  | 'google_pay'
  | 'buy_now_pay_later'
  | 'bank_transfer'
  | 'cash_on_delivery';

export type PaymentStatus = 
  | 'pending'
  | 'authorized'
  | 'captured'
  | 'failed'
  | 'cancelled'
  | 'refunded'
  | 'partially_refunded';

export type PaymentGateway = 
  | 'stripe'
  | 'paypal'
  | 'square'
  | 'adyen'
  | 'authorizenet'
  | 'braintree';

export interface OrderTotals {
  subtotal: number;
  taxAmount: number;
  shippingAmount: number;
  discountAmount: number;
  totalAmount: number;
  currency: string;
  paidAmount: number;
  refundedAmount: number;
  dueAmount: number;
  appliedDiscounts: AppliedDiscount[];
}

export interface AppliedDiscount {
  code: string;
  type: 'percentage' | 'fixed' | 'shipping' | 'buy_x_get_y';
  amount: number;
  description: string;
}

export interface OrderTracking {
  id: string;
  status: OrderStatus;
  description: string;
  location?: string;
  timestamp: Date;
  carrier?: string;
  trackingNumber?: string;
  estimatedDelivery?: Date;
  actualDelivery?: Date;
  events: TrackingEvent[];
}

export interface TrackingEvent {
  id: string;
  status: string;
  description: string;
  location: string;
  timestamp: Date;
}

export interface OrderTimelineEvent {
  id: string;
  type: 'status_change' | 'payment' | 'shipping' | 'communication' | 'system';
  title: string;
  description: string;
  timestamp: Date;
  userId?: string;
  metadata?: { [key: string]: any };
}

export interface CreateOrderRequest {
  shippingAddressId: string;
  billingAddressId: string;
  paymentMethodId: string;
  shippingMethodId: string;
  couponCode?: string;
  specialInstructions?: string;
  saveForFuture?: boolean;
}

export interface UpdateOrderRequest {
  status?: OrderStatus;
  shippingAddress?: OrderAddress;
  notes?: string;
  metadata?: { [key: string]: any };
}

export interface OrderSearchParams {
  userId?: string;
  status?: OrderStatus;
  dateFrom?: Date;
  dateTo?: Date;
  orderNumber?: string;
  email?: string;
  page?: number;
  limit?: number;
  sortBy?: 'createdAt' | 'totalAmount' | 'status';
  sortOrder?: 'asc' | 'desc';
}

export interface OrderSearchResult {
  orders: Order[];
  totalCount: number;
  currentPage: number;
  totalPages: number;
  summary: {
    totalOrders: number;
    totalValue: number;
    averageOrderValue: number;
    statusDistribution: { [key in OrderStatus]: number };
  };
}

export interface CancelOrderRequest {
  reason: string;
  items?: string[]; // Specific items to cancel
  refundMethod?: 'original' | 'store_credit' | 'different_payment';
}

export interface RefundRequest {
  orderId: string;
  amount: number;
  reason: string;
  items?: string[]; // Specific items to refund
  refundMethod: 'original' | 'store_credit' | 'different_payment';
  notes?: string;
}

export interface ReturnRequest {
  orderId: string;
  items: {
    itemId: string;
    quantity: number;
    reason: 'defective' | 'wrong_item' | 'not_as_described' | 'other';
    condition: 'new' | 'opened' | 'used';
    notes?: string;
  }[];
  returnMethod: 'pickup' | 'mail' | 'drop_off';
  refundMethod: 'original' | 'store_credit' | 'different_payment';
}

