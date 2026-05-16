import { Component, Input, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { Product } from '../../../../core/models/product.model';
import { CartService } from '../../../../core/services/cart.service';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [RouterLink, DecimalPipe],
  template: `
    <div class="card overflow-hidden hover:shadow-md transition-shadow cursor-pointer group">
      <a [routerLink]="['/products', product.id]">
        <div class="relative overflow-hidden">
          <img
            [src]="product.imageUrl"
            [alt]="product.name"
            class="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
          @if (discountPercent > 0) {
            <span class="absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">
              %{{ discountPercent }} İndirim
            </span>
          }
        </div>

        <div class="p-3">
          <p class="text-xs text-gray-500 font-medium uppercase tracking-wide">{{ product.brand }}</p>
          <p class="text-sm font-medium text-gray-800 mt-1 line-clamp-2">{{ product.name }}</p>
          <p class="text-xs text-gray-400 mt-1">{{ product.size }}</p>

          <div class="flex items-center gap-2 mt-2">
            <span class="text-lg font-bold text-trendyol-orange">{{ product.price | number:'1.2-2' }} ₺</span>
            @if (discountPercent > 0) {
              <span class="text-sm text-gray-400 line-through">{{ product.originalPrice | number:'1.2-2' }} ₺</span>
            }
          </div>
        </div>
      </a>

      <div class="px-3 pb-3">
        <button
          (click)="addToCart($event)"
          class="btn-secondary w-full text-sm"
        >
          Sepete Ekle
        </button>
      </div>
    </div>
  `
})
export class ProductCardComponent {
  @Input({ required: true }) product!: Product;
  private cartService = inject(CartService);

  get discountPercent(): number {
    if (this.product.originalPrice <= this.product.price) return 0;
    return Math.round((1 - this.product.price / this.product.originalPrice) * 100);
  }

  addToCart(e: Event) {
    e.preventDefault();
    this.cartService.addToCart(this.product.id).subscribe();
  }
}
