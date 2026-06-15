import { Injectable, signal, computed } from '@angular/core';
import { AuthState } from './store.models';
import { User, UserRole } from '../../shared/models/user.model';

@Injectable({ providedIn: 'root' })
export class AuthStore {
  private readonly _state = signal<AuthState>({
    token: null,
    user: null,
    isAuthenticated: false,
    loginError: null
  });

  readonly user = computed(() => this._state().user);
  readonly isAuthenticated = computed(() => this._state().isAuthenticated);
  readonly userRole = computed<UserRole | null>(() => this._state().user?.role ?? null);
  readonly loginError = computed(() => this._state().loginError);
  readonly token = computed(() => this._state().token);

  setAuthenticated(token: string, user: User): void {
    this._state.set({
      token,
      user,
      isAuthenticated: true,
      loginError: null
    });
  }

  clearAuth(): void {
    this._state.set({
      token: null,
      user: null,
      isAuthenticated: false,
      loginError: null
    });
  }

  setLoginError(message: string): void {
    this._state.update(state => ({ ...state, loginError: message }));
  }
}
