import { Injectable, signal, computed } from '@angular/core';
import { SurveyState, StateLogEntry } from './store.models';
import { Survey } from '../../shared/models/survey.model';
import { ApiError } from '../../shared/models/api-response.model';

@Injectable({ providedIn: 'root' })
export class SurveyStore {
  // Writable state
  private readonly _state = signal<SurveyState>({
    surveys: [],
    currentSurvey: null,
    loading: false,
    error: null
  });

  private readonly _actionLog = signal<StateLogEntry[]>([]);

  // Public readonly computed signals
  readonly surveys = computed(() => this._state().surveys);
  readonly currentSurvey = computed(() => this._state().currentSurvey);
  readonly loading = computed(() => this._state().loading);
  readonly error = computed(() => this._state().error);
  readonly totalQuestions = computed(() =>
    this._state().currentSurvey?.questions.length ?? 0
  );
  readonly validQuestions = computed(() => {
    const survey = this._state().currentSurvey;
    if (!survey) return 0;
    return survey.questions.filter(q =>
      q.title.trim().length >= 1 &&
      q.title.trim().length <= 500 &&
      q.options.length >= 1
    ).length;
  });
  readonly actionLog = computed(() => this._actionLog());

  // Mutation methods
  setSurveys(surveys: Survey[]): void {
    this._state.update(state => ({ ...state, surveys }));
    this.logAction('SET_SURVEYS');
  }

  addSurvey(survey: Survey): void {
    this._state.update(state => ({ ...state, surveys: [...state.surveys, survey] }));
    this.logAction('ADD_SURVEY');
  }

  updateSurvey(survey: Survey): void {
    this._state.update(state => ({
      ...state,
      surveys: state.surveys.map(s => s.id === survey.id ? survey : s)
    }));
    this.logAction('UPDATE_SURVEY');
  }

  removeSurvey(id: string): void {
    this._state.update(state => ({
      ...state,
      surveys: state.surveys.filter(s => s.id !== id)
    }));
    this.logAction('REMOVE_SURVEY');
  }

  setCurrentSurvey(survey: Survey | null): void {
    this._state.update(state => ({ ...state, currentSurvey: survey }));
    this.logAction('SET_CURRENT_SURVEY');
  }

  setLoading(loading: boolean): void {
    this._state.update(state => ({ ...state, loading }));
  }

  setError(error: ApiError | null): void {
    this._state.update(state => ({ ...state, error }));
    if (error) this.logAction('SET_ERROR');
  }

  private logAction(operation: string): void {
    const entry: StateLogEntry = { operation, timestamp: new Date().toISOString() };
    const log = this._actionLog();
    this._actionLog.set([...log.slice(-49), entry]); // Keep last 50
  }
}
