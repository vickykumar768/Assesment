import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { of } from 'rxjs';
import { SurveyFormComponent } from './survey-form.component';
import { SurveyService } from '../../../core/services/survey.service';
import { SurveyStore } from '../../../core/store/survey.store';
import { AuthStore } from '../../../core/store/auth.store';

describe('SurveyFormComponent', () => {
  let component: SurveyFormComponent;
  let fixture: ComponentFixture<SurveyFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SurveyFormComponent, ReactiveFormsModule, RouterTestingModule],
      providers: [
        { provide: SurveyService, useValue: { getById: () => of(null), create: () => of(null), update: () => of(null) } },
        { provide: SurveyStore, useValue: { currentSurvey: () => null } },
        { provide: AuthStore, useValue: { user: () => ({ id: '1' }) } }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(SurveyFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
