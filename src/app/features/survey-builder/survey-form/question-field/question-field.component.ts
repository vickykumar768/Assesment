import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormArray, FormControl } from '@angular/forms';
import { QuestionType } from '../../../../shared/models/survey.model';
import { minOptionsValidator, duplicateOptionValidator } from '../../../../shared/validators/survey.validators';

@Component({
  selector: 'app-question-field',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './question-field.component.html',
  styleUrls: ['./question-field.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class QuestionFieldComponent {
  @Input() questionGroup!: FormGroup;
  @Input() index!: number;
  @Output() removeQuestion = new EventEmitter<void>();

  readonly QuestionType = QuestionType;

  get titleControl(): FormControl {
    return this.questionGroup.get('title') as FormControl;
  }

  get typeControl(): FormControl {
    return this.questionGroup.get('type') as FormControl;
  }

  get optionsArray(): FormArray {
    return this.questionGroup.get('options') as FormArray;
  }

  get showOptions(): boolean {
    const type = this.typeControl.value as QuestionType;
    return type === QuestionType.MultipleChoice || type === QuestionType.Checkbox;
  }

  getOptionControl(index: number): FormControl {
    return this.optionsArray.at(index) as FormControl;
  }

  onTypeChange(): void {
    const type = this.typeControl.value as QuestionType;
    if (type === QuestionType.Text) {
      this.optionsArray.clear();
      this.optionsArray.clearValidators();
      this.optionsArray.updateValueAndValidity();
    } else {
      // Re-add validators for MC/Checkbox
      this.optionsArray.setValidators([minOptionsValidator(2), duplicateOptionValidator()]);
      this.optionsArray.updateValueAndValidity();
      // Add initial empty option if none exist
      if (this.optionsArray.length === 0) {
        this.addOption();
      }
    }
  }

  addOption(): void {
    if (this.optionsArray.length < 20) {
      this.optionsArray.push(new FormControl(''));
    }
  }

  removeOption(index: number): void {
    if (this.optionsArray.length > 1) {
      this.optionsArray.removeAt(index);
    }
  }

  onRemoveQuestion(): void {
    this.removeQuestion.emit();
  }
}
