import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule, FormBuilder, FormControl } from '@angular/forms';
import { QuestionFieldComponent } from './question-field.component';
import { QuestionType } from '../../../../shared/models/survey.model';

describe('QuestionFieldComponent', () => {
  let component: QuestionFieldComponent;
  let fixture: ComponentFixture<QuestionFieldComponent>;
  const fb = new FormBuilder();

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QuestionFieldComponent, ReactiveFormsModule]
    }).compileComponents();

    fixture = TestBed.createComponent(QuestionFieldComponent);
    component = fixture.componentInstance;
    component.questionGroup = fb.group({
      title: fb.control(''),
      type: fb.control<QuestionType>(QuestionType.Text),
      options: fb.array<FormControl>([])
    });
    component.index = 0;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
