import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute, Router } from '@angular/router';
import { ReactiveFormsModule, FormGroup, FormControl, FormArray } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { ErrorMessageComponent } from '../../../shared/components/error-message/error-message.component';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { SurveyService } from '../../../core/services/survey.service';
import { SurveyStore } from '../../../core/store/survey.store';
import { AuthStore } from '../../../core/store/auth.store';
import { Survey, Question, QuestionType } from '../../../shared/models/survey.model';
import { UserRole } from '../../../shared/models/user.model';

@Component({
  selector: 'app-survey-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    ReactiveFormsModule,
    LoadingSpinnerComponent,
    ErrorMessageComponent,
    ConfirmDialogComponent
  ],
  templateUrl: './survey-detail.component.html',
  styleUrls: ['./survey-detail.component.scss']
})
export class SurveyDetailComponent implements OnInit {
  private readonly surveyService = inject(SurveyService);
  readonly surveyStore = inject(SurveyStore);
  private readonly authStore = inject(AuthStore);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  survey: Survey | null = null;
  showDeleteConfirm = false;
  responseForm!: FormGroup;
  submitting = false;
  submitted = false;
  submitError: string | null = null;

  private surveyId = '';

  ngOnInit(): void {
    this.surveyId = this.route.snapshot.paramMap.get('id') ?? '';
    if (this.surveyId) {
      this.loadSurvey();
    }
  }

  loadSurvey(): void {
    this.surveyService.getById(this.surveyId).pipe(
      takeUntilDestroyed(this.destroyRef)
    ).subscribe({
      next: (survey) => {
        this.survey = survey;
        if (this.isUser()) {
          this.buildResponseForm(survey.questions);
        }
      }
    });
  }

  isAdmin(): boolean {
    return this.authStore.userRole() === UserRole.Admin;
  }

  isUser(): boolean {
    return this.authStore.userRole() === UserRole.User;
  }

  getQuestionTypeLabel(type: QuestionType): string {
    switch (type) {
      case QuestionType.MultipleChoice:
        return 'Multiple Choice';
      case QuestionType.Checkbox:
        return 'Checkbox';
      case QuestionType.Text:
        return 'Text';
      default:
        return type;
    }
  }

  onDeleteConfirmed(): void {
    this.showDeleteConfirm = false;
    this.surveyService.delete(this.surveyId).pipe(
      takeUntilDestroyed(this.destroyRef)
    ).subscribe({
      next: () => {
        this.router.navigate(['/surveys']);
      }
    });
  }

  private buildResponseForm(questions: Question[]): void {
    const group: Record<string, FormControl | FormArray> = {};
    questions.forEach(question => {
      if (question.type === QuestionType.Checkbox) {
        // Create a FormArray of booleans for each option
        const controls = question.options.map(() => new FormControl(false));
        group[question.id] = new FormArray(controls);
      } else {
        // Text and MultipleChoice use a single FormControl
        group[question.id] = new FormControl('');
      }
    });
    this.responseForm = new FormGroup(group);
  }

  getCheckboxArray(questionId: string): FormArray {
    return this.responseForm.get(questionId) as FormArray;
  }

  submitResponse(): void {
    if (!this.survey || this.submitting) return;

    const user = this.authStore.user();
    if (!user) return;

    this.submitting = true;
    this.submitError = null;

    const answers = this.survey.questions.map(question => {
      if (question.type === QuestionType.Checkbox) {
        const checkboxValues = this.getCheckboxArray(question.id).value as boolean[];
        const selectedOptions = question.options
          .filter((_, index) => checkboxValues[index])
          .map(opt => opt.text);
        return { questionId: question.id, value: selectedOptions };
      } else {
        const value = this.responseForm.get(question.id)?.value ?? '';
        return { questionId: question.id, value };
      }
    });

    const payload = {
      surveyId: this.surveyId,
      respondentId: user.id,
      answers,
      submittedAt: new Date().toISOString()
    };

    this.surveyService.submitResponse(payload).pipe(
      takeUntilDestroyed(this.destroyRef)
    ).subscribe({
      next: () => {
        this.submitting = false;
        this.submitted = true;
      },
      error: () => {
        this.submitting = false;
        this.submitError = 'Failed to submit response. Please try again.';
      }
    });
  }
}
