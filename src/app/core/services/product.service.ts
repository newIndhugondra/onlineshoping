import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, BehaviorSubject, throwError } from 'rxjs';
import { map, tap, catchError } from 'rxjs/operators';
import { 
  Product, 
  ProductCategory, 
  ProductSearchParams, 
  ProductSearchResult,
  ProductFilter 
} from '../models/product.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private readonly API_URL = environment.apiUrl;
  private readonly FEATURED_PRODUCTS_KEY = 'featured_products';
  private readonly CATEGORIES_KEY = 'product_categories';

  // Subjects for real-time updates
  private featuredProductsSubject = new BehaviorSubject<Product[]>([]);
  private categoriesSubject = new BehaviorSubject<ProductCategory[]>([]);

  public featuredProducts$ = this.featuredProductsSubject.asObservable();
  public categories$ = this.categoriesSubject.asObservable();

  constructor(private http: HttpClient) {
    this.loadInitialData();
  }

  // Product Search and Listing
  searchProducts(params: ProductSearchParams): Observable<ProductSearchResult> {
    let httpParams = new HttpParams();
    
    if (params.query) {
      httpParams = httpParams.set('query', params.query);
    }
    if (params.sortBy) {
      httpParams = httpParams.set('sortBy', params.sortBy);
    }
    if (params.sortOrder) {
      httpParams = httpParams.set('sortOrder', params.sortOrder);
    }
    if (params.page) {
      httpParams = httpParams.set('page', params.page.toString());
    }
    if (params.limit) {
      httpParams = httpParams.set('limit', params.limit.toString());
    }

    if (params.filters) {
      if (params.filters.categories) {
        httpParams = httpParams.set('categories', params.filters.categories.join(','));
      }
      if (params.filters.brands) {
        httpParams = httpParams.set('brands', params.filters.brands.join(','));
      }
      if (params.filters.priceRange) {
        httpParams = httpParams.set('minPrice', params.filters.priceRange.min.toString());
        httpParams = httpParams.set('maxPrice', params.filters.priceRange.max.toString());
      }
      if (params.filters.rating) {
        httpParams = httpParams.set('rating', params.filters.rating.toString());
      }
      if (params.filters.inStock !== undefined) {
        httpParams = httpParams.set('inStock', params.filters.inStock.toString());
      }
      if (params.filters.onSale !== undefined) {
        httpParams = httpParams.set('onSale', params.filters.onSale.toString());
      }
      if (params.filters.freeShipping !== undefined) {
        httpParams = httpParams.set('freeShipping', params.filters.freeShipping.toString());
      }
      if (params.filters.tags) {
        httpParams = httpParams.set('tags', params.filters.tags.join(','));
      }
    }

    return this.http.get<ProductSearchResult>(`${this.API_URL}/products/search`, { params: httpParams })
      .pipe(catchError(this.handleError));
  }

  // Single Product Operations
  getProduct(id: string): Observable<Product> {
    return this.http.get<Product>(`${this.API_URL}/products/${id}`)
      .pipe(catchError(this.handleError));
  }

  getProductsByIds(ids: string[]): Observable<Product[]> {
    const params = new HttpParams().set('ids', ids.join(','));
    return this.http.get<Product[]>(`${this.API_URL}/products/batch`, { params })
      .pipe(catchError(this.handleError));
  }

  getFeaturedProducts(): Observable<Product[]> {
    // First try to get from cache
    const cached = localStorage.getItem(this.FEATURED_PRODUCTS_KEY);
    if (cached) {
      const products = JSON.parse(cached);
      this.featuredProductsSubject.next(products);
    }

    return this.http.get<Product[]>(`${this.API_URL}/products/featured`)
      .pipe(
        tap(products => {
          this.featuredProductsSubject.next(products);
          localStorage.setItem(this.FEATURED_PRODUCTS_KEY, JSON.stringify(products));
        }),
        catchError(this.handleError)
      );
  }

  getRelatedProducts(productId: string, limit: number = 4): Observable<Product[]> {
    const params = new HttpParams()
      .set('limit', limit.toString());
    
    return this.http.get<Product[]>(`${this.API_URL}/products/${productId}/related`, { params })
      .pipe(catchError(this.handleError));
  }

  // Categories
  getCategories(): Observable<ProductCategory[]> {
    // First try to get from cache
    const cached = localStorage.getItem(this.CATEGORIES_KEY);
    if (cached) {
      const categories = JSON.parse(cached);
      this.categoriesSubject.next(categories);
    }

    return this.http.get<ProductCategory[]>(`${this.API_URL}/categories`)
      .pipe(
        tap(categories => {
          this.categoriesSubject.next(categories);
          localStorage.setItem(this.CATEGORIES_KEY, JSON.stringify(categories));
        }),
        catchError(this.handleError)
      );
  }

  getCategoryById(id: string): Observable<ProductCategory> {
    return this.http.get<ProductCategory>(`${this.API_URL}/categories/${id}`)
      .pipe(catchError(this.handleError));
  }

  getProductsByCategory(categoryId: string, page: number = 1, limit: number = 12): Observable<ProductSearchResult> {
    const params = new HttpParams()
      .set('categoryId', categoryId)
      .set('page', page.toString())
      .set('limit', limit.toString());

    return this.http.get<ProductSearchResult>(`${this.API_URL}/products/by-category`, { params })
      .pipe(catchError(this.handleError));
  }

  // Brands
  getBrands(): Observable<string[]> {
    return this.http.get<string[]>(`${this.API_URL}/brands`)
      .pipe(catchError(this.handleError));
  }

  getProductsByBrand(brand: string, page: number = 1, limit: number = 12): Observable<ProductSearchResult> {
    const params = new HttpParams()
      .set('brand', brand)
      .set('page', page.toString())
      .set('limit', limit.toString());

    return this.http.get<ProductSearchResult>(`${this.API_URL}/products/by-brand`, { params })
      .pipe(catchError(this.handleError));
  }

  // Reviews
  getProductReviews(productId: string, page: number = 1, limit: number = 10): Observable<any> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('limit', limit.toString());

    return this.http.get<any>(`${this.API_URL}/products/${productId}/reviews`, { params })
      .pipe(catchError(this.handleError));
  }

  addProductReview(productId: string, review: any): Observable<any> {
    return this.http.post<any>(`${this.API_URL}/products/${productId}/reviews`, review)
      .pipe(catchError(this.handleError));
  }

  // Inventory
  checkProductAvailability(productId: string, quantity: number = 1): Observable<{ available: boolean; message: string }> {
    const params = new HttpParams().set('quantity', quantity.toString());
    
    return this.http.get<{ available: boolean; message: string }>(
      `${this.API_URL}/products/${productId}/availability`, { params }
    ).pipe(catchError(this.handleError));
  }

  // Wishlist Integration
  addToWishlist(productId: string): Observable<{ success: boolean; message: string }> {
    return this.http.post<{ success: boolean; message: string }>(
      `${this.API_URL}/wishlist/add`, { productId }
    ).pipe(catchError(this.handleError));
  }

  removeFromWishlist(productId: string): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(
      `${this.API_URL}/wishlist/remove/${productId}`
    ).pipe(catchError(this.handleError));
  }

  getWishlistProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(`${this.API_URL}/wishlist/products`)
      .pipe(catchError(this.handleError));
  }

  isInWishlist(productId: string): Observable<{ inWishlist: boolean }> {
    return this.http.get<{ inWishlist: boolean }>(
      `${this.API_URL}/wishlist/check/${productId}`
    ).pipe(catchError(this.handleError));
  }

  // Admin Methods (if user has admin permissions)
  createProduct(product: Partial<Product>): Observable<Product> {
    return this.http.post<Product>(`${this.API_URL}/products`, product)
      .pipe(catchError(this.handleError));
  }

  updateProduct(id: string, product: Partial<Product>): Observable<Product> {
    return this.http.put<Product>(`${this.API_URL}/products/${id}`, product)
      .pipe(catchError(this.handleError));
  }

  deleteProduct(id: string): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(`${this.API_URL}/products/${id}`)
      .pipe(catchError(this.handleError));
  }

  // Utility Methods
  getProductBySlug(slug: string): Observable<Product> {
    return this.http.get<Product>(`${this.API_URL}/products/by-slug/${slug}`)
      .pipe(catchError(this.handleError));
  }

  getProductPriceRange(): Observable<{ min: number; max: number }> {
    return this.http.get<{ min: number; max: number }>(`${this.API_URL}/products/price-range`)
      .pipe(catchError(this.handleError));
  }

  // Mock Data for Development
  getMockProducts(): Product[] {
    return [
      {
        id: '1',
        name: 'Premium Wireless Headphones',
        description: 'High-quality wireless headphones with noise cancellation and premium sound quality.',
        shortDescription: 'Wireless headphones with noise cancellation',
        sku: 'WH-001',
        category: { id: '1', name: 'Electronics', slug: 'electronics', level: 1, isActive: true, sortOrder: 1 },
        brand: 'AudioTech',
        images: [
          { id: '1', url: '/assets/images/headphones-1.jpg', altText: 'Wireless Headphones', isPrimary: true, sortOrder: 1 }
        ],
        price: {
          basePrice: 299.99,
          salePrice: 249.99,
          currency: 'USD',
          taxIncluded: true,
          taxRate: 0.08
        },
        inventory: {
          inStock: true,
          stockQuantity: 150,
          lowStockThreshold: 10,
          allowBackorder: false,
          trackQuantity: true,
          reservedQuantity: 5,
          availableQuantity: 145
        },
        specifications: [
          { id: '1', name: 'Battery Life', value: '30', unit: 'hours', group: 'Performance', sortOrder: 1 }
        ],
        variants: [],
        rating: {
          averageRating: 4.5,
          totalReviews: 128,
          ratingDistribution: { 5: 64, 4: 32, 3: 16, 2: 8, 1: 8 }
        },
        reviews: [],
        tags: ['wireless', 'noise-cancelling', 'premium'],
        seoData: {
          metaTitle: 'Premium Wireless Headphones',
          metaDescription: 'High-quality wireless headphones',
          metaKeywords: ['headphones', 'wireless', 'audio']
        },
        isActive: true,
        isFeatured: true,
        isDigital: false,
        shippingInfo: {
          weight: 0.5,
          dimensions: { length: 20, width: 18, height: 8, unit: 'cm' },
          shippingClass: 'standard',
          freeShipping: true,
          estimatedDelivery: { min: 2, max: 5, unit: 'days' }
        },
        createdAt: new Date(),
        updatedAt: new Date()
      }
      // Add more mock products as needed
    ];
  }

  private loadInitialData(): void {
    // Load featured products and categories from localStorage or API
    const featuredProducts = localStorage.getItem(this.FEATURED_PRODUCTS_KEY);
    if (featuredProducts) {
      this.featuredProductsSubject.next(JSON.parse(featuredProducts));
    }

    const categories = localStorage.getItem(this.CATEGORIES_KEY);
    if (categories) {
      this.categoriesSubject.next(JSON.parse(categories));
    }
  }

  private handleError(error: any): Observable<never> {
    let errorMessage = 'An error occurred while fetching products';
    
    if (error.error?.message) {
      errorMessage = error.error.message;
    } else if (error.message) {
      errorMessage = error.message;
    }
    
    console.error('Product Service Error:', error);
    return throwError(errorMessage);
  }
}

