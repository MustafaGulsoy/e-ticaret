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
