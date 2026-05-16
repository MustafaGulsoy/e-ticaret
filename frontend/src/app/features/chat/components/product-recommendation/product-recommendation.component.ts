import { Component, Input, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { Product } from '../../../../core/models/product.model';
import { CartService } from '../../../../core/services/cart.service';

@Component({
  selector: 'app-product-recommendation',
  standalone: true,
  imports: [DecimalPipe],
  template: `
    <div class="grid grid-cols-2 md:grid-cols-3 gap-3 mt-3">
      @for (product of products; track product.id) {
        <div class="border border-gray-200 rounded-lg overflow-hidden hover:shadow-sm transition-shadow">
          <img [src]="product.imageUrl" [alt]="product.name" class="w-full h-36 object-cover" />
          <div class="p-2">
            <p class="text-xs text-gray-500">{{ product.brand }}</p>
            <p class="text-sm font-medium line-clamp-1">{{ product.name }}</p>
            <p class="text-sm font-bold text-trendyol-orange mt-1">{{ product.price | number:'1.2-2' }} ₺</p>
            <button
              (click)="addToCart(product)"
              class="btn-primary w-full text-xs py-1.5 mt-2"
            >
              Sepete Ekle
            </button>
          </div>
        </div>
      }
    </div>
  `
})
export class ProductRecommendationComponent {
  @Input({ required: true }) products!: Product[];
  private cartService = inject(CartService);

  addToCart(product: Product) {
    this.cartService.addToCart(product.id).subscribe();
  }
}
