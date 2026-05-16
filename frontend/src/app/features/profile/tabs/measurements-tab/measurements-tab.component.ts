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
