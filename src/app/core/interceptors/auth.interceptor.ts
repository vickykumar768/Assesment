import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError, timer, switchMap } from 'rxjs';
import { AuthStore } from '../store/auth.store';
import { LoggingService } from '../services/logging.service';
import { API_CONFIG } from '../services/api.config';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authStore = inject(AuthStore);
  const router = inject(Router);
  const loggingService = inject(LoggingService);
  const apiConfig = inject(API_CONFIG);

  let request = req;

  // Attach Bearer token if request matches API base URL and token exists
  if (req.url.startsWith(apiConfig.baseUrl) && authStore.token()) {
    request = req.clone({
      setHeaders: { Authorization: `Bearer ${authStore.token()}` }
    });
  }

  return next(request).pipe(
    catchError((error: HttpErrorResponse) => {
      // Log all 4xx/5xx errors
      if (error.status >= 400 || error.status === 0) {
        loggingService.logHttpError({
          method: req.method,
          url: req.url,
          status: error.status,
          timestamp: new Date().toISOString(),
          message: error.message || 'Unknown error'
        });
      }

      // 401/403: clear auth, redirect to login, no retry
      if (error.status === 401 || error.status === 403) {
        authStore.clearAuth();
        sessionStorage.removeItem('auth_token');
        router.navigate(['/login']);
        return throwError(() => error);
      }

      // Network error (status 0) or 500: retry once after 1000ms
      if (error.status === 0 || error.status === 500) {
        return timer(1000).pipe(
          switchMap(() => next(request)),
          catchError((retryError: HttpErrorResponse) => {
            // Log the retry failure too
            loggingService.logHttpError({
              method: req.method,
              url: req.url,
              status: retryError.status,
              timestamp: new Date().toISOString(),
              message: retryError.message || 'Retry failed'
            });
            return throwError(() => retryError);
          })
        );
      }

      return throwError(() => error);
    })
  );
};
