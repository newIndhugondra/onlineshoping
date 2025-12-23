export interface Product {
  id: string;
  name: string;
  description: string;
  shortDescription: string;
  sku: string;
  barcode?: string;
  category: ProductCategory;
  brand: string;
  images: ProductImage[];
  price: ProductPrice;
  inventory: ProductInventory;
  specifications: ProductSpecification[];
  variants: ProductVariant[];
  rating: ProductRating;
  reviews: ProductReview[];
  tags: string[];
  seoData: SEOData;
  isActive: boolean;
  isFeatured: boolean;
  isDigital: boolean;
  weight?: number;
  dimensions?: ProductDimensions;
  shippingInfo: ShippingInfo;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProductCategory {
  id: string;
  name: string;
  slug: string;
  parentId?: string;
  level: number;
  image?: string;
  isActive: boolean;
  sortOrder: number;
}

export interface ProductImage {
  id: string;
  url: string;
  altText: string;
  isPrimary: boolean;
  sortOrder: number;
}

export interface ProductPrice {
  basePrice: number;
  salePrice?: number;
  costPrice?: number;
  currency: string;
  taxIncluded: boolean;
  taxRate: number;
  discountPercentage?: number;
  validFrom?: Date;
  validTo?: Date;
}

export interface ProductInventory {
  inStock: boolean;
  stockQuantity: number;
  lowStockThreshold: number;
  allowBackorder: boolean;
  trackQuantity: boolean;
  reservedQuantity: number;
  availableQuantity: number;
}

export interface ProductSpecification {
  id: string;
  name: string;
  value: string;
  unit?: string;
  group?: string;
  sortOrder: number;
}

export interface ProductVariant {
  id: string;
  name: string;
  sku: string;
  price: ProductPrice;
  inventory: ProductInventory;
  attributes: VariantAttribute[];
  images: ProductImage[];
  isDefault: boolean;
}

export interface VariantAttribute {
  name: string;
  value: string;
  type: 'color' | 'size' | 'material' | 'style' | 'other';
}

export interface ProductRating {
  averageRating: number;
  totalReviews: number;
  ratingDistribution: {
    5: number;
    4: number;
    3: number;
    2: number;
    1: number;
  };
}

export interface ProductReview {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  rating: number;
  title: string;
  comment: string;
  images?: string[];
  isVerified: boolean;
  isApproved: boolean;
  helpful: number;
  notHelpful: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface SEOData {
  metaTitle: string;
  metaDescription: string;
  metaKeywords: string[];
  canonicalUrl?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  ogType?: string;
  twitterCard?: string;
  twitterTitle?: string;
  twitterDescription?: string;
  twitterImage?: string;
}

export interface ProductDimensions {
  length: number;
  width: number;
  height: number;
  unit: 'cm' | 'in';
}

export interface ShippingInfo {
  weight: number;
  dimensions: ProductDimensions;
  shippingClass: string;
  freeShipping: boolean;
  shippingCost?: number;
  estimatedDelivery: {
    min: number;
    max: number;
    unit: 'days';
  };
}

export interface ProductFilter {
  categories?: string[];
  brands?: string[];
  priceRange?: {
    min: number;
    max: number;
  };
  rating?: number;
  inStock?: boolean;
  onSale?: boolean;
  freeShipping?: boolean;
  tags?: string[];
  attributes?: {
    [key: string]: string[];
  };
}

export interface ProductSearchParams {
  query?: string;
  filters?: ProductFilter;
  sortBy?: 'name' | 'price' | 'rating' | 'newest' | 'popularity';
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export interface ProductSearchResult {
  products: Product[];
  totalCount: number;
  currentPage: number;
  totalPages: number;
  filters: {
    categories: ProductCategory[];
    brands: string[];
    priceRange: {
      min: number;
      max: number;
    };
    rating: number[];
    tags: string[];
  };
}

