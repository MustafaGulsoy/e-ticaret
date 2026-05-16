# Frontend (Angular 20) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Angular 20 Trendyol benzeri SPA — şifresiz login, ürün listeleme, Gemini SSE chat asistanı, sepet ve mock checkout.

**Architecture:** Standalone components, Angular Signals state yönetimi, HttpClient REST + fetch API SSE. Tüm servisler `core/services/` altında toplanır. Feature klasörleri bağımsız rotalanır. TailwindCSS ile Trendyol (#F27A1A) renk paleti.

**Tech Stack:** Angular 20, TypeScript 5, TailwindCSS 3, Angular Signals, Angular Router, Reactive Forms, HttpClient

---

## Dosya Haritası

```
frontend/
├── src/
│   ├── app/
│   │   ├── core/
│   │   │   ├── models/
│   │   │   │   ├── auth.model.ts
│   │   │   │   ├── product.model.ts
│   │   │   │   ├── cart.model.ts
│   │   │   │   ├── order.model.ts
│   │   │   │   └── chat.model.ts
│   │   │   ├── services/
│   │   │   │   ├── auth.service.ts
│   │   │   │   ├── product.service.ts
│   │   │   │   ├── cart.service.ts
│   │   │   │   ├── chat.service.ts
│   │   │   │   ├── order.service.ts
│   │   │   │   └── profile.service.ts
│   │   │   ├── interceptors/session.interceptor.ts
│   │   │   └── guards/auth.guard.ts
│   │   ├── features/
│   │   │   ├── auth/login/login.component.ts
│   │   │   ├── home/
│   │   │   │   ├── home.component.ts
│   │   │   │   ├── components/product-card/product-card.component.ts
│   │   │   │   └── components/filter-bar/filter-bar.component.ts
│   │   │   ├── product/product-detail/product-detail.component.ts
│   │   │   ├── profile/
│   │   │   │   ├── profile.component.ts
│   │   │   │   ├── tabs/measurements-tab/measurements-tab.component.ts
│   │   │   │   └── tabs/ai-settings-tab/ai-settings-tab.component.ts
│   │   │   ├── chat/
│   │   │   │   ├── chat.component.ts
│   │   │   │   ├── components/chat-message/chat-message.component.ts
│   │   │   │   └── components/product-recommendation/product-recommendation.component.ts
│   │   │   ├── cart/cart.component.ts
│   │   │   └── checkout/
│   │   │       ├── checkout.component.ts
│   │   │       └── order-success/order-success.component.ts
│   │   ├── shared/
│   │   │   └── components/navbar/navbar.component.ts
│   │   ├── app.component.ts
│   │   ├── app.config.ts
│   │   └── app.routes.ts
│   ├── environments/
│   │   ├── environment.ts
│   │   └── environment.prod.ts
│   ├── styles.css
│   └── main.ts
├── tailwind.config.js
├── package.json
└── angular.json
```

---

## Task 1: Angular 20 Projesi Kur + TailwindCSS

**Files:**
- Create: `frontend/` (Angular 20 proje)
- Modify: `frontend/tailwind.config.js`
- Modify: `frontend/src/styles.css`
- Create: `frontend/src/environments/environment.ts`
- Create: `frontend/src/environments/environment.prod.ts`

- [ ] **Step 1: Angular CLI ile proje oluştur**

```bash
cd "D:\Private\Projeler\.net\e-ticaret"
npm install -g @angular/cli@20
ng new frontend --routing --style=css --standalone --ssr=false
cd frontend
```

Expected: Angular projesi oluşturuldu, `npm install` tamamlandı.

- [ ] **Step 2: TailwindCSS kur**

```bash
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init
```

- [ ] **Step 3: tailwind.config.js yaz**

`tailwind.config.js`:
```js
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{html,ts}"],
  theme: {
    extend: {
      colors: {
        trendyol: {
          orange: '#F27A1A',
          'orange-dark': '#E06510',
          light: '#FFF3E8',
        }
      }
    }
  },
  plugins: []
}
```

- [ ] **Step 4: styles.css'e Tailwind direktiflerini ekle**

`src/styles.css`:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  body {
    @apply bg-gray-50 text-gray-900 font-sans;
  }
}

@layer components {
  .btn-primary {
    @apply bg-trendyol-orange hover:bg-trendyol-orange-dark text-white font-semibold px-4 py-2 rounded transition-colors;
  }
  .btn-secondary {
    @apply border border-trendyol-orange text-trendyol-orange hover:bg-trendyol-light font-semibold px-4 py-2 rounded transition-colors;
  }
  .card {
    @apply bg-white rounded-lg shadow-sm border border-gray-100;
  }
  .input-field {
    @apply w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-trendyol-orange focus:border-transparent;
  }
}
```

- [ ] **Step 5: angular.json'da styles dizisini kontrol et**

`angular.json` → `projects.frontend.architect.build.options.styles` dizisinin `src/styles.css` içerdiğini doğrula.

- [ ] **Step 6: Environment dosyaları**

`src/environments/environment.ts`:
```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:5000'
};
```

`src/environments/environment.prod.ts`:
```typescript
export const environment = {
  production: true,
  apiUrl: 'http://localhost:5000'
};
```

- [ ] **Step 7: Dev server'ı başlat ve TailwindCSS çalıştığını doğrula**

```bash
ng serve
```

`http://localhost:4200` aç. Sayfa açılıyorsa devam et.

---

## Task 2: Core — Model'ler

**Files:**
- Create: `src/app/core/models/auth.model.ts`
- Create: `src/app/core/models/product.model.ts`
- Create: `src/app/core/models/cart.model.ts`
- Create: `src/app/core/models/order.model.ts`
- Create: `src/app/core/models/chat.model.ts`

- [ ] **Step 1: Model dosyalarını yaz**

`src/app/core/models/auth.model.ts`:
```typescript
export interface LoginResponse {
  sessionId: string;
  userId: string;
  username: string;
}
```

`src/app/core/models/product.model.ts`:
```typescript
export type ProductCategory = 'Tshirt' | 'Shirt' | 'Pants' | 'Jeans' | 'Jacket' | 'Coat' | 'Sweater' | 'Shorts' | 'Suit' | 'Shoes';
export type ColorTone = 'Light' | 'Dark' | 'Neutral' | 'Warm' | 'Cool';
export type ProductSize = 'XS' | 'S' | 'M' | 'L' | 'XL' | 'XXL';
export type Season = 'Spring' | 'Summer' | 'Autumn' | 'Winter' | 'AllSeason';

export interface Product {
  id: number;
  name: string;
  brand: string;
  category: ProductCategory;
  color: string;
  colorTone: ColorTone;
  price: number;
  originalPrice: number;
  stockQuantity: number;
  size: ProductSize;
  description: string;
  imageUrl: string;
  material: string;
  season: Season;
}

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ProductListQuery {
  category?: ProductCategory;
  colorTone?: ColorTone;
  minPrice?: number;
  maxPrice?: number;
  size?: ProductSize;
  ids?: string;
  page?: number;
  pageSize?: number;
}
```

`src/app/core/models/cart.model.ts`:
```typescript
import { Product } from './product.model';

export interface CartItem {
  id: string;
  product: Product;
  quantity: number;
}

export interface Cart {
  items: CartItem[];
  total: number;
}
```

`src/app/core/models/order.model.ts`:
```typescript
export type OrderStatus = 'Pending' | 'Confirmed';

export interface OrderItem {
  productId: number;
  productName: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: string;
  totalAmount: number;
  status: OrderStatus;
  shippingAddress: string;
  createdAt: string;
  items: OrderItem[];
}

export interface CreateOrderRequest {
  fullName: string;
  email: string;
  address: string;
  city: string;
  postalCode: string;
}
```

`src/app/core/models/chat.model.ts`:
```typescript
import { ColorTone } from './product.model';
import { Product } from './product.model';

export type ChatRole = 'User' | 'Assistant';

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  createdAt: string;
  recommendedProducts?: Product[];
}

export interface ChatRequest {
  message: string;
  budget?: number;
  colorTone?: ColorTone;
}
```

---

## Task 3: Core — Auth Service ve Session Interceptor

**Files:**
- Create: `src/app/core/services/auth.service.ts`
- Create: `src/app/core/interceptors/session.interceptor.ts`
- Create: `src/app/core/guards/auth.guard.ts`
- Modify: `src/app/app.config.ts`

- [ ] **Step 1: AuthService**

`src/app/core/services/auth.service.ts`:
```typescript
import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { LoginResponse } from '../models/auth.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly SESSION_KEY = 'tc_session_id';
  private readonly USERNAME_KEY = 'tc_username';

  readonly isLoggedIn = signal(this.hasSession());
  readonly username = signal(localStorage.getItem(this.USERNAME_KEY) ?? '');

  constructor(private http: HttpClient, private router: Router) {}

  login(username: string) {
    return this.http.post<LoginResponse>(`${environment.apiUrl}/api/auth/login`, { username });
  }

  saveSession(res: LoginResponse) {
    localStorage.setItem(this.SESSION_KEY, res.sessionId);
    localStorage.setItem(this.USERNAME_KEY, res.username);
    this.isLoggedIn.set(true);
    this.username.set(res.username);
  }

  logout() {
    this.http.post(`${environment.apiUrl}/api/auth/logout`, {}).subscribe();
    localStorage.removeItem(this.SESSION_KEY);
    localStorage.removeItem(this.USERNAME_KEY);
    this.isLoggedIn.set(false);
    this.username.set('');
    this.router.navigate(['/login']);
  }

  getSessionId(): string | null {
    return localStorage.getItem(this.SESSION_KEY);
  }

  private hasSession(): boolean {
    return !!localStorage.getItem(this.SESSION_KEY);
  }
}
```

- [ ] **Step 2: SessionInterceptor**

`src/app/core/interceptors/session.interceptor.ts`:
```typescript
import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

export const sessionInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const sessionId = auth.getSessionId();

  if (sessionId) {
    const cloned = req.clone({ headers: req.headers.set('X-Session-Id', sessionId) });
    return next(cloned);
  }

  return next(req);
};
```

- [ ] **Step 3: AuthGuard**

`src/app/core/guards/auth.guard.ts`:
```typescript
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.isLoggedIn()) return true;

  router.navigate(['/login']);
  return false;
};
```

- [ ] **Step 4: app.config.ts güncelle**

`src/app/app.config.ts`:
```typescript
import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { routes } from './app.routes';
import { sessionInterceptor } from './core/interceptors/session.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient(withInterceptors([sessionInterceptor]))
  ]
};
```

---

## Task 4: Core — Diğer Servisler

**Files:**
- Create: `src/app/core/services/product.service.ts`
- Create: `src/app/core/services/cart.service.ts`
- Create: `src/app/core/services/order.service.ts`
- Create: `src/app/core/services/profile.service.ts`
- Create: `src/app/core/services/chat.service.ts`

- [ ] **Step 1: ProductService**

`src/app/core/services/product.service.ts`:
```typescript
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { PagedResult, Product, ProductListQuery } from '../models/product.model';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private base = `${environment.apiUrl}/api/products`;

  constructor(private http: HttpClient) {}

  getProducts(query: ProductListQuery = {}) {
    let params = new HttpParams();
    if (query.category)  params = params.set('category', query.category);
    if (query.colorTone) params = params.set('colorTone', query.colorTone);
    if (query.minPrice)  params = params.set('minPrice', query.minPrice.toString());
    if (query.maxPrice)  params = params.set('maxPrice', query.maxPrice.toString());
    if (query.size)      params = params.set('size', query.size);
    if (query.ids)       params = params.set('ids', query.ids);
    if (query.page)      params = params.set('page', query.page.toString());
    if (query.pageSize)  params = params.set('pageSize', query.pageSize.toString());

    return this.http.get<PagedResult<Product>>(this.base, { params });
  }

  getById(id: number) {
    return this.http.get<Product>(`${this.base}/${id}`);
  }

  getByIds(ids: number[]) {
    return this.http.get<PagedResult<Product>>(this.base, {
      params: new HttpParams().set('ids', ids.join(',')).set('pageSize', '50')
    });
  }
}
```

- [ ] **Step 2: CartService**

`src/app/core/services/cart.service.ts`:
```typescript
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
```

- [ ] **Step 3: OrderService**

`src/app/core/services/order.service.ts`:
```typescript
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { CreateOrderRequest, Order } from '../models/order.model';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private base = `${environment.apiUrl}/api/orders`;
  constructor(private http: HttpClient) {}

  createOrder(req: CreateOrderRequest) {
    return this.http.post<Order>(this.base, req);
  }

  getOrders() {
    return this.http.get<Order[]>(this.base);
  }
}
```

- [ ] **Step 4: ProfileService**

`src/app/core/services/profile.service.ts`:
```typescript
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export interface MeasurementDto {
  height: number; weight: number; bodyType: string;
  chestCircumference: number; waistCircumference: number; hipCircumference: number;
  shoulderWidth: number; armLength: number; legLength: number;
  inseamLength: number; neckCircumference: number;
}
export interface SettingsDto { geminiApiKey: string; geminiModel: string; }
export interface ProfileDto { username: string; measurement: MeasurementDto | null; settings: SettingsDto | null; }

@Injectable({ providedIn: 'root' })
export class ProfileService {
  private base = `${environment.apiUrl}/api/profile`;
  constructor(private http: HttpClient) {}

  getProfile() { return this.http.get<ProfileDto>(this.base); }
  updateMeasurements(dto: MeasurementDto) { return this.http.put(this.base + '/measurements', dto); }
  updateSettings(dto: SettingsDto) { return this.http.put(this.base + '/settings', dto); }
}
```

- [ ] **Step 5: ChatService**

`src/app/core/services/chat.service.ts`:
```typescript
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { ChatMessage, ChatRequest } from '../models/chat.model';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class ChatService {
  private base = `${environment.apiUrl}/api/chat`;

  constructor(private http: HttpClient, private auth: AuthService) {}

  getHistory() {
    return this.http.get<ChatMessage[]>(this.base + '/history');
  }

  clearHistory() {
    return this.http.delete(this.base + '/history');
  }

  async *streamChat(req: ChatRequest): AsyncGenerator<string> {
    const sessionId = this.auth.getSessionId();

    const response = await fetch(this.base, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(sessionId ? { 'X-Session-Id': sessionId } : {})
      },
      body: JSON.stringify(req)
    });

    if (!response.ok || !response.body) throw new Error('Chat isteği başarısız.');

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';

      for (const line of lines) {
        if (!line.startsWith('data: ')) continue;
        const data = line.slice(6);
        if (data === '[DONE]') return;
        try {
          yield JSON.parse(data) as string;
        } catch { /* geçersiz chunk atla */ }
      }
    }
  }
}
```

---

## Task 5: App Routing ve Navbar

**Files:**
- Modify: `src/app/app.routes.ts`
- Modify: `src/app/app.component.ts`
- Create: `src/app/shared/components/navbar/navbar.component.ts`

- [ ] **Step 1: app.routes.ts**

`src/app/app.routes.ts`:
```typescript
import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent) },
  { path: '', canActivate: [authGuard], loadComponent: () => import('./features/home/home.component').then(m => m.HomeComponent) },
  { path: 'products/:id', canActivate: [authGuard], loadComponent: () => import('./features/product/product-detail/product-detail.component').then(m => m.ProductDetailComponent) },
  { path: 'profile', canActivate: [authGuard], loadComponent: () => import('./features/profile/profile.component').then(m => m.ProfileComponent) },
  { path: 'chat', canActivate: [authGuard], loadComponent: () => import('./features/chat/chat.component').then(m => m.ChatComponent) },
  { path: 'cart', canActivate: [authGuard], loadComponent: () => import('./features/cart/cart.component').then(m => m.CartComponent) },
  { path: 'checkout', canActivate: [authGuard], loadComponent: () => import('./features/checkout/checkout.component').then(m => m.CheckoutComponent) },
  { path: 'order-success', canActivate: [authGuard], loadComponent: () => import('./features/checkout/order-success/order-success.component').then(m => m.OrderSuccessComponent) },
  { path: '**', redirectTo: '' }
];
```

- [ ] **Step 2: Navbar component**

`src/app/shared/components/navbar/navbar.component.ts`:
```typescript
import { Component, inject, computed } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { CartService } from '../../../core/services/cart.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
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
```

- [ ] **Step 3: app.component.ts**

`src/app/app.component.ts`:
```typescript
import { Component, inject, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './shared/components/navbar/navbar.component';
import { AuthService } from './core/services/auth.service';
import { CartService } from './core/services/cart.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent],
  template: `
    @if (auth.isLoggedIn()) {
      <app-navbar />
    }
    <main>
      <router-outlet />
    </main>
  `
})
export class AppComponent implements OnInit {
  auth = inject(AuthService);
  private cartService = inject(CartService);

  ngOnInit() {
    if (this.auth.isLoggedIn()) {
      this.cartService.loadCart().subscribe();
    }
  }
}
```

---

## Task 6: Auth — Login Ekranı

**Files:**
- Create: `src/app/features/auth/login/login.component.ts`

- [ ] **Step 1: Login component yaz**

`src/app/features/auth/login/login.component.ts`:
```typescript
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="min-h-screen bg-gradient-to-br from-orange-50 to-white flex items-center justify-center p-4">
      <div class="card p-8 w-full max-w-md">
        <!-- Logo -->
        <div class="text-center mb-8">
          <h1 class="text-4xl font-bold text-trendyol-orange">trendyol</h1>
          <p class="text-gray-500 mt-1 text-sm">Erkek Giyim AI Asistanı</p>
        </div>

        <!-- Form -->
        <form (ngSubmit)="onSubmit()" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Kullanıcı Adı</label>
            <input
              type="text"
              [(ngModel)]="username"
              name="username"
              placeholder="Kullanıcı adınızı girin"
              class="input-field"
              [disabled]="loading()"
            />
          </div>

          @if (error()) {
            <p class="text-red-500 text-sm">{{ error() }}</p>
          }

          <button type="submit" class="btn-primary w-full" [disabled]="loading() || !username.trim()">
            @if (loading()) { Giriş yapılıyor... } @else { Giriş Yap }
          </button>
        </form>

        <p class="text-center text-xs text-gray-400 mt-6">
          Şifre gerekmez. Kullanıcı adınızı girerek devam edin.
        </p>
      </div>
    </div>
  `
})
export class LoginComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  username = '';
  loading = signal(false);
  error = signal('');

  onSubmit() {
    if (!this.username.trim()) return;
    this.loading.set(true);
    this.error.set('');

    this.auth.login(this.username.trim()).subscribe({
      next: res => {
        this.auth.saveSession(res);
        this.router.navigate(['/']);
      },
      error: () => {
        this.error.set('Giriş yapılamadı. Lütfen tekrar deneyin.');
        this.loading.set(false);
      }
    });
  }
}
```

---

## Task 7: Home — Ürün Listesi

**Files:**
- Create: `src/app/features/home/home.component.ts`
- Create: `src/app/features/home/components/product-card/product-card.component.ts`
- Create: `src/app/features/home/components/filter-bar/filter-bar.component.ts`

- [ ] **Step 1: ProductCard component**

`src/app/features/home/components/product-card/product-card.component.ts`:
```typescript
import { Component, Input, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Product } from '../../../../core/models/product.model';
import { CartService } from '../../../../core/services/cart.service';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [RouterLink],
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
```

- [ ] **Step 2: FilterBar component**

`src/app/features/home/components/filter-bar/filter-bar.component.ts`:
```typescript
import { Component, EventEmitter, Output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProductCategory, ColorTone, ProductSize } from '../../../../core/models/product.model';

export interface FilterState {
  category?: ProductCategory;
  colorTone?: ColorTone;
  minPrice?: number;
  maxPrice?: number;
  size?: ProductSize;
}

@Component({
  selector: 'app-filter-bar',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="bg-white border-b border-gray-200">
      <!-- Kategori scroll -->
      <div class="max-w-7xl mx-auto px-4 py-3 overflow-x-auto">
        <div class="flex gap-2 min-w-max">
          @for (cat of categories; track cat.value) {
            <button
              (click)="selectCategory(cat.value)"
              [class]="selectedCategory() === cat.value
                ? 'bg-trendyol-orange text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'"
              class="px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors"
            >
              {{ cat.label }}
            </button>
          }
        </div>
      </div>

      <!-- Filtreler -->
      <div class="max-w-7xl mx-auto px-4 pb-3 flex flex-wrap gap-3">
        <select [(ngModel)]="selectedColorTone" (ngModelChange)="emitFilter()" class="input-field w-auto text-sm">
          <option value="">Renk Tonu</option>
          <option value="Light">Açık Tonlar</option>
          <option value="Dark">Koyu Tonlar</option>
          <option value="Neutral">Nötr</option>
          <option value="Warm">Sıcak</option>
          <option value="Cool">Soğuk</option>
        </select>

        <select [(ngModel)]="selectedSize" (ngModelChange)="emitFilter()" class="input-field w-auto text-sm">
          <option value="">Beden</option>
          <option value="XS">XS</option>
          <option value="S">S</option>
          <option value="M">M</option>
          <option value="L">L</option>
          <option value="XL">XL</option>
          <option value="XXL">XXL</option>
        </select>

        <input type="number" [(ngModel)]="minPrice" (ngModelChange)="emitFilter()"
          placeholder="Min ₺" class="input-field w-24 text-sm" />
        <input type="number" [(ngModel)]="maxPrice" (ngModelChange)="emitFilter()"
          placeholder="Max ₺" class="input-field w-24 text-sm" />

        <button (click)="resetFilters()" class="text-sm text-gray-500 hover:text-red-500 transition-colors">
          Filtreleri Sıfırla
        </button>
      </div>
    </div>
  `
})
export class FilterBarComponent {
  @Output() filterChange = new EventEmitter<FilterState>();

  categories = [
    { value: undefined, label: 'Tümü' },
    { value: 'Tshirt' as ProductCategory, label: 'Tişört' },
    { value: 'Shirt' as ProductCategory, label: 'Gömlek' },
    { value: 'Pants' as ProductCategory, label: 'Pantolon' },
    { value: 'Jeans' as ProductCategory, label: 'Jean' },
    { value: 'Jacket' as ProductCategory, label: 'Ceket' },
    { value: 'Coat' as ProductCategory, label: 'Mont' },
    { value: 'Sweater' as ProductCategory, label: 'Sweatshirt' },
    { value: 'Shorts' as ProductCategory, label: 'Şort' },
    { value: 'Suit' as ProductCategory, label: 'Takım' },
    { value: 'Shoes' as ProductCategory, label: 'Ayakkabı' },
  ];

  selectedCategory = signal<ProductCategory | undefined>(undefined);
  selectedColorTone = '';
  selectedSize = '';
  minPrice?: number;
  maxPrice?: number;

  selectCategory(cat: ProductCategory | undefined) {
    this.selectedCategory.set(cat);
    this.emitFilter();
  }

  emitFilter() {
    this.filterChange.emit({
      category: this.selectedCategory(),
      colorTone: (this.selectedColorTone || undefined) as ColorTone | undefined,
      size: (this.selectedSize || undefined) as ProductSize | undefined,
      minPrice: this.minPrice,
      maxPrice: this.maxPrice,
    });
  }

  resetFilters() {
    this.selectedCategory.set(undefined);
    this.selectedColorTone = '';
    this.selectedSize = '';
    this.minPrice = undefined;
    this.maxPrice = undefined;
    this.emitFilter();
  }
}
```

- [ ] **Step 3: Home component**

`src/app/features/home/home.component.ts`:
```typescript
import { Component, inject, signal, OnInit } from '@angular/core';
import { ProductCardComponent } from './components/product-card/product-card.component';
import { FilterBarComponent, FilterState } from './components/filter-bar/filter-bar.component';
import { ProductService } from '../../core/services/product.service';
import { Product, PagedResult } from '../../core/models/product.model';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [ProductCardComponent, FilterBarComponent],
  template: `
    <app-filter-bar (filterChange)="onFilterChange($event)" />

    <div class="max-w-7xl mx-auto px-4 py-6">
      @if (loading()) {
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
          @for (i of [1,2,3,4,5,6,7,8]; track i) {
            <div class="card h-80 animate-pulse bg-gray-200"></div>
          }
        </div>
      } @else {
        <div class="flex justify-between items-center mb-4">
          <p class="text-sm text-gray-500">{{ result()?.totalCount ?? 0 }} ürün bulundu</p>
        </div>

        <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          @for (product of result()?.items ?? []; track product.id) {
            <app-product-card [product]="product" />
          }
        </div>

        <!-- Sayfalama -->
        @if ((result()?.totalPages ?? 0) > 1) {
          <div class="flex justify-center gap-2 mt-8">
            <button
              (click)="goToPage(currentPage() - 1)"
              [disabled]="currentPage() === 1"
              class="px-4 py-2 border rounded disabled:opacity-40 hover:bg-gray-100"
            >
              ← Önceki
            </button>

            <span class="px-4 py-2 text-sm text-gray-600">
              {{ currentPage() }} / {{ result()?.totalPages }}
            </span>

            <button
              (click)="goToPage(currentPage() + 1)"
              [disabled]="currentPage() === result()?.totalPages"
              class="px-4 py-2 border rounded disabled:opacity-40 hover:bg-gray-100"
            >
              Sonraki →
            </button>
          </div>
        }
      }
    </div>
  `
})
export class HomeComponent implements OnInit {
  private productService = inject(ProductService);

  result = signal<PagedResult<Product> | null>(null);
  loading = signal(true);
  currentPage = signal(1);
  private currentFilter: FilterState = {};

  ngOnInit() { this.load(); }

  onFilterChange(filter: FilterState) {
    this.currentFilter = filter;
    this.currentPage.set(1);
    this.load();
  }

  goToPage(page: number) {
    this.currentPage.set(page);
    this.load();
  }

  private load() {
    this.loading.set(true);
    this.productService.getProducts({ ...this.currentFilter, page: this.currentPage(), pageSize: 20 }).subscribe({
      next: r => { this.result.set(r); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }
}
```

---

## Task 8: Ürün Detay

**Files:**
- Create: `src/app/features/product/product-detail/product-detail.component.ts`

- [ ] **Step 1: ProductDetail component yaz**

`src/app/features/product/product-detail/product-detail.component.ts`:
```typescript
import { Component, inject, signal, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ProductService } from '../../../core/services/product.service';
import { CartService } from '../../../core/services/cart.service';
import { Product } from '../../../core/models/product.model';
import { DecimalPipe } from '@angular/common';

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
```

---

## Task 9: Profil Ekranı

**Files:**
- Create: `src/app/features/profile/profile.component.ts`
- Create: `src/app/features/profile/tabs/measurements-tab/measurements-tab.component.ts`
- Create: `src/app/features/profile/tabs/ai-settings-tab/ai-settings-tab.component.ts`

- [ ] **Step 1: MeasurementsTab**

`src/app/features/profile/tabs/measurements-tab/measurements-tab.component.ts`:
```typescript
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProfileService, MeasurementDto } from '../../../../core/services/profile.service';

@Component({
  selector: 'app-measurements-tab',
  standalone: true,
  imports: [FormsModule],
  template: `
    <form (ngSubmit)="save()" class="grid grid-cols-1 md:grid-cols-2 gap-4">
      @for (field of fields; track field.key) {
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">{{ field.label }}</label>
          <input type="number" [(ngModel)]="form()[field.key]" [name]="field.key"
            class="input-field" [placeholder]="field.placeholder" />
        </div>
      }

      <div class="md:col-span-2">
        <label class="block text-sm font-medium text-gray-700 mb-1">Vücut Tipi</label>
        <select [(ngModel)]="bodyType" name="bodyType" class="input-field">
          <option value="Slim">İnce (Slim)</option>
          <option value="Regular">Normal (Regular)</option>
          <option value="Athletic">Atletik</option>
          <option value="Oversize">Büyük Beden</option>
        </select>
      </div>

      @if (saved()) {
        <p class="md:col-span-2 text-green-600 text-sm">✓ Ölçüler kaydedildi.</p>
      }

      <div class="md:col-span-2">
        <button type="submit" class="btn-primary">Kaydet</button>
      </div>
    </form>
  `
})
export class MeasurementsTabComponent implements OnInit {
  private profileService = inject(ProfileService);

  form = signal<Record<string, number>>({
    height: 0, weight: 0, chestCircumference: 0, waistCircumference: 0,
    hipCircumference: 0, shoulderWidth: 0, armLength: 0, legLength: 0,
    inseamLength: 0, neckCircumference: 0
  });
  bodyType = 'Regular';
  saved = signal(false);

  fields = [
    { key: 'height', label: 'Boy (cm)', placeholder: '178' },
    { key: 'weight', label: 'Kilo (kg)', placeholder: '75' },
    { key: 'chestCircumference', label: 'Göğüs Çevresi (cm)', placeholder: '98' },
    { key: 'waistCircumference', label: 'Bel Çevresi (cm)', placeholder: '82' },
    { key: 'hipCircumference', label: 'Kalça Çevresi (cm)', placeholder: '96' },
    { key: 'shoulderWidth', label: 'Omuz Genişliği (cm)', placeholder: '46' },
    { key: 'armLength', label: 'Kol Boyu (cm)', placeholder: '62' },
    { key: 'legLength', label: 'Bacak Boyu (cm)', placeholder: '105' },
    { key: 'inseamLength', label: 'İç Paça (cm)', placeholder: '82' },
    { key: 'neckCircumference', label: 'Boyun Çevresi (cm)', placeholder: '38' },
  ];

  ngOnInit() {
    this.profileService.getProfile().subscribe(p => {
      if (p?.measurement) {
        const m = p.measurement;
        this.form.set({
          height: m.height, weight: m.weight, chestCircumference: m.chestCircumference,
          waistCircumference: m.waistCircumference, hipCircumference: m.hipCircumference,
          shoulderWidth: m.shoulderWidth, armLength: m.armLength, legLength: m.legLength,
          inseamLength: m.inseamLength, neckCircumference: m.neckCircumference
        });
        this.bodyType = m.bodyType;
      }
    });
  }

  save() {
    const f = this.form();
    const dto: MeasurementDto = {
      height: f['height'], weight: f['weight'], bodyType: this.bodyType,
      chestCircumference: f['chestCircumference'], waistCircumference: f['waistCircumference'],
      hipCircumference: f['hipCircumference'], shoulderWidth: f['shoulderWidth'],
      armLength: f['armLength'], legLength: f['legLength'],
      inseamLength: f['inseamLength'], neckCircumference: f['neckCircumference']
    };
    this.profileService.updateMeasurements(dto).subscribe(() => {
      this.saved.set(true);
      setTimeout(() => this.saved.set(false), 3000);
    });
  }
}
```

- [ ] **Step 2: AiSettingsTab**

`src/app/features/profile/tabs/ai-settings-tab/ai-settings-tab.component.ts`:
```typescript
import { Component, inject, signal, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProfileService } from '../../../../core/services/profile.service';

@Component({
  selector: 'app-ai-settings-tab',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="max-w-lg space-y-4">
      <div class="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-700">
        Gemini API anahtarınızı
        <a href="https://aistudio.google.com/app/apikey" target="_blank" class="underline">Google AI Studio</a>
        'dan alabilirsiniz.
      </div>

      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">Gemini API Anahtarı</label>
        <input type="password" [(ngModel)]="apiKey" name="apiKey"
          placeholder="AIza..." class="input-field" />
      </div>

      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">Model</label>
        <select [(ngModel)]="model" name="model" class="input-field">
          <option value="gemini-2.0-flash">gemini-2.0-flash (Hızlı, Önerilen)</option>
          <option value="gemini-1.5-flash">gemini-1.5-flash</option>
          <option value="gemini-1.5-pro">gemini-1.5-pro (Derin Anlama)</option>
        </select>
      </div>

      @if (saved()) {
        <p class="text-green-600 text-sm">✓ Ayarlar kaydedildi.</p>
      }

      <button (click)="save()" class="btn-primary">Kaydet</button>
    </div>
  `
})
export class AiSettingsTabComponent implements OnInit {
  private profileService = inject(ProfileService);
  apiKey = '';
  model = 'gemini-2.0-flash';
  saved = signal(false);

  ngOnInit() {
    this.profileService.getProfile().subscribe(p => {
      if (p?.settings) {
        this.apiKey = p.settings.geminiApiKey;
        this.model = p.settings.geminiModel;
      }
    });
  }

  save() {
    this.profileService.updateSettings({ geminiApiKey: this.apiKey, geminiModel: this.model }).subscribe(() => {
      this.saved.set(true);
      setTimeout(() => this.saved.set(false), 3000);
    });
  }
}
```

- [ ] **Step 3: Profile ana component**

`src/app/features/profile/profile.component.ts`:
```typescript
import { Component, signal } from '@angular/core';
import { MeasurementsTabComponent } from './tabs/measurements-tab/measurements-tab.component';
import { AiSettingsTabComponent } from './tabs/ai-settings-tab/ai-settings-tab.component';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [MeasurementsTabComponent, AiSettingsTabComponent],
  template: `
    <div class="max-w-3xl mx-auto px-4 py-8">
      <h1 class="text-2xl font-bold text-gray-900 mb-6">Profilim</h1>

      <!-- Sekme Başlıkları -->
      <div class="flex border-b border-gray-200 mb-6">
        <button
          (click)="activeTab.set('measurements')"
          [class]="activeTab() === 'measurements'
            ? 'border-b-2 border-trendyol-orange text-trendyol-orange'
            : 'text-gray-500 hover:text-gray-700'"
          class="px-6 py-3 font-medium text-sm transition-colors"
        >
          Ölçülerim
        </button>
        <button
          (click)="activeTab.set('ai')"
          [class]="activeTab() === 'ai'
            ? 'border-b-2 border-trendyol-orange text-trendyol-orange'
            : 'text-gray-500 hover:text-gray-700'"
          class="px-6 py-3 font-medium text-sm transition-colors"
        >
          AI Ayarları
        </button>
      </div>

      <!-- İçerik -->
      @if (activeTab() === 'measurements') {
        <app-measurements-tab />
      } @else {
        <app-ai-settings-tab />
      }
    </div>
  `
})
export class ProfileComponent {
  activeTab = signal<'measurements' | 'ai'>('measurements');
}
```

---

## Task 10: Chat Ekranı (AI Asistan + SSE)

**Files:**
- Create: `src/app/features/chat/chat.component.ts`
- Create: `src/app/features/chat/components/chat-message/chat-message.component.ts`
- Create: `src/app/features/chat/components/product-recommendation/product-recommendation.component.ts`

- [ ] **Step 1: ProductRecommendation component**

`src/app/features/chat/components/product-recommendation/product-recommendation.component.ts`:
```typescript
import { Component, Input, inject } from '@angular/core';
import { Product } from '../../../../core/models/product.model';
import { CartService } from '../../../../core/services/cart.service';
import { DecimalPipe } from '@angular/common';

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
```

- [ ] **Step 2: ChatMessage component**

`src/app/features/chat/components/chat-message/chat-message.component.ts`:
```typescript
import { Component, Input } from '@angular/core';
import { ChatMessage } from '../../../../core/models/chat.model';
import { ProductRecommendationComponent } from '../product-recommendation/product-recommendation.component';

@Component({
  selector: 'app-chat-message',
  standalone: true,
  imports: [ProductRecommendationComponent],
  template: `
    <div [class]="message.role === 'User' ? 'flex justify-end' : 'flex justify-start'">
      <div [class]="message.role === 'User'
        ? 'bg-trendyol-orange text-white rounded-2xl rounded-tr-sm px-4 py-3 max-w-xs md:max-w-md'
        : 'bg-white border border-gray-200 rounded-2xl rounded-tl-sm px-4 py-3 max-w-xl w-full shadow-sm'">

        <p class="text-sm whitespace-pre-wrap">{{ message.content }}</p>

        @if (message.recommendedProducts?.length) {
          <app-product-recommendation [products]="message.recommendedProducts!" />
        }
      </div>
    </div>
  `
})
export class ChatMessageComponent {
  @Input({ required: true }) message!: ChatMessage;
}
```

- [ ] **Step 3: Chat ana component**

`src/app/features/chat/chat.component.ts`:
```typescript
import { Component, inject, signal, OnInit, AfterViewChecked, ViewChild, ElementRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ChatService } from '../../core/services/chat.service';
import { ProductService } from '../../core/services/product.service';
import { ChatMessage, ChatRequest } from '../../core/models/chat.model';
import { ColorTone } from '../../core/models/product.model';
import { ChatMessageComponent } from './components/chat-message/chat-message.component';

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [FormsModule, ChatMessageComponent],
  template: `
    <div class="max-w-4xl mx-auto px-4 py-6 flex flex-col h-[calc(100vh-64px)]">
      <div class="flex items-center justify-between mb-4">
        <div>
          <h1 class="text-xl font-bold text-gray-900">AI Giyim Asistanı</h1>
          <p class="text-sm text-gray-500">Sana en uygun kombinleri önereyim</p>
        </div>
        <button (click)="clearHistory()" class="text-sm text-red-500 hover:text-red-700">
          Sohbeti Sıfırla
        </button>
      </div>

      <!-- Filtreler -->
      <div class="flex gap-3 mb-4">
        <div class="flex items-center gap-2">
          <label class="text-sm text-gray-600 whitespace-nowrap">Bütçe (₺)</label>
          <input type="number" [(ngModel)]="budget" placeholder="Maks. bütçe"
            class="input-field w-32 text-sm" />
        </div>
        <div class="flex items-center gap-2">
          <label class="text-sm text-gray-600 whitespace-nowrap">Renk Tonu</label>
          <select [(ngModel)]="colorTone" class="input-field w-36 text-sm">
            <option value="">Fark etmez</option>
            <option value="Light">Açık Tonlar</option>
            <option value="Dark">Koyu Tonlar</option>
            <option value="Neutral">Nötr</option>
            <option value="Warm">Sıcak Tonlar</option>
            <option value="Cool">Soğuk Tonlar</option>
          </select>
        </div>
      </div>

      <!-- Mesajlar -->
      <div #messagesContainer class="flex-1 overflow-y-auto space-y-4 mb-4 pr-2">
        @if (messages().length === 0) {
          <div class="text-center py-16">
            <div class="text-5xl mb-4">👔</div>
            <p class="text-gray-500 text-sm">Merhaba! Sana uygun kombin önerileri için bir şeyler yaz.</p>
            <p class="text-gray-400 text-xs mt-2">Örnek: "Lacivert tonlarında 500₺ altı bir ofis kombini arıyorum"</p>
          </div>
        }

        @for (msg of messages(); track msg.id) {
          <app-chat-message [message]="msg" />
        }

        @if (streaming()) {
          <div class="flex justify-start">
            <div class="bg-white border border-gray-200 rounded-2xl rounded-tl-sm px-4 py-3 max-w-xl shadow-sm">
              <p class="text-sm whitespace-pre-wrap">{{ streamingText() }}<span class="animate-pulse">▊</span></p>
            </div>
          </div>
        }
      </div>

      <!-- Input -->
      <div class="flex gap-2">
        <input
          type="text"
          [(ngModel)]="inputText"
          (keyup.enter)="sendMessage()"
          placeholder="Ne tür kıyafet arıyorsun?"
          class="input-field flex-1"
          [disabled]="streaming()"
        />
        <button (click)="sendMessage()" [disabled]="streaming() || !inputText.trim()" class="btn-primary px-6">
          @if (streaming()) { ... } @else { Gönder }
        </button>
      </div>
    </div>
  `
})
export class ChatComponent implements OnInit, AfterViewChecked {
  @ViewChild('messagesContainer') private container!: ElementRef;

  private chatService = inject(ChatService);
  private productService = inject(ProductService);

  messages = signal<ChatMessage[]>([]);
  streaming = signal(false);
  streamingText = signal('');
  inputText = '';
  budget?: number;
  colorTone = '';

  ngOnInit() {
    this.chatService.getHistory().subscribe(msgs => this.messages.set(msgs));
  }

  ngAfterViewChecked() {
    if (this.container) {
      this.container.nativeElement.scrollTop = this.container.nativeElement.scrollHeight;
    }
  }

  clearHistory() {
    this.chatService.clearHistory().subscribe(() => this.messages.set([]));
  }

  async sendMessage() {
    if (!this.inputText.trim() || this.streaming()) return;

    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'User',
      content: this.inputText.trim(),
      createdAt: new Date().toISOString()
    };

    this.messages.update(msgs => [...msgs, userMsg]);
    const req: ChatRequest = {
      message: this.inputText.trim(),
      budget: this.budget,
      colorTone: (this.colorTone || undefined) as ColorTone | undefined
    };
    this.inputText = '';
    this.streaming.set(true);
    this.streamingText.set('');

    let fullText = '';

    try {
      for await (const chunk of this.chatService.streamChat(req)) {
        fullText += chunk;
        this.streamingText.set(fullText);
      }

      // recommendedProductIds JSON'unu parse et
      const match = fullText.match(/\{"recommendedProductIds":\s*\[([^\]]+)\]\}/);
      let recommendedProducts = [];

      if (match) {
        const ids = match[1].split(',').map(s => parseInt(s.trim())).filter(n => !isNaN(n));
        if (ids.length > 0) {
          const result = await this.productService.getByIds(ids).toPromise();
          recommendedProducts = result?.items ?? [];
        }
      }

      const assistantMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'Assistant',
        content: fullText,
        createdAt: new Date().toISOString(),
        recommendedProducts
      };

      this.messages.update(msgs => [...msgs, assistantMsg]);
    } catch (err) {
      const errorMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'Assistant',
        content: 'Bir hata oluştu. Lütfen AI Ayarları sayfasından Gemini API anahtarınızı kontrol edin.',
        createdAt: new Date().toISOString()
      };
      this.messages.update(msgs => [...msgs, errorMsg]);
    } finally {
      this.streaming.set(false);
      this.streamingText.set('');
    }
  }
}
```

---

## Task 11: Sepet ve Checkout

**Files:**
- Create: `src/app/features/cart/cart.component.ts`
- Create: `src/app/features/checkout/checkout.component.ts`
- Create: `src/app/features/checkout/order-success/order-success.component.ts`

- [ ] **Step 1: Cart component**

`src/app/features/cart/cart.component.ts`:
```typescript
import { Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from '../../core/services/cart.service';
import { DecimalPipe } from '@angular/common';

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
```

- [ ] **Step 2: Checkout component**

`src/app/features/checkout/checkout.component.ts`:
```typescript
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { OrderService } from '../../core/services/order.service';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="max-w-3xl mx-auto px-4 py-8">
      <h1 class="text-2xl font-bold text-gray-900 mb-6">Sipariş Tamamla</h1>

      <form (ngSubmit)="placeOrder()" class="space-y-6">
        <!-- Teslimat Bilgileri -->
        <div class="card p-6">
          <h2 class="font-semibold text-gray-900 mb-4">Teslimat Bilgileri</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label class="block text-sm font-medium text-gray-700 mb-1">Ad Soyad</label>
              <input type="text" [(ngModel)]="form.fullName" name="fullName" class="input-field" required /></div>
            <div><label class="block text-sm font-medium text-gray-700 mb-1">E-posta</label>
              <input type="email" [(ngModel)]="form.email" name="email" class="input-field" required /></div>
            <div class="md:col-span-2"><label class="block text-sm font-medium text-gray-700 mb-1">Adres</label>
              <input type="text" [(ngModel)]="form.address" name="address" class="input-field" required /></div>
            <div><label class="block text-sm font-medium text-gray-700 mb-1">Şehir</label>
              <input type="text" [(ngModel)]="form.city" name="city" class="input-field" required /></div>
            <div><label class="block text-sm font-medium text-gray-700 mb-1">Posta Kodu</label>
              <input type="text" [(ngModel)]="form.postalCode" name="postalCode" class="input-field" required /></div>
          </div>
        </div>

        <!-- Ödeme (Mock) -->
        <div class="card p-6">
          <h2 class="font-semibold text-gray-900 mb-4">Ödeme Bilgileri <span class="text-xs text-gray-400">(Demo — gerçek değil)</span></h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="md:col-span-2"><label class="block text-sm font-medium text-gray-700 mb-1">Kart Numarası</label>
              <input type="text" placeholder="1234 5678 9012 3456" class="input-field" maxlength="19" /></div>
            <div><label class="block text-sm font-medium text-gray-700 mb-1">Ad Soyad (Kart)</label>
              <input type="text" class="input-field" /></div>
            <div class="grid grid-cols-2 gap-2">
              <div><label class="block text-sm font-medium text-gray-700 mb-1">Son Kullanma</label>
                <input type="text" placeholder="MM/YY" class="input-field" /></div>
              <div><label class="block text-sm font-medium text-gray-700 mb-1">CVV</label>
                <input type="text" placeholder="123" class="input-field" maxlength="3" /></div>
            </div>
          </div>
        </div>

        <button type="submit" class="btn-primary w-full py-3 text-base" [disabled]="loading()">
          @if (loading()) { İşleniyor... } @else { Sipariş Ver }
        </button>
      </form>
    </div>
  `
})
export class CheckoutComponent {
  private orderService = inject(OrderService);
  private router = inject(Router);
  loading = signal(false);

  form = { fullName: '', email: '', address: '', city: '', postalCode: '' };

  placeOrder() {
    this.loading.set(true);
    this.orderService.createOrder(this.form).subscribe({
      next: order => this.router.navigate(['/order-success'], { state: { orderId: order.id } }),
      error: () => this.loading.set(false)
    });
  }
}
```

- [ ] **Step 3: OrderSuccess component**

`src/app/features/checkout/order-success/order-success.component.ts`:
```typescript
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-order-success',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="min-h-screen flex items-center justify-center">
      <div class="text-center max-w-md mx-auto px-4">
        <div class="text-7xl mb-6">✅</div>
        <h1 class="text-3xl font-bold text-gray-900 mb-2">Siparişiniz Alındı!</h1>
        <p class="text-gray-500 mb-8">
          Siparişiniz başarıyla oluşturuldu. Kısa süre içinde kargoya verilecektir.
        </p>
        <a routerLink="/" class="btn-primary">Alışverişe Devam Et</a>
      </div>
    </div>
  `
})
export class OrderSuccessComponent {}
```

- [ ] **Step 4: Dev server'ı başlat ve tüm akışı test et**

```bash
ng serve
```

Test sırası:
1. `http://localhost:4200/login` → username gir → ana sayfaya yönlendir
2. Ana sayfada ürünleri listele, filtrele
3. `/profile` → ölçüleri doldur → AI Ayarları sekmesinde Gemini API key gir
4. `/chat` → bütçe + renk tonu seç → mesaj yaz → ürün önerilerini ve "Sepete Ekle" butonlarını gör
5. `/cart` → sepeti gör → Siparişi Tamamla → `/checkout` → Sipariş Ver → `/order-success`

---

## Toplu Git Komutları

Tüm frontend tamamlandıktan sonra:

```bash
cd "D:\Private\Projeler\.net\e-ticaret"
git add frontend/
git commit -m "feat: add Angular 20 frontend with Trendyol UI and AI chat

- Standalone components, Signals state management
- Session-based auth (no password)
- Product listing with category/color/size/price filters
- Product detail page
- Profile: body measurements + Gemini API settings
- AI chat: SSE streaming, combo recommendations, 'Add to Cart' buttons
- Cart management
- Mock checkout + order success"
```
