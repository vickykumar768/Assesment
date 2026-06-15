import { Routes } from '@angular/router';
import { roleGuard } from '../../core/guards/role.guard';
import { UserRole } from '../../shared/models/user.model';
import { SurveyListComponent } from './survey-list/survey-list.component';
import { SurveyFormComponent } from './survey-form/survey-form.component';
import { SurveyDetailComponent } from './survey-detail/survey-detail.component';

export const SURVEY_BUILDER_ROUTES: Routes = [
  { path: '', component: SurveyListComponent },
  { path: 'new', canActivate: [roleGuard(UserRole.Admin)], component: SurveyFormComponent },
  { path: ':id', component: SurveyDetailComponent },
  { path: ':id/edit', canActivate: [roleGuard(UserRole.Admin)], component: SurveyFormComponent }
];
