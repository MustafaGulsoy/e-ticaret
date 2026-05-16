import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export interface MeasurementDto {
  height: number; weight: number; bodyType: string;
  chestCircumference: number; waistCircumference: number; hipCircumference: number;
  shoulderWidth: number; armLength: number; legLength: number;
  inseamLength: number; neckCircumference: number;
}

export interface SettingsDto { geminiApiKey: string; geminiModel: string; }

export interface ProfileDto { username: string; measurement: MeasurementDto | null; settings: SettingsDto | null; }

@Injectable({ providedIn: 'root' })
export class ProfileService {
  private base = `${environment.apiUrl}/api/profile`;
  constructor(private http: HttpClient) {}

  getProfile() { return this.http.get<ProfileDto>(this.base); }
  updateMeasurements(dto: MeasurementDto) { return this.http.put(this.base + '/measurements', dto); }
  updateSettings(dto: SettingsDto) { return this.http.put(this.base + '/settings', dto); }
}
