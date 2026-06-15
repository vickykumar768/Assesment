import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { signal } from '@angular/core';
import { of } from 'rxjs';
import { SurveyListComponent } from './survey-list.component';
import { SurveyService } from '../../../core/services/survey.service';
import { SurveyStore } from '../../../core/store/survey.store';
import { AuthStore } from '../../../core/store/auth.store';

describe('SurveyListComponent', () => {
  let component: SurveyListComponent;
  let fixture: ComponentFixture<SurveyListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SurveyListComponent, RouterTestingModule],
      providers: [
        { provide: SurveyService, useValue: { getAll: () => of([]) } },
        { provide: SurveyStore, useValue: { surveys: signal([]), loading: signal(false), error: signal(null) } },
        { provide: AuthStore, useValue: { userRole: signal(null) } }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(SurveyListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
