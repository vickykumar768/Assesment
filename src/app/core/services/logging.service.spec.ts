import { TestBed } from '@angular/core/testing';
import { LoggingService } from './logging.service';
import { ApiError } from '../../shared/models/api-response.model';

describe('LoggingService', () => {
  let service: LoggingService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LoggingService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should start with an empty log', () => {
    const logs = service.getRecentLogs();
    expect(logs()).toEqual([]);
  });

  it('should log an HTTP error', () => {
    const error: ApiError = {
      status: 404,
      message: 'Not Found',
      timestamp: '2024-01-01T00:00:00.000Z',
      url: '/api/surveys/1',
      method: 'GET'
    };

    service.logHttpError(error);

    const logs = service.getRecentLogs();
    expect(logs().length).toBe(1);
    expect(logs()[0]).toEqual(error);
  });

  it('should log multiple errors in order', () => {
    const error1: ApiError = {
      status: 404,
      message: 'Not Found',
      timestamp: '2024-01-01T00:00:00.000Z',
      url: '/api/surveys/1',
      method: 'GET'
    };
    const error2: ApiError = {
      status: 500,
      message: 'Internal Server Error',
      timestamp: '2024-01-01T00:01:00.000Z',
      url: '/api/surveys',
      method: 'POST'
    };

    service.logHttpError(error1);
    service.logHttpError(error2);

    const logs = service.getRecentLogs();
    expect(logs().length).toBe(2);
    expect(logs()[0]).toEqual(error1);
    expect(logs()[1]).toEqual(error2);
  });

  it('should bound the log at 100 entries', () => {
    for (let i = 0; i < 105; i++) {
      const error: ApiError = {
        status: 500,
        message: `Error ${i}`,
        timestamp: `2024-01-01T00:${String(i).padStart(2, '0')}:00.000Z`,
        url: `/api/resource/${i}`,
        method: 'GET'
      };
      service.logHttpError(error);
    }

    const logs = service.getRecentLogs();
    expect(logs().length).toBe(100);
    // The first 5 entries should have been evicted; the oldest remaining should be error 5
    expect(logs()[0].message).toBe('Error 5');
    expect(logs()[99].message).toBe('Error 104');
  });

  it('should return a readonly signal from getRecentLogs', () => {
    const logs = service.getRecentLogs();
    // Readonly signals don't have set/update methods
    expect((logs as unknown as Record<string, unknown>)['set']).toBeUndefined();
    expect((logs as unknown as Record<string, unknown>)['update']).toBeUndefined();
  });

  it('should log to console.error', () => {
    const consoleSpy = spyOn(console, 'error');
    const error: ApiError = {
      status: 403,
      message: 'Forbidden',
      timestamp: '2024-01-01T12:00:00.000Z',
      url: '/api/admin',
      method: 'DELETE'
    };

    service.logHttpError(error);

    expect(consoleSpy).toHaveBeenCalledWith(
      '[2024-01-01T12:00:00.000Z] DELETE /api/admin → 403'
    );
  });
});
