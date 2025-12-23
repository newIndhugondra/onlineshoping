import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';
import { User } from '../../../core/models/user.model';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent {
  @Input() currentUser: User | null = null;
  @Input() cartItemCount = 0;
  @Output() logout = new EventEmitter<void>();

  isMenuOpen = false;
  searchQuery = '';
  showUserMenu = false;

  constructor(private router: Router) {}

  toggleMenu(): void {
    this.isMenuOpen = !this.isMenuOpen;
  }

  toggleUserMenu(): void {
    this.showUserMenu = !this.showUserMenu;
  }

  onSearch(): void {
    if (this.searchQuery.trim()) {
      this.router.navigate(['/products'], { queryParams: { search: this.searchQuery } });
      this.searchQuery = '';
    }
  }

  onLogout(): void {
    this.logout.emit();
    this.showUserMenu = false;
  }

  navigateTo(path: string): void {
    this.router.navigate([path]);
    this.isMenuOpen = false;
  }
}

