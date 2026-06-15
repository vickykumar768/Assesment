import { TestBed } from '@angular/core/testing';
import { HttpClient, HttpErrorResponse, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router } from '@angular/router';
import { fakeAsync, tick } from '@angular/core/testing';

import { authInterceptor } from './auth.interceptor';
import { AuthStore } from '../store/auth.store';
import { LoggingService } from '../services/logging.service';
import { API_CONFIG } from '../services/api.config';

describe('authInterceptor', () => {
  let httpClient: HttpClient;
  let httpTesting: HttpTestingController;
  let authStore: AuthStore;
  let router: Router;
  let loggingService: LoggingService;

  const API_BASE_URL = 'http://localhost:3000';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        AuthStore,
        LoggingService,
        { provide: API_CONFIG, useValue: { baseUrl: API_BASE_URL } },
        {
          provide: Router,
          useValue: jasmine.createSpyObj('Router', ['navigate'])
        }
      ]
    });

    httpClient = TestBed.inject(HttpClient);
    httpTesting = TestBed.inject(HttpTestingController);
    authStore = TestBed.inject(AuthStore);
    router = TestBed.inject(Router);
    loggingService = TestBed.inject(LoggingService);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  describe('Token Attachment', () => {
    it('should attach Bearer token when URL starts with API base URL and token exists', () => {
      authStore.setAuthenticated('test-jwt-token', { id: '1', email: 'admin@example.com', role: 'admin' as any });

      httpClient.get(`${API_BASE_URL}/surveys`).subscribe();

      const req = httpTesting.expectOne(`${API_BASE_URL}/surveys`);
      expect(req.request.headers.get('Authorization')).toBe('Bearer test-jwt-token');
      req.flush([]);
    });

    it('should NOT attach token when URL does not start with API base URL', () => {
      authStore.setAuthenticated('test-jwt-token', { id: '1', email: 'admin@example.com', role: 'admin' as any });

      httpClient.get('https://external-api.com/data').subscribe();

      const req = httpTesting.expectOne('https://external-api.com/data');
      expect(req.request.headers.has('Authorization')).toBeFalse();
      req.flush({});
    });

    it('should NOT attach token when no token exists', () => {
      // AuthStore starts with null token by default

      httpClient.get(`${API_BASE_URL}/surveys`).subscribe();

      const req = httpTesting.expectOne(`${API_BASE_URL}/surveys`);
      expect(req.request.headers.has('Authorization')).toBeFalse();
      req.flush([]);
    });
  });

  describe('Error Handling - 401', () => {
    it('should clear auth store on 401', () => {
      authStore.setAuthenticated('test-token', { id: '1', email: 'admin@example.com', role: 'admin' as any });
      spyOn(authStore, 'clearAuth').and.callThrough();

      httpClient.get(`${API_BASE_URL}/surveys`).subscribe({
        error: () => { /* expected error */ }
      });

      const req = httpTesting.expectOne(`${API_BASE_URL}/surveys`);
      req.flush('Unauthorized', { status: 401, statusText: 'Unauthorized' });

      expect(authStore.clearAuth).toHaveBeenCalled();
    });

    it('should redirect to /login on 401', () => {
      authStore.setAuthenticated('test-token', { id: '1', email: 'admin@example.com', role: 'admin' as any });

      httpClient.get(`${API_BASE_URL}/surveys`).subscribe({
        error: () => { /* expected error */ }
      });

      const req = httpTesting.expectOne(`${API_BASE_URL}/surveys`);
      req.flush('Unauthorized', { status: 401, statusText: 'Unauthorized' });

      expect(router.navigate).toHaveBeenCalledWith(['/login']);
    });

    it('should NOT retry on 401', () => {
      authStore.setAuthenticated('test-token', { id: '1', email: 'admin@example.com', role: 'admin' as any });

      httpClient.get(`${API_BASE_URL}/surveys`).subscribe({
        error: () => { /* expected error */ }
      });

      const req = httpTesting.expectOne(`${API_BASE_URL}/surveys`);
      req.flush('Unauthorized', { status: 401, statusText: 'Unauthorized' });

      // No additional request should have been made (no retry)
      httpTesting.expectNone(`${API_BASE_URL}/surveys`);
    });
  });

  describe('Error Handling - 403', () => {
    it('should clear auth store on 403', () => {
      authStore.setAuthenticated('test-token', { id: '1', email: 'admin@example.com', role: 'admin' as any });
      spyOn(authStore, 'clearAuth').and.callThrough();

      httpClient.get(`${API_BASE_URL}/surveys`).subscribe({
        error: () => { /* expected error */ }
      });

      const req = httpTesting.expectOne(`${API_BASE_URL}/surveys`);
      req.flush('Forbidden', { status: 403, statusText: 'Forbidden' });

      expect(authStore.clearAuth).toHaveBeenCalled();
    });

    it('should redirect to /login on 403', () => {
      authStore.setAuthenticated('test-token', { id: '1', email: 'admin@example.com', role: 'admin' as any });

      httpClient.get(`${API_BASE_URL}/surveys`).subscribe({
        error: () => { /* expected error */ }
      });

      const req = httpTesting.expectOne(`${API_BASE_URL}/surveys`);
      req.flush('Forbidden', { status: 403, statusText: 'Forbidden' });

      expect(router.navigate).toHaveBeenCalledWith(['/login']);
    });

    it('should NOT retry on 403', () => {
      authStore.setAuthenticated('test-token', { id: '1', email: 'admin@example.com', role: 'admin' as any });

      httpClient.get(`${API_BASE_URL}/surveys`).subscribe({
        error: () => { /* expected error */ }
      });

      const req = httpTesting.expectOne(`${API_BASE_URL}/surveys`);
      req.flush('Forbidden', { status: 403, statusText: 'Forbidden' });

      httpTesting.expectNone(`${API_BASE_URL}/surveys`);
    });
  });

  describe('Error Handling - 500', () => {
    it('should retry exactly once after 1000ms delay on 500', fakeAsync(() => {
      httpClient.get(`${API_BASE_URL}/surveys`).subscribe({
        next: (res) => {
          expect(res).toEqual([{ id: '1' }]);
        }
      });

      // First request fails with 500
      const firstReq = httpTesting.expectOne(`${API_BASE_URL}/surveys`);
      firstReq.flush('Server Error', { status: 500, statusText: 'Internal Server Error' });

      // Before delay, no retry should happen
      httpTesting.expectNone(`${API_BASE_URL}/surveys`);

      // Advance time by 1000ms
      tick(1000);

      // Retry request should now be made
      const retryReq = httpTesting.expectOne(`${API_BASE_URL}/surveys`);
      retryReq.flush([{ id: '1' }]);
    }));

    it('should propagate error if retry also fails', fakeAsync(() => {
      let receivedError: HttpErrorResponse | undefined;

      httpClient.get(`${API_BASE_URL}/surveys`).subscribe({
        error: (err) => {
          receivedError = err;
        }
      });

      // First request fails with 500
      const firstReq = httpTesting.expectOne(`${API_BASE_URL}/surveys`);
      firstReq.flush('Server Error', { status: 500, statusText: 'Internal Server Error' });

      tick(1000);

      // Retry also fails
      const retryReq = httpTesting.expectOne(`${API_BASE_URL}/surveys`);
      retryReq.flush('Server Error', { status: 500, statusText: 'Internal Server Error' });

      expect(receivedError).toBeDefined();
      expect(receivedError!.status).toBe(500);
    }));

    it('should log the error to LoggingService on 500', fakeAsync(() => {
      spyOn(loggingService, 'logHttpError').and.callThrough();

      httpClient.get(`${API_BASE_URL}/surveys`).subscribe({
        error: () => { /* expected error */ }
      });

      const firstReq = httpTesting.expectOne(`${API_BASE_URL}/surveys`);
      firstReq.flush('Server Error', { status: 500, statusText: 'Internal Server Error' });

      tick(1000);

      // Let the retry also fail to complete the observable
      const retryReq = httpTesting.expectOne(`${API_BASE_URL}/surveys`);
      retryReq.flush('Server Error', { status: 500, statusText: 'Internal Server Error' });

      expect(loggingService.logHttpError).toHaveBeenCalled();
      const loggedError = (loggingService.logHttpError as jasmine.Spy).calls.first().args[0];
      expect(loggedError.status).toBe(500);
      expect(loggedError.method).toBe('GET');
      expect(loggedError.url).toBe(`${API_BASE_URL}/surveys`);
      expect(loggedError.timestamp).toBeDefined();
    }));
  });

  describe('Error Handling - Network Error (status 0)', () => {
    it('should retry exactly once after 1000ms delay on network error', fakeAsync(() => {
      httpClient.get(`${API_BASE_URL}/surveys`).subscribe({
        next: (res) => {
          expect(res).toEqual([{ id: '1' }]);
        }
      });

      // First request fails with network error (status 0)
      const firstReq = httpTesting.expectOne(`${API_BASE_URL}/surveys`);
      firstReq.error(new ProgressEvent('error'), { status: 0, statusText: 'Unknown Error' });

      // Before delay, no retry
      httpTesting.expectNone(`${API_BASE_URL}/surveys`);

      tick(1000);

      // Retry succeeds
      const retryReq = httpTesting.expectOne(`${API_BASE_URL}/surveys`);
      retryReq.flush([{ id: '1' }]);
    }));

    it('should log the error to LoggingService on network error', fakeAsync(() => {
      spyOn(loggingService, 'logHttpError').and.callThrough();

      httpClient.get(`${API_BASE_URL}/surveys`).subscribe({
        error: () => { /* expected error */ }
      });

      const firstReq = httpTesting.expectOne(`${API_BASE_URL}/surveys`);
      firstReq.error(new ProgressEvent('error'), { status: 0, statusText: 'Unknown Error' });

      tick(1000);

      // Retry also fails
      const retryReq = httpTesting.expectOne(`${API_BASE_URL}/surveys`);
      retryReq.error(new ProgressEvent('error'), { status: 0, statusText: 'Unknown Error' });

      expect(loggingService.logHttpError).toHaveBeenCalled();
      const loggedError = (loggingService.logHttpError as jasmine.Spy).calls.first().args[0];
      expect(loggedError.status).toBe(0);
      expect(loggedError.method).toBe('GET');
      expect(loggedError.url).toBe(`${API_BASE_URL}/surveys`);
    }));
  });
});
