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
