import { AbstractControl, FormArray, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * Validates that a text field has at least `min` non-whitespace characters
 * and total length does not exceed `max`.
 */
export function textFieldValidator(min: number, max: number): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value as string;
    if (!value || value.trim().length < min) {
      return { textField: { message: `Must contain at least ${min} non-whitespace character(s)` } };
    }
    if (value.length > max) {
      return { textField: { message: `Must not exceed ${max} characters` } };
    }
    return null;
  };
}

/**
 * Validates that a FormArray (options) has at least `minCount` entries
 * with non-empty (trimmed) text.
 */
export function minOptionsValidator(minCount: number): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const formArray = control as FormArray;
    const nonEmptyCount = formArray.controls.filter(c => {
      const text = (c.value as string) || '';
      return text.trim().length > 0;
    }).length;
    if (nonEmptyCount < minCount) {
      return { minOptions: { message: `At least ${minCount} options with non-empty text required` } };
    }
    return null;
  };
}

/**
 * Validates that no two options in a FormArray have duplicate text
 * (case-insensitive, trimmed). Empty options are ignored.
 */
export function duplicateOptionValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const formArray = control as FormArray;
    const values = formArray.controls
      .map(c => ((c.value as string) || '').trim().toLowerCase())
      .filter(v => v.length > 0);
    const unique = new Set(values);
    if (unique.size !== values.length) {
      return { duplicateOptions: { message: 'Options must not have duplicate values' } };
    }
    return null;
  };
}

/**
 * Group-level validator: rejects when the question title matches
 * any of its option text values (case-insensitive, trimmed).
 * Should be applied to the question FormGroup containing 'title' and 'options' controls.
 */
export function questionTitleMatchesOptionValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const title = ((control.get('title')?.value as string) || '').trim().toLowerCase();
    const options = control.get('options') as FormArray | null;
    if (!title || !options) {
      return null;
    }

    const match = options.controls.some(c => {
      const optionText = ((c.value as string) || '').trim().toLowerCase();
      return optionText.length > 0 && optionText === title;
    });

    if (match) {
      return { titleMatchesOption: { message: 'Question title must differ from option values' } };
    }
    return null;
  };
}
