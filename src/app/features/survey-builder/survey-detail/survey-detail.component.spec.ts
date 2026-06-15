import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { signal } from '@angular/core';
import { of } from 'rxjs';
import { SurveyDetailComponent } from './survey-detail.component';
import { SurveyService } from '../../../core/services/survey.service';
import { SurveyStore } from '../../../core/store/survey.store';
import { AuthStore } from '../../../core/store/auth.store';

describe('SurveyDetailComponent', () => {
  let component: SurveyDetailComponent;
  let fixture: ComponentFixture<SurveyDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SurveyDetailComponent, RouterTestingModule],
      providers: [
        { provide: SurveyService, useValue: { getById: () => of(null), delete: () => of(null) } },
        { provide: SurveyStore, useValue: { loading: signal(false), error: signal(null), currentSurvey: signal(null) } },
        { provide: AuthStore, useValue: { userRole: signal(null) } },
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ id: '1' }) } } }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(SurveyDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
