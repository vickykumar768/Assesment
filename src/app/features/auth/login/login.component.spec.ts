import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute, convertToParamMap } from '@angular/router';
import { of, throwError } from 'rxjs';
import { signal } from '@angular/core';

import { LoginComponent } from './login.component';
import { AuthService } from '../../../core/services/auth.service';
import { AuthStore } from '../../../core/store/auth.store';
import { AuthToken, UserRole } from '../../../shared/models/user.model';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let authServiceSpy: jasmine.SpyObj<AuthService>;
  let routerSpy: jasmine.SpyObj<Router>;
  let mockAuthStore: { loginError: ReturnType<typeof signal> };

  const mockAuthToken: AuthToken = {
    token: 'mock-jwt-token',
    expiresAt: Date.now() + 3600000,
    user: { id: '1', email: 'admin@example.com', role: UserRole.Admin }
  };

  function createActivatedRoute(returnUrl: string | null = null) {
    return {
      snapshot: {
        queryParamMap: convertToParamMap(returnUrl ? { returnUrl } : {})
      }
    };
  }

  function setupTestBed(returnUrl: string | null = null) {
    authServiceSpy = jasmine.createSpyObj('AuthService', ['login']);
    routerSpy = jasmine.createSpyObj('Router', ['navigateByUrl']);
    mockAuthStore = { loginError: signal<string | null>(null) };

    TestBed.configureTestingModule({
      imports: [LoginComponent, ReactiveFormsModule],
      providers: [
        { provide: AuthService, useValue: authServiceSpy },
        { provide: AuthStore, useValue: mockAuthStore },
        { provide: Router, useValue: routerSpy },
        { provide: ActivatedRoute, useValue: createActivatedRoute(returnUrl) }
      ]
    });

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  describe('Rendering', () => {
    beforeEach(() => setupTestBed());

    it('should render an email input field', () => {
      const emailInput = fixture.nativeElement.querySelector('input#email');
      expect(emailInput).toBeTruthy();
      expect(emailInput.type).toBe('email');
    });

    it('should render a password input field', () => {
      const passwordInput = fixture.nativeElement.querySelector('input#password');
      expect(passwordInput).toBeTruthy();
      expect(passwordInput.type).toBe('password');
    });

    it('should render a submit button', () => {
      const button = fixture.nativeElement.querySelector('button[type="submit"]');
      expect(button).toBeTruthy();
      expect(button.textContent.trim()).toBe('Sign In');
    });
  });

  describe('Validation', () => {
    beforeEach(() => setupTestBed());

    it('should disable the submit button when the form is invalid', () => {
      const button = fixture.nativeElement.querySelector('button[type="submit"]');
      expect(button.disabled).toBeTrue();
    });

    it('should show email required error when field is touched and empty', () => {
      const emailControl = component.loginForm.get('email')!;
      emailControl.markAsTouched();
      fixture.detectChanges();

      const error = fixture.nativeElement.querySelector('.form-field .field-error');
      expect(error).toBeTruthy();
      expect(error.textContent).toContain('Email is required');
    });

    it('should show password required error when field is touched and empty', () => {
      const passwordControl = component.loginForm.get('password')!;
      passwordControl.markAsTouched();
      fixture.detectChanges();

      const errors = fixture.nativeElement.querySelectorAll('.form-field .field-error');
      const passwordError = Array.from(errors).find(
        (el: any) => el.textContent.includes('Password is required')
      );
      expect(passwordError).toBeTruthy();
    });
  });

  describe('Submission', () => {
    beforeEach(() => setupTestBed());

    it('should call AuthService.login with correct credentials on form submit', () => {
      authServiceSpy.login.and.returnValue(of(mockAuthToken));

      component.loginForm.setValue({ email: 'admin@example.com', password: 'admin123' });
      component.onSubmit();

      expect(authServiceSpy.login).toHaveBeenCalledWith({
        email: 'admin@example.com',
        password: 'admin123'
      });
    });

    it('should navigate to returnUrl on successful login', () => {
      // Recreate with a returnUrl
      TestBed.resetTestingModule();
      setupTestBed('/dashboard');

      authServiceSpy.login.and.returnValue(of(mockAuthToken));

      component.loginForm.setValue({ email: 'admin@example.com', password: 'admin123' });
      component.onSubmit();

      expect(routerSpy.navigateByUrl).toHaveBeenCalledWith('/dashboard');
    });

    it('should navigate to /surveys by default on successful login when no returnUrl', () => {
      authServiceSpy.login.and.returnValue(of(mockAuthToken));

      component.loginForm.setValue({ email: 'admin@example.com', password: 'admin123' });
      component.onSubmit();

      expect(routerSpy.navigateByUrl).toHaveBeenCalledWith('/surveys');
    });
  });

  describe('Error handling', () => {
    beforeEach(() => setupTestBed());

    it('should display error message from AuthStore.loginError', () => {
      mockAuthStore.loginError.set('Invalid credentials');
      fixture.detectChanges();

      const errorBanner = fixture.nativeElement.querySelector('.error-banner');
      expect(errorBanner).toBeTruthy();
      expect(errorBanner.textContent.trim()).toBe('Invalid credentials');
    });

    it('should preserve email and password values on login failure', () => {
      authServiceSpy.login.and.returnValue(throwError(() => new Error('Auth failed')));

      component.loginForm.setValue({ email: 'user@test.com', password: 'secret123' });
      component.onSubmit();

      expect(component.loginForm.get('email')!.value).toBe('user@test.com');
      expect(component.loginForm.get('password')!.value).toBe('secret123');
    });

    it('should re-enable submit button after login failure', () => {
      authServiceSpy.login.and.returnValue(throwError(() => new Error('Auth failed')));

      component.loginForm.setValue({ email: 'user@test.com', password: 'secret123' });
      component.onSubmit();

      expect(component.isSubmitting).toBeFalse();
    });
  });
});
