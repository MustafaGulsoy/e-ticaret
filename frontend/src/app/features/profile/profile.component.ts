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
