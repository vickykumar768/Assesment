import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { ErrorMessageComponent } from '../../../shared/components/error-message/error-message.component';
import { TruncatePipe } from '../../../shared/pipes/truncate.pipe';
import { SurveyService } from '../../../core/services/survey.service';
import { SurveyStore } from '../../../core/store/survey.store';
import { AuthStore } from '../../../core/store/auth.store';
import { UserRole } from '../../../shared/models/user.model';

@Component({
  selector: 'app-survey-list',
  standalone: true,
  imports: [CommonModule, RouterLink, LoadingSpinnerComponent, ErrorMessageComponent, TruncatePipe],
  templateUrl: './survey-list.component.html',
  styleUrls: ['./survey-list.component.scss']
})
export class SurveyListComponent implements OnInit {
  readonly store = inject(SurveyStore);
  private readonly surveyService = inject(SurveyService);
  private readonly authStore = inject(AuthStore);
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    this.loadSurveys();
  }

  loadSurveys(): void {
    this.surveyService.getAll().pipe(
      takeUntilDestroyed(this.destroyRef)
    ).subscribe();
  }

  isAdmin(): boolean {
    return this.authStore.userRole() === UserRole.Admin;
  }

  trackBySurveyId(_index: number, survey: { id: string }): string {
    return survey.id;
  }
}
