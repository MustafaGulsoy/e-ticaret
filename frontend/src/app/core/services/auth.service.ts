import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { LoginResponse } from '../models/auth.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly SESSION_KEY = 'tc_session_id';
  private readonly USERNAME_KEY = 'tc_username';

  readonly isLoggedIn = signal(this.hasSession());
  readonly username = signal(localStorage.getItem(this.USERNAME_KEY) ?? '');

  constructor(private http: HttpClient, private router: Router) {}

  login(username: string) {
    return this.http.post<LoginResponse>(`${environment.apiUrl}/api/auth/login`, { username });
  }

  saveSession(res: LoginResponse) {
    localStorage.setItem(this.SESSION_KEY, res.sessionId);
    localStorage.setItem(this.USERNAME_KEY, res.username);
    this.isLoggedIn.set(true);
    this.username.set(res.username);
  }

  logout() {
    this.http.post(`${environment.apiUrl}/api/auth/logout`, {}).subscribe();
    localStorage.removeItem(this.SESSION_KEY);
    localStorage.removeItem(this.USERNAME_KEY);
    this.isLoggedIn.set(false);
    this.username.set('');
    this.router.navigate(['/login']);
  }

  getSessionId(): string | null {
    return localStorage.getItem(this.SESSION_KEY);
  }

  private hasSession(): boolean {
    return !!localStorage.getItem(this.SESSION_KEY);
  }
}
