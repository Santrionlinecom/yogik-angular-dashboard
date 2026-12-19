import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { decodeJwt } from './fake-jwt';
import { LoginResponse } from './models';

export const TOKEN_KEY = 'gc-demo-token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly token = signal<string | null>(readToken());

  /** Klaim token yang masih berlaku, atau null. */
  readonly claims = computed(() => decodeJwt(this.token()));
  readonly isLoggedIn = computed(() => this.claims() !== null);
  readonly isAdmin = computed(() => this.claims()?.role === 'admin');

  getToken(): string | null {
    return this.claims() ? this.token() : null;
  }

  login(email: string, password: string): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${environment.apiUrl}/login`, { email, password }).pipe(
      tap((res) => {
        localStorage.setItem(TOKEN_KEY, res.access_token);
        this.token.set(res.access_token);
      }),
    );
  }

  logout(redirect = true): void {
    localStorage.removeItem(TOKEN_KEY);
    this.token.set(null);
    if (redirect) void this.router.navigateByUrl('/login');
  }
}

function readToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}
