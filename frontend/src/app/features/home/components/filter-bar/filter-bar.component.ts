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
          @for (cat of categories; track cat.label) {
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
