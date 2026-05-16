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
