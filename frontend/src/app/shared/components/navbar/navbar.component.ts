import { Component, inject, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { CartService } from '../../../core/services/cart.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink],
  template: `
    <nav class="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div class="max-w-7xl mx-auto px-4 flex items-center justify-between h-16">
        <!-- Logo -->
        <a routerLink="/" class="flex items-center gap-2">
          <span class="text-2xl font-bold text-trendyol-orange">trendyol</span>
          <span class="text-xs text-gray-500 hidden sm:block">erkek giyim</span>
        </a>

        <!-- Arama (mock UI) -->
        <div class="flex-1 max-w-xl mx-6 hidden md:block">
          <div class="relative">
            <input
              type="text"
              placeholder="Ürün, kategori veya marka ara"
              class="w-full border border-gray-300 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-trendyol-orange"
              readonly
            />
            <svg class="absolute right-3 top-2.5 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
            </svg>
          </div>
        </div>

        <!-- Aksiyonlar -->
        <div class="flex items-center gap-4">
          <!-- AI Asistan -->
          <a routerLink="/chat" class="flex flex-col items-center text-gray-600 hover:text-trendyol-orange transition-colors">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"/>
            </svg>
            <span class="text-xs hidden sm:block">AI Asistan</span>
          </a>

          <!-- Profil -->
          <a routerLink="/profile" class="flex flex-col items-center text-gray-600 hover:text-trendyol-orange transition-colors">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
            </svg>
            <span class="text-xs hidden sm:block">{{ auth.username() }}</span>
          </a>

          <!-- Sepet -->
          <a routerLink="/cart" class="relative flex flex-col items-center text-gray-600 hover:text-trendyol-orange transition-colors">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/>
            </svg>
            @if (itemCount() > 0) {
              <span class="absolute -top-1 -right-1 bg-trendyol-orange text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                {{ itemCount() }}
              </span>
            }
            <span class="text-xs hidden sm:block">Sepetim</span>
          </a>

          <!-- Çıkış -->
          <button (click)="auth.logout()" class="text-gray-500 hover:text-red-500 text-sm hidden sm:block transition-colors">
            Çıkış
          </button>
        </div>
      </div>
    </nav>
  `
})
export class NavbarComponent {
  auth = inject(AuthService);
  private cartService = inject(CartService);
  itemCount = computed(() => this.cartService.itemCount);
}
