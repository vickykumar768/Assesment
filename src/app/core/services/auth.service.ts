import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, tap, catchError, throwError, map } from 'rxjs';
import { AuthToken, LoginCredentials } from '../../shared/models/user.model';
import { AuthStore } from '../store/auth.store';
import { API_CONFIG } from './api.config';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly authStore = inject(AuthStore);
  private readonly apiConfig = inject(API_CONFIG);

  private readonly TOKEN_KEY = 'auth_token';

  login(credentials: LoginCredentials): Observable<AuthToken> {
    const suffix = environment.staticJson ? '.json' : '';
    return this.http.get<AuthToken[]>(
      `${this.apiConfig.baseUrl}/login${suffix}`
    ).pipe(
      map((results) => {
        const match = environment.staticJson
          ? results.find((r) => r.user.email === credentials.email)
          : results.find((r) => r.user.email === credentials.email);
        if (!match) {
          throw new HttpErrorResponse({ status: 401, statusText: 'Unauthorized' });
        }
        return match;
      }),
      tap((authToken) => {
        sessionStorage.setItem(this.TOKEN_KEY, JSON.stringify(authToken));
        this.authStore.setAuthenticated(authToken.token, authToken.user);
      }),
      catchError((error: HttpErrorResponse) => {
        if (error.status === 0) {
          this.authStore.setLoginError('Service is unavailable');
        } else {
          this.authStore.setLoginError('Invalid credentials');
        }
        return throwError(() => error);
      })
    );
  }

  logout(): void {
    sessionStorage.removeItem(this.TOKEN_KEY);
    this.authStore.clearAuth();
  }

  isTokenValid(): boolean {
    const stored = sessionStorage.getItem(this.TOKEN_KEY);
    if (!stored) {
      return false;
    }

    try {
      const authToken: AuthToken = JSON.parse(stored);
      return authToken.expiresAt > Date.now();
    } catch {
      return false;
    }
  }

  initializeAuth(): void {
    const stored = sessionStorage.getItem(this.TOKEN_KEY);
    if (!stored) {
      return;
    }

    try {
      const authToken: AuthToken = JSON.parse(stored);
      if (authToken.expiresAt > Date.now()) {
        this.authStore.setAuthenticated(authToken.token, authToken.user);
      } else {
        sessionStorage.removeItem(this.TOKEN_KEY);
        this.authStore.clearAuth();
      }
    } catch {
      sessionStorage.removeItem(this.TOKEN_KEY);
      this.authStore.clearAuth();
    }
  }
}
