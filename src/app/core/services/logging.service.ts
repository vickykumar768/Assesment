import { Injectable, signal, Signal } from '@angular/core';
import { ApiError } from '../../shared/models/api-response.model';

@Injectable({ providedIn: 'root' })
export class LoggingService {
  private readonly logs = signal<ApiError[]>([]);

  logHttpError(error: ApiError): void {
    this.logs.update(current => [...current.slice(-99), error]);
    console.error(`[${error.timestamp}] ${error.method} ${error.url} → ${error.status}`);
  }

  getRecentLogs(): Signal<ApiError[]> {
    return this.logs.asReadonly();
  }
}
