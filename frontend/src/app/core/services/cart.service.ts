import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Cart } from '../models/cart.model';

@Injectable({ providedIn: 'root' })
export class CartService {
  private base = `${environment.apiUrl}/api/cart`;
  readonly cart = signal<Cart>({ items: [], total: 0 });

  constructor(private http: HttpClient) {}

  loadCart() {
    return this.http.get<Cart>(this.base).pipe(tap(c => this.cart.set(c)));
  }

  addToCart(productId: number, quantity = 1) {
    return this.http.post(this.base + '/items', { productId, quantity })
      .pipe(tap(() => this.loadCart().subscribe()));
  }

  updateItem(itemId: string, quantity: number) {
    return this.http.put(`${this.base}/items/${itemId}`, { quantity })
      .pipe(tap(() => this.loadCart().subscribe()));
  }

  removeItem(itemId: string) {
    return this.http.delete(`${this.base}/items/${itemId}`)
      .pipe(tap(() => this.loadCart().subscribe()));
  }

  clearCart() {
    return this.http.delete(this.base)
      .pipe(tap(() => this.cart.set({ items: [], total: 0 })));
  }

  get itemCount() {
    return this.cart().items.reduce((sum, i) => sum + i.quantity, 0);
  }
}
