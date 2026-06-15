import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ReactiveFormsModule,
  FormGroup,
  FormArray,
  FormControl,
  FormBuilder
} from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { QuestionFieldComponent } from './question-field/question-field.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { SurveyService } from '../../../core/services/survey.service';
import { SurveyStore } from '../../../core/store/survey.store';
import { AuthStore } from '../../../core/store/auth.store';
import { QuestionType, Survey } from '../../../shared/models/survey.model';
import {
  textFieldValidator,
  minOptionsValidator,
  duplicateOptionValidator,
  questionTitleMatchesOptionValidator
} from '../../../shared/validators/survey.validators';

@Component({
  selector: 'app-survey-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, QuestionFieldComponent, LoadingSpinnerComponent],
  templateUrl: './survey-form.component.html',
  styleUrls: ['./survey-form.component.scss']
})
export class SurveyFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly surveyService = inject(SurveyService);
  private readonly surveyStore = inject(SurveyStore);
  private readonly authStore = inject(AuthStore);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  surveyForm!: FormGroup;
  isEditMode = false;
  submitting = false;
  private surveyId: string | null = null;

  get titleControl(): FormControl {
    return this.surveyForm.get('title') as FormControl;
  }

  get questionsArray(): FormArray {
    return this.surveyForm.get('questions') as FormArray;
  }

  ngOnInit(): void {
    this.initForm();

    this.surveyId = this.route.snapshot.paramMap.get('id');
    if (this.surveyId) {
      this.isEditMode = true;
      this.loadSurvey(this.surveyId);
    } else {
      // Start with one empty question
      this.addQuestion();
    }
  }

  getQuestionGroup(index: number): FormGroup {
    return this.questionsArray.at(index) as FormGroup;
  }

  addQuestion(): void {
    if (this.questionsArray.length >= 50) {
      return;
    }
    this.questionsArray.push(this.createQuestionGroup());
  }

  removeQuestion(index: number): void {
    if (this.questionsArray.length <= 1) {
      return;
    }
    this.questionsArray.removeAt(index);
  }

  onSubmit(): void {
    if (this.surveyForm.invalid) {
      this.surveyForm.markAllAsTouched();
      return;
    }

    this.submitting = true;
    const formValue = this.surveyForm.getRawValue();
    const now = new Date().toISOString();
    const userId = this.authStore.user()?.id ?? '';

    const questions = (formValue.questions as Array<{
      title: string;
      type: QuestionType;
      options: string[];
    }>).map((q, qIndex) => ({
      id: this.isEditMode ? this.getExistingQuestionId(qIndex) : this.generateId(),
      title: q.title,
      type: q.type,
      options: q.options
        .filter((opt: string) => opt.trim().length > 0)
        .map((opt: string, oIndex: number) => ({
          id: this.isEditMode ? this.getExistingOptionId(qIndex, oIndex) : this.generateId(),
          text: opt
        }))
    }));

    if (this.isEditMode && this.surveyId) {
      const survey: Survey = {
        id: this.surveyId,
        title: formValue.title,
        questions,
        createdBy: userId,
        createdAt: this.surveyStore.currentSurvey()?.createdAt ?? now,
        updatedAt: now
      };

      this.surveyService.update(survey).pipe(
        takeUntilDestroyed(this.destroyRef)
      ).subscribe({
        next: () => {
          this.submitting = false;
          this.router.navigate(['/surveys']);
        },
        error: () => {
          this.submitting = false;
        }
      });
    } else {
      const survey: Omit<Survey, 'id'> = {
        title: formValue.title,
        questions,
        createdBy: userId,
        createdAt: now,
        updatedAt: now
      };

      this.surveyService.create(survey).pipe(
        takeUntilDestroyed(this.destroyRef)
      ).subscribe({
        next: () => {
          this.submitting = false;
          this.router.navigate(['/surveys']);
        },
        error: () => {
          this.submitting = false;
        }
      });
    }
  }

  onCancel(): void {
    this.router.navigate(['/surveys']);
  }

  private initForm(): void {
    this.surveyForm = this.fb.group({
      title: this.fb.control('', [textFieldValidator(1, 200)]),
      questions: this.fb.array<FormGroup>([])
    });
  }

  private createQuestionGroup(): FormGroup {
    return this.fb.group(
      {
        title: this.fb.control('', [textFieldValidator(1, 500)]),
        type: this.fb.control<QuestionType>(QuestionType.Text),
        options: this.fb.array<FormControl>([])
      },
      { validators: [questionTitleMatchesOptionValidator()] }
    );
  }

  private loadSurvey(id: string): void {
    this.surveyService.getById(id).pipe(
      takeUntilDestroyed(this.destroyRef)
    ).subscribe({
      next: (survey) => {
        this.titleControl.setValue(survey.title);
        this.questionsArray.clear();

        survey.questions.forEach(question => {
          // Only apply minOptions/duplicate validators for MC/Checkbox types
          const needsOptionsValidators =
            question.type === QuestionType.MultipleChoice ||
            question.type === QuestionType.Checkbox;

          const optionsArray = this.fb.array<FormControl>(
            question.options.map(opt => this.fb.control(opt.text, [textFieldValidator(1, 200)])),
            needsOptionsValidators ? [minOptionsValidator(2), duplicateOptionValidator()] : []
          );

          const questionGroup = this.fb.group(
            {
              title: this.fb.control(question.title, [textFieldValidator(1, 500)]),
              type: this.fb.control<QuestionType>(question.type),
              options: optionsArray
            },
            { validators: [questionTitleMatchesOptionValidator()] }
          );

          this.questionsArray.push(questionGroup);
        });
      },
      error: () => {
        this.router.navigate(['/surveys']);
      }
    });
  }

  private getExistingQuestionId(index: number): string {
    const current = this.surveyStore.currentSurvey();
    if (current && current.questions[index]) {
      return current.questions[index].id;
    }
    return this.generateId();
  }

  private getExistingOptionId(questionIndex: number, optionIndex: number): string {
    const current = this.surveyStore.currentSurvey();
    if (current && current.questions[questionIndex]?.options[optionIndex]) {
      return current.questions[questionIndex].options[optionIndex].id;
    }
    return this.generateId();
  }

  private generateId(): string {
    return crypto.randomUUID();
  }
}
