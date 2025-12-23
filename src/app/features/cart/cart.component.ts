import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { CartService } from '../../../core/services/cart.service';
import { Cart, CartItem } from '../../../core/models/cart.model';

@Component({
  selector: 'app-cart',
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.scss']
})
export class CartComponent implements OnInit, OnDestroy {
  cartItems: CartItem[] = [];
  loading = false;
  private destroy$ = new Subject<void>();

  constructor(
    private cartService: CartService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadCart();
    this.setupCartSubscription();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadCart(): void {
    this.loading = true;
    // For development, using mock data
    this.cartItems = this.cartService.getMockCartItems();
    this.loading = false;
  }

  private setupCartSubscription(): void {
    this.cartService.cart$
      .pipe(takeUntil(this.destroy$))
      .subscribe(cart => {
        if (cart) {
          this.cartItems = cart.items;
        }
      });
  }

  updateQuantity(itemId: string, quantity: number): void {
    if (quantity < 1) return;
    
    try {
      this.cartService.updateItemQuantity(itemId, quantity);
    } catch (error) {
      console.error('Error updating quantity:', error);
    }
  }

  removeItem(itemId: string): void {
    try {
      this.cartService.removeItem(itemId);
    } catch (error) {
      console.error('Error removing item:', error);
    }
  }

  proceedToCheckout(): void {
    this.router.navigate(['/checkout']);
  }

  trackByCartItemId(index: number, item: CartItem): string {
    return item.id;
  }

  getTotalItems(): number {
    return this.cartItems.reduce((total, item) => total + item.quantity, 0);
  }

  getSubtotal(): number {
    return this.cartItems.reduce((total, item) => total + item.totalPrice, 0);
  }

  getShippingCost(): number {
    const subtotal = this.getSubtotal();
    return subtotal > 50 ? 0 : 9.99; // Free shipping over $50
  }

  getDiscountAmount(): number {
    return 0; // No discounts for now
  }

  getTotal(): number {
    return this.getSubtotal() + this.getShippingCost() - this.getDiscountAmount();
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  }
}

