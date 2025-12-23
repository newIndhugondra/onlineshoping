import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, throwError } from 'rxjs';
import { map, tap, catchError } from 'rxjs/operators';
import { 
  Cart, 
  CartItem, 
  CartSummary, 
  AddToCartRequest, 
  UpdateCartItemRequest, 
  RemoveCartItemRequest,
  ApplyCouponRequest,
  WishlistItem,
  Wishlist 
} from '../models/cart.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private readonly API_URL = environment.apiUrl;
  private readonly CART_KEY = environment.storage.cartKey;

  private cartSubject = new BehaviorSubject<Cart | null>(null);
  private wishlistSubject = new BehaviorSubject<WishlistItem[]>([]);

  public cart$ = this.cartSubject.asObservable();
  public wishlist$ = this.wishlistSubject.asObservable();

  constructor(private http: HttpClient) {
    this.loadCartFromStorage();
    this.loadWishlist();
  }

  // Cart Operations
  addToCart(request: AddToCartRequest): Observable<Cart> {
    return this.http.post<Cart>(`${this.API_URL}/cart/add`, request)
      .pipe(
        tap(cart => {
          this.cartSubject.next(cart);
          this.saveCartToStorage(cart);
        }),
        catchError(this.handleError)
      );
  }

  updateCartItem(request: UpdateCartItemRequest): Observable<Cart> {
    return this.http.put<Cart>(`${this.API_URL}/cart/item`, request)
      .pipe(
        tap(cart => {
          this.cartSubject.next(cart);
          this.saveCartToStorage(cart);
        }),
        catchError(this.handleError)
      );
  }

  removeFromCart(request: RemoveCartItemRequest): Observable<Cart> {
    return this.http.delete<Cart>(`${this.API_URL}/cart/item/${request.itemId}`)
      .pipe(
        tap(cart => {
          this.cartSubject.next(cart);
          this.saveCartToStorage(cart);
        }),
        catchError(this.handleError)
      );
  }

  clearCart(): Observable<Cart> {
    return this.http.delete<Cart>(`${this.API_URL}/cart/clear`)
      .pipe(
        tap(cart => {
          this.cartSubject.next(cart);
          this.saveCartToStorage(cart);
        }),
        catchError(this.handleError)
      );
  }

  applyCoupon(request: ApplyCouponRequest): Observable<Cart> {
    return this.http.post<Cart>(`${this.API_URL}/cart/coupon`, request)
      .pipe(
        tap(cart => {
          this.cartSubject.next(cart);
          this.saveCartToStorage(cart);
        }),
        catchError(this.handleError)
      );
  }

  removeCoupon(): Observable<Cart> {
    return this.http.delete<Cart>(`${this.API_URL}/cart/coupon`)
      .pipe(
        tap(cart => {
          this.cartSubject.next(cart);
          this.saveCartToStorage(cart);
        }),
        catchError(this.handleError)
      );
  }

  getCart(): Observable<Cart> {
    return this.http.get<Cart>(`${this.API_URL}/cart`)
      .pipe(
        tap(cart => {
          this.cartSubject.next(cart);
          this.saveCartToStorage(cart);
        }),
        catchError(this.handleError)
      );
  }

  getCartSummary(): Observable<CartSummary> {
    return this.http.get<CartSummary>(`${this.API_URL}/cart/summary`)
      .pipe(catchError(this.handleError));
  }

  estimateShipping(postalCode: string): Observable<{ cost: number; estimatedDays: { min: number; max: number } }> {
    return this.http.post<{ cost: number; estimatedDays: { min: number; max: number } }>(
      `${this.API_URL}/cart/shipping-estimate`, { postalCode }
    ).pipe(catchError(this.handleError));
  }

  // Wishlist Operations
  addToWishlist(productId: string): Observable<WishlistItem> {
    return this.http.post<WishlistItem>(`${this.API_URL}/wishlist`, { productId })
      .pipe(
        tap(() => this.loadWishlist()),
        catchError(this.handleError)
      );
  }

  removeFromWishlist(productId: string): Observable<{ success: boolean }> {
    return this.http.delete<{ success: boolean }>(`${this.API_URL}/wishlist/${productId}`)
      .pipe(
        tap(() => this.loadWishlist()),
        catchError(this.handleError)
      );
  }

  moveToCart(productId: string): Observable<Cart> {
    return this.http.post<Cart>(`${this.API_URL}/wishlist/move-to-cart`, { productId })
      .pipe(
        tap(cart => {
          this.cartSubject.next(cart);
          this.saveCartToStorage(cart);
          this.loadWishlist();
        }),
        catchError(this.handleError)
      );
  }

  getWishlist(): Observable<WishlistItem[]> {
    return this.http.get<WishlistItem[]>(`${this.API_URL}/wishlist`)
      .pipe(
        tap(wishlist => this.wishlistSubject.next(wishlist)),
        catchError(this.handleError)
      );
  }

  // Utility Methods
  getCurrentCart(): Cart | null {
    return this.cartSubject.value;
  }

  getCurrentWishlist(): WishlistItem[] {
    return this.wishlistSubject.value;
  }

  getCartItemCount(): number {
    const cart = this.cartSubject.value;
    return cart ? cart.items.reduce((count, item) => count + item.quantity, 0) : 0;
  }

  getCartTotal(): number {
    const cart = this.cartSubject.value;
    return cart ? cart.totalAmount : 0;
  }

  isInCart(productId: string, variantId?: string): boolean {
    const cart = this.cartSubject.value;
    if (!cart) return false;
    
    return cart.items.some(item => 
      item.productId === productId && (!variantId || item.variantId === variantId)
    );
  }

  getCartItemQuantity(productId: string, variantId?: string): number {
    const cart = this.cartSubject.value;
    if (!cart) return 0;
    
    const item = cart.items.find(item => 
      item.productId === productId && (!variantId || item.variantId === variantId)
    );
    
    return item ? item.quantity : 0;
  }

  isInWishlist(productId: string): boolean {
    const wishlist = this.wishlistSubject.value;
    return wishlist.some(item => item.productId === productId);
  }

  // Local Storage Management
  private saveCartToStorage(cart: Cart): void {
    try {
      localStorage.setItem(this.CART_KEY, JSON.stringify(cart));
    } catch (error) {
      console.warn('Failed to save cart to localStorage:', error);
    }
  }

  private loadCartFromStorage(): void {
    try {
      const cartData = localStorage.getItem(this.CART_KEY);
      if (cartData) {
        const cart = JSON.parse(cartData);
        this.cartSubject.next(cart);
      }
    } catch (error) {
      console.warn('Failed to load cart from localStorage:', error);
      localStorage.removeItem(this.CART_KEY);
    }
  }

  private loadWishlist(): void {
    this.getWishlist().subscribe({
      next: (wishlist) => this.wishlistSubject.next(wishlist),
      error: (error) => console.warn('Failed to load wishlist:', error)
    });
  }

  // Guest Cart Management
  createGuestCart(): Observable<Cart> {
    return this.http.post<Cart>(`${this.API_URL}/cart/guest`, {})
      .pipe(
        tap(cart => {
          this.cartSubject.next(cart);
          this.saveCartToStorage(cart);
        }),
        catchError(this.handleError)
      );
  }

  mergeGuestCart(userId: string): Observable<Cart> {
    return this.http.post<Cart>(`${this.API_URL}/cart/merge`, { userId })
      .pipe(
        tap(cart => {
          this.cartSubject.next(cart);
          this.saveCartToStorage(cart);
        }),
        catchError(this.handleError)
      );
  }

  // Mock Data for Development
  getMockCart(): Cart {
    return {
      id: '1',
      sessionId: 'guest-session-123',
      items: [],
      subtotal: 0,
      taxAmount: 0,
      shippingAmount: 0,
      discountAmount: 0,
      totalAmount: 0,
      currency: 'USD',
      appliedDiscounts: [],
      createdAt: new Date(),
      updatedAt: new Date()
    };
  }

  getMockCartItems(): CartItem[] {
    return [
      {
        id: 'item-1',
        productId: 'prod-1',
        quantity: 2,
        price: 29.99,
        totalPrice: 59.98,
        addedAt: new Date(),
        isSavedForLater: false,
        product: {
          id: 'prod-1',
          name: 'Sample Product 1',
          image: 'https://via.placeholder.com/150x150?text=Product+1',
          sku: 'SP-001',
          brand: 'Sample Brand'
        }
      },
      {
        id: 'item-2',
        productId: 'prod-2',
        quantity: 1,
        price: 49.99,
        totalPrice: 49.99,
        addedAt: new Date(),
        isSavedForLater: false,
        product: {
          id: 'prod-2',
          name: 'Sample Product 2',
          image: 'https://via.placeholder.com/150x150?text=Product+2',
          sku: 'SP-002',
          brand: 'Sample Brand'
        }
      }
    ];
  }

  // Component-specific methods
  updateItemQuantity(itemId: string, quantity: number): void {
    const cart = this.getCurrentCart();
    if (!cart) return;

    const item = cart.items.find(item => item.id === itemId);
    if (!item) return;

    item.quantity = quantity;
    item.totalPrice = item.price * quantity;
    
    // Recalculate totals
    cart.subtotal = cart.items.reduce((sum, item) => sum + item.totalPrice, 0);
    cart.totalAmount = cart.subtotal + cart.taxAmount + cart.shippingAmount - cart.discountAmount;
    
    this.cartSubject.next(cart);
    this.saveCartToStorage(cart);
  }

  removeItem(itemId: string): void {
    const cart = this.getCurrentCart();
    if (!cart) return;

    cart.items = cart.items.filter(item => item.id !== itemId);
    
    // Recalculate totals
    cart.subtotal = cart.items.reduce((sum, item) => sum + item.totalPrice, 0);
    cart.totalAmount = cart.subtotal + cart.taxAmount + cart.shippingAmount - cart.discountAmount;
    
    this.cartSubject.next(cart);
    this.saveCartToStorage(cart);
  }

  private handleError(error: any): Observable<never> {
    let errorMessage = 'An error occurred while processing your request';
    
    if (error.error?.message) {
      errorMessage = error.error.message;
    } else if (error.message) {
      errorMessage = error.message;
    }
    
    console.error('Cart Service Error:', error);
    return throwError(errorMessage);
  }
}

