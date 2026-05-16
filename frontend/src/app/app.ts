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
export class App implements OnInit {
  auth = inject(AuthService);
  private cartService = inject(CartService);

  ngOnInit() {
    if (this.auth.isLoggedIn()) {
      this.cartService.loadCart().subscribe();
    }
  }
}
