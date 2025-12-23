import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { ProductService } from '../../core/services/product.service';
import { CartService } from '../../core/services/cart.service';
import { Product, ProductCategory } from '../../core/models/product.model';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit, OnDestroy {
  featuredProducts: Product[] = [];
  categories: ProductCategory[] = [];
  isLoading = true;
  private destroy$ = new Subject<void>();

  constructor(
    private productService: ProductService,
    private cartService: CartService
  ) {}

  ngOnInit(): void {
    this.loadFeaturedProducts();
    this.loadCategories();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadFeaturedProducts(): void {
    this.isLoading = true;
    this.productService.getFeaturedProducts()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (products) => {
          this.featuredProducts = products;
          this.isLoading = false;
        },
        error: () => {
          this.isLoading = false;
        }
      });
  }

  private loadCategories(): void {
    this.productService.getCategories()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (categories) => {
          this.categories = categories;
        }
      });
  }

  addToCart(product: Product): void {
    this.cartService.addToCart({
      productId: product.id,
      quantity: 1,
      variantId: product.variants[0]?.id
    });
  }

  addToWishlist(product: Product): void {
    this.cartService.addToWishlist(product.id);
  }

  getProductImageUrl(product: Product): string {
    return product.images.find(img => img.isPrimary)?.url || '/assets/images/product-placeholder.jpg';
  }

  getStarArray(rating: number): number[] {
    return Array(Math.floor(rating)).fill(0);
  }

  getEmptyStarArray(rating: number): number[] {
    return Array(5 - Math.floor(rating)).fill(0);
  }

  getCategoryProductCount(categoryId: string): number {
    // Mock implementation - would normally get from service
    return Math.floor(Math.random() * 100) + 1;
  }
}

