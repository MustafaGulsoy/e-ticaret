import { Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { CartService } from '../../core/services/cart.service';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [RouterLink, DecimalPipe],
  template: `
    <div class="max-w-5xl mx-auto px-4 py-8">
      <h1 class="text-2xl font-bold text-gray-900 mb-6">Sepetim</h1>

      @if (cart().items.length === 0) {
        <div class="text-center py-20">
          <div class="text-5xl mb-4">🛒</div>
          <p class="text-gray-500">Sepetiniz boş.</p>
          <a routerLink="/" class="btn-primary inline-block mt-4">Alışverişe Başla</a>
        </div>
      } @else {
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <!-- Ürünler -->
          <div class="lg:col-span-2 space-y-4">
            @for (item of cart().items; track item.id) {
              <div class="card p-4 flex gap-4">
                <img [src]="item.product.imageUrl" [alt]="item.product.name"
                  class="w-24 h-28 object-cover rounded-lg" />
                <div class="flex-1">
                  <p class="text-xs text-gray-500">{{ item.product.brand }}</p>
                  <p class="font-medium text-gray-900">{{ item.product.name }}</p>
                  <p class="text-sm text-gray-500 mt-1">Beden: {{ item.product.size }}</p>
                  <p class="text-trendyol-orange font-bold mt-1">{{ item.product.price | number:'1.2-2' }} ₺</p>

                  <div class="flex items-center gap-3 mt-3">
                    <button (click)="updateQty(item.id, item.quantity - 1)"
                      [disabled]="item.quantity <= 1"
                      class="w-8 h-8 border rounded flex items-center justify-center disabled:opacity-40 hover:bg-gray-100">−</button>
                    <span class="text-sm font-medium w-6 text-center">{{ item.quantity }}</span>
                    <button (click)="updateQty(item.id, item.quantity + 1)"
                      class="w-8 h-8 border rounded flex items-center justify-center hover:bg-gray-100">+</button>
                    <button (click)="remove(item.id)" class="ml-4 text-red-400 hover:text-red-600 text-sm">Kaldır</button>
                  </div>
                </div>
              </div>
            }
          </div>

          <!-- Özet -->
          <div class="card p-6 h-fit">
            <h2 class="font-semibold text-gray-900 mb-4">Sipariş Özeti</h2>
            <div class="flex justify-between text-sm text-gray-600 mb-2">
              <span>Ara Toplam</span>
              <span>{{ cart().total | number:'1.2-2' }} ₺</span>
            </div>
            <div class="flex justify-between text-sm text-gray-600 mb-4">
              <span>Kargo</span>
              <span class="text-green-600 font-medium">Ücretsiz</span>
            </div>
            <div class="border-t pt-4 flex justify-between font-bold text-gray-900">
              <span>Toplam</span>
              <span>{{ cart().total | number:'1.2-2' }} ₺</span>
            </div>
            <a routerLink="/checkout" class="btn-primary w-full text-center block mt-4">
              Siparişi Tamamla
            </a>
          </div>
        </div>
      }
    </div>
  `
})
export class CartComponent implements OnInit {
  private cartService = inject(CartService);
  cart = this.cartService.cart;

  ngOnInit() { this.cartService.loadCart().subscribe(); }

  updateQty(id: string, qty: number) { this.cartService.updateItem(id, qty).subscribe(); }
  remove(id: string) { this.cartService.removeItem(id).subscribe(); }
}
