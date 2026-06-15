import { Component, DestroyRef, OnInit, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { BarChartComponent, BarChartData } from './bar-chart/bar-chart.component';
import { PieChartComponent, PieChartData } from './pie-chart/pie-chart.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner/loading-spinner.component';
import { ErrorMessageComponent } from '../../shared/components/error-message/error-message.component';
import { SurveyService } from '../../core/services/survey.service';
import { Survey, Question } from '../../shared/models/survey.model';
import { SurveyResponse, Answer } from '../../shared/models/api-response.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    BarChartComponent,
    PieChartComponent,
    LoadingSpinnerComponent,
    ErrorMessageComponent
  ],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  private readonly surveyService = inject(SurveyService);
  private readonly destroyRef = inject(DestroyRef);

  private readonly _loading = signal<boolean>(false);
  private readonly _error = signal<string | null>(null);
  private readonly _surveys = signal<Survey[]>([]);
  private readonly _responses = signal<SurveyResponse[]>([]);
  private readonly _selectedSurveyId = signal<string | null>(null);
  private readonly _selectedQuestionId = signal<string | null>(null);

  readonly loading = computed(() => this._loading());
  readonly error = computed(() => this._error());
  readonly surveys = computed(() => this._surveys());
  readonly responses = computed(() => this._responses());
  readonly selectedSurveyId = computed(() => this._selectedSurveyId());
  readonly selectedQuestionId = computed(() => this._selectedQuestionId());

  readonly selectedSurvey = computed<Survey | null>(() => {
    const id = this._selectedSurveyId();
    return this._surveys().find(s => s.id === id) ?? null;
  });

  readonly questions = computed<Question[]>(() => {
    const survey = this.selectedSurvey();
    return survey ? survey.questions : [];
  });

  readonly barChartData = computed<BarChartData[]>(() => {
    const survey = this.selectedSurvey();
    const responses = this._responses();
    if (!survey) return [];

    return survey.questions.map(question => {
      const count = responses.reduce((total, response) => {
        const hasAnswer = response.answers.some(
          (answer: Answer) => answer.questionId === question.id
        );
        return hasAnswer ? total + 1 : total;
      }, 0);
      return { label: question.title, count };
    });
  });

  readonly pieChartData = computed<PieChartData[]>(() => {
    const selectedId = this._selectedQuestionId();
    const survey = this.selectedSurvey();
    const responses = this._responses();

    if (!selectedId || !survey) return [];

    const question = survey.questions.find(q => q.id === selectedId);
    if (!question || question.options.length === 0) return [];

    const optionCounts = new Map<string, number>();
    question.options.forEach(opt => optionCounts.set(opt.text, 0));

    responses.forEach(response => {
      const answer = response.answers.find((a: Answer) => a.questionId === selectedId);
      if (answer) {
        const values = Array.isArray(answer.value) ? answer.value : [answer.value];
        values.forEach(val => {
          const option = question.options.find(opt => opt.id === val || opt.text === val);
          if (option) {
            optionCounts.set(option.text, (optionCounts.get(option.text) ?? 0) + 1);
          }
        });
      }
    });

    const totalCount = Array.from(optionCounts.values()).reduce((sum, c) => sum + c, 0);
    return question.options.map(opt => {
      const count = optionCounts.get(opt.text) ?? 0;
      const percentage = totalCount > 0 ? (count / totalCount) * 100 : 0;
      return { option: opt.text, count, percentage };
    });
  });

  ngOnInit(): void {
    this.fetchData();
  }

  fetchData(): void {
    this._loading.set(true);
    this._error.set(null);

    this.surveyService.getAll().pipe(
      takeUntilDestroyed(this.destroyRef)
    ).subscribe({
      next: (surveys: Survey[]) => {
        this._surveys.set(surveys);
        if (surveys.length > 0) {
          const selectedId = this._selectedSurveyId() ?? surveys[0].id;
          this._selectedSurveyId.set(selectedId);
          this.loadResponses(selectedId);
        } else {
          this._loading.set(false);
        }
      },
      error: () => {
        this._loading.set(false);
        this._error.set('Failed to load survey data. Please try again.');
      }
    });
  }

  onSurveySelected(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this._selectedSurveyId.set(target.value);
    this._selectedQuestionId.set(null);
    this.loadResponses(target.value);
  }

  onBarClicked(questionLabel: string): void {
    const survey = this.selectedSurvey();
    if (!survey) return;
    const question = survey.questions.find(q => q.title === questionLabel);
    if (question) {
      this._selectedQuestionId.set(question.id);
    }
  }

  onQuestionSelected(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this._selectedQuestionId.set(target.value);
  }

  getAnswerForQuestion(response: SurveyResponse, questionId: string): string {
    const answer = response.answers.find(a => a.questionId === questionId);
    if (!answer) return '—';
    if (Array.isArray(answer.value)) {
      return answer.value.join(', ');
    }
    return answer.value || '—';
  }

  getCompletionRate(): number {
    const survey = this.selectedSurvey();
    const responses = this._responses();
    if (!survey || responses.length === 0) return 0;

    const totalPossibleAnswers = survey.questions.length * responses.length;
    const totalActualAnswers = responses.reduce((total, r) => total + r.answers.length, 0);
    return Math.round((totalActualAnswers / totalPossibleAnswers) * 100);
  }

  private loadResponses(surveyId: string): void {
    this._loading.set(true);
    this.surveyService.getResponses(surveyId).pipe(
      takeUntilDestroyed(this.destroyRef)
    ).subscribe({
      next: (responses: SurveyResponse[]) => {
        this._responses.set(responses);
        this._loading.set(false);
        // Auto-select first question with options
        const survey = this._surveys().find(s => s.id === surveyId);
        if (survey && survey.questions.length > 0) {
          const questionWithOptions = survey.questions.find(q => q.options.length > 0);
          this._selectedQuestionId.set(questionWithOptions?.id ?? survey.questions[0].id);
        }
      },
      error: () => {
        this._loading.set(false);
        this._error.set('Failed to load response data. Please try again.');
      }
    });
  }
}
