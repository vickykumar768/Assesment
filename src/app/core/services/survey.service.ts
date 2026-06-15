import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, tap, catchError, timeout, map, of } from 'rxjs';
import { Survey } from '../../shared/models/survey.model';
import { SurveyResponse, ApiError } from '../../shared/models/api-response.model';
import { SurveyStore } from '../store/survey.store';
import { API_CONFIG } from './api.config';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class SurveyService {
  private readonly http = inject(HttpClient);
  private readonly store = inject(SurveyStore);
  private readonly apiConfig = inject(API_CONFIG);
  private readonly TIMEOUT = 10000;

  getAll(): Observable<Survey[]> {
    this.store.setLoading(true);
    const suffix = environment.staticJson ? '.json' : '';
    return this.http.get<Survey[]>(`${this.apiConfig.baseUrl}/surveys${suffix}`).pipe(
      timeout(this.TIMEOUT),
      tap(surveys => {
        this.store.setSurveys(surveys);
        this.store.setLoading(false);
        this.store.setError(null);
      }),
      catchError(error => this.handleError(error, 'GET'))
    );
  }

  getById(id: string): Observable<Survey> {
    this.store.setLoading(true);
    const suffix = environment.staticJson ? '.json' : '';
    return this.http.get<Survey[]>(`${this.apiConfig.baseUrl}/surveys${suffix}`).pipe(
      timeout(this.TIMEOUT),
      map((surveys) => {
        const survey = surveys.find(s => s.id === id);
        if (!survey) {
          throw new HttpErrorResponse({ status: 404, statusText: 'Not Found' });
        }
        return survey;
      }),
      tap(survey => {
        this.store.setCurrentSurvey(survey);
        this.store.setLoading(false);
        this.store.setError(null);
      }),
      catchError(error => this.handleError(error, 'GET'))
    );
  }

  create(survey: Omit<Survey, 'id'>): Observable<Survey> {
    this.store.setLoading(true);

    if (environment.production) {
      // Static hosting: simulate create in-memory only
      const created: Survey = {
        ...survey,
        id: Date.now().toString()
      } as Survey;
      this.store.addSurvey(created);
      this.store.setLoading(false);
      this.store.setError(null);
      return of(created);
    }

    return this.http.post<Survey>(`${this.apiConfig.baseUrl}/surveys`, survey).pipe(
      timeout(this.TIMEOUT),
      tap(created => {
        this.store.addSurvey(created);
        this.store.setLoading(false);
        this.store.setError(null);
      }),
      catchError(error => this.handleError(error, 'POST'))
    );
  }

  update(survey: Survey): Observable<Survey> {
    this.store.setLoading(true);

    if (environment.production) {
      // Static hosting: simulate update in-memory only
      this.store.updateSurvey(survey);
      this.store.setLoading(false);
      this.store.setError(null);
      return of(survey);
    }

    return this.http.put<Survey>(`${this.apiConfig.baseUrl}/surveys/${survey.id}`, survey).pipe(
      timeout(this.TIMEOUT),
      tap(updated => {
        this.store.updateSurvey(updated);
        this.store.setLoading(false);
        this.store.setError(null);
      }),
      catchError(error => this.handleError(error, 'PUT'))
    );
  }

  delete(id: string): Observable<void> {
    this.store.setLoading(true);

    if (environment.production) {
      // Static hosting: simulate delete in-memory only
      this.store.removeSurvey(id);
      this.store.setLoading(false);
      this.store.setError(null);
      return of(void 0);
    }

    return this.http.delete<void>(`${this.apiConfig.baseUrl}/surveys/${id}`).pipe(
      timeout(this.TIMEOUT),
      tap(() => {
        this.store.removeSurvey(id);
        this.store.setLoading(false);
        this.store.setError(null);
      }),
      catchError(error => this.handleError(error, 'DELETE'))
    );
  }

  getResponses(surveyId: string): Observable<SurveyResponse[]> {
    this.store.setLoading(true);
    const suffix = environment.staticJson ? '.json' : '';
    const url = environment.staticJson
      ? `${this.apiConfig.baseUrl}/responses${suffix}`
      : `${this.apiConfig.baseUrl}/responses?surveyId=${surveyId}`;
    return this.http.get<SurveyResponse[]>(url).pipe(
      timeout(this.TIMEOUT),
      map((responses) => environment.staticJson
        ? responses.filter(r => r.surveyId === surveyId)
        : responses
      ),
      tap(() => {
        this.store.setLoading(false);
        this.store.setError(null);
      }),
      catchError(error => this.handleError(error, 'GET'))
    );
  }

  submitResponse(response: Omit<SurveyResponse, 'id'>): Observable<SurveyResponse> {
    if (environment.production) {
      // Static hosting: simulate submit in-memory only
      const created: SurveyResponse = {
        ...response,
        id: Date.now().toString()
      } as SurveyResponse;
      return of(created);
    }

    return this.http.post<SurveyResponse>(
      `${this.apiConfig.baseUrl}/responses`,
      response
    ).pipe(
      timeout(this.TIMEOUT),
      catchError(error => this.handleError(error, 'POST'))
    );
  }

  private handleError(error: HttpErrorResponse | Error, method: string): Observable<never> {
    this.store.setLoading(false);
    const apiError: ApiError = {
      status: error instanceof HttpErrorResponse ? error.status : 0,
      message: this.getErrorMessage(error),
      timestamp: new Date().toISOString(),
      url: error instanceof HttpErrorResponse ? (error.url ?? '') : '',
      method
    };
    this.store.setError(apiError);
    return throwError(() => apiError);
  }

  private getErrorMessage(error: HttpErrorResponse | Error): string {
    if (error instanceof HttpErrorResponse) {
      if (error.status === 0) return 'Service is temporarily unavailable';
      if (error.status === 404) return 'Requested resource was not found';
      return 'An unexpected error occurred';
    }
    return 'Request timed out';
  }
}
