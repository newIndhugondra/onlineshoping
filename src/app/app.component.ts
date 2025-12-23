import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil, filter } from 'rxjs/operators';
import { AuthService } from './core/services/auth.service';
import { CartService } from './core/services/cart.service';
import { User } from './core/models/user.model';
import { Cart } from './core/models/cart.model';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit, OnDestroy {
  title = 'OSS - Online Shopping System';
  
  currentUser: User | null = null;
  cartItemCount = 0;
  isLoading = false;
  private destroy$ = new Subject<void>();

  constructor(
    private authService: AuthService,
    private cartService: CartService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.initializeAuth();
    this.setupRouterSubscription();
    this.setupCartSubscription();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initializeAuth(): void {
    this.authService.currentUser$
      .pipe(takeUntil(this.destroy$))
      .subscribe(user => {
        this.currentUser = user;
      });
  }

  private setupRouterSubscription(): void {
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntil(this.destroy$)
      )
      .subscribe((event: NavigationEnd) => {
        // Handle route changes, update page title, etc.
        this.updatePageTitle(event.urlAfterRedirects);
      });
  }

  private setupCartSubscription(): void {
    this.cartService.cart$
      .pipe(takeUntil(this.destroy$))
      .subscribe(cart => {
        this.cartItemCount = this.cartService.getCartItemCount();
      });
  }

  private updatePageTitle(url: string): void {
    let title = 'OSS - Online Shopping System';
    
    if (url.includes('/products')) {
      title = 'Products - OSS';
    } else if (url.includes('/cart')) {
      title = 'Shopping Cart - OSS';
    } else if (url.includes('/checkout')) {
      title = 'Checkout - OSS';
    } else if (url.includes('/orders')) {
      title = 'My Orders - OSS';
    } else if (url.includes('/profile')) {
      title = 'Profile - OSS';
    } else if (url.includes('/auth/login')) {
      title = 'Login - OSS';
    } else if (url.includes('/auth/register')) {
      title = 'Register - OSS';
    }
    
    document.title = title;
  }

  onLogout(): void {
    this.isLoading = true;
    this.authService.logout().subscribe({
      next: () => {
        this.isLoading = false;
        this.router.navigate(['/home']);
      },
      error: () => {
        this.isLoading = false;
      }
    });
  }
}

