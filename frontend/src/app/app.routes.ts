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
