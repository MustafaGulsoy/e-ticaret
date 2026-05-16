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
