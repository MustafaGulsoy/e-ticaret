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
