import { Component, inject, signal, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { ProductService } from '../../../core/services/product.service';
import { CartService } from '../../../core/services/cart.service';
import { Product } from '../../../core/models/product.model';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [RouterLink, DecimalPipe],
  template: `
    <div class="max-w-6xl mx-auto px-4 py-8">
      <a routerLink="/" class="text-sm text-gray-500 hover:text-trendyol-orange mb-6 inline-block">← Alışverişe Devam Et</a>

      @if (product()) {
        <div class="grid grid-cols-1 md:grid-cols-2 gap-10">
          <!-- Görsel -->
          <div>
            <img [src]="product()!.imageUrl" [alt]="product()!.name" class="w-full rounded-xl object-cover" />
          </div>

          <!-- Bilgiler -->
          <div class="space-y-4">
            <p class="text-sm font-bold text-gray-500 uppercase tracking-widest">{{ product()!.brand }}</p>
            <h1 class="text-2xl font-semibold text-gray-900">{{ product()!.name }}</h1>

            <!-- Fiyat -->
            <div class="flex items-center gap-3">
              <span class="text-3xl font-bold text-trendyol-orange">{{ product()!.price | number:'1.2-2' }} ₺</span>
              @if (product()!.originalPrice > product()!.price) {
                <span class="text-lg text-gray-400 line-through">{{ product()!.originalPrice | number:'1.2-2' }} ₺</span>
                <span class="bg-red-100 text-red-600 text-sm px-2 py-1 rounded font-semibold">
                  %{{ discountPercent() }} İndirim
                </span>
              }
            </div>

            <!-- Özellikler -->
            <div class="border-t border-b border-gray-100 py-4 space-y-2">
              <div class="flex gap-4 text-sm">
                <span class="text-gray-500 w-24">Beden</span>
                <span class="font-medium">{{ product()!.size }}</span>
              </div>
              <div class="flex gap-4 text-sm">
                <span class="text-gray-500 w-24">Renk</span>
                <span class="font-medium">{{ product()!.color }}</span>
              </div>
              <div class="flex gap-4 text-sm">
                <span class="text-gray-500 w-24">Malzeme</span>
                <span class="font-medium">{{ product()!.material }}</span>
              </div>
              <div class="flex gap-4 text-sm">
                <span class="text-gray-500 w-24">Sezon</span>
                <span class="font-medium">{{ product()!.season }}</span>
              </div>
              <div class="flex gap-4 text-sm">
                <span class="text-gray-500 w-24">Stok</span>
                <span class="font-medium">{{ product()!.stockQuantity }} adet</span>
              </div>
            </div>

            <p class="text-sm text-gray-600 leading-relaxed">{{ product()!.description }}</p>

            <button (click)="addToCart()" class="btn-primary w-full py-3 text-base">
              @if (added()) { ✓ Sepete Eklendi } @else { Sepete Ekle }
            </button>
          </div>
        </div>
      } @else if (loading()) {
        <div class="text-center py-20 text-gray-400">Yükleniyor...</div>
      }
    </div>
  `
})
export class ProductDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private productService = inject(ProductService);
  private cartService = inject(CartService);

  product = signal<Product | null>(null);
  loading = signal(true);
  added = signal(false);

  discountPercent = () => {
    const p = this.product();
    if (!p || p.originalPrice <= p.price) return 0;
    return Math.round((1 - p.price / p.originalPrice) * 100);
  };

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.productService.getById(id).subscribe({
      next: p => { this.product.set(p); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  addToCart() {
    const p = this.product();
    if (!p) return;
    this.cartService.addToCart(p.id).subscribe(() => {
      this.added.set(true);
      setTimeout(() => this.added.set(false), 2000);
    });
  }
}
