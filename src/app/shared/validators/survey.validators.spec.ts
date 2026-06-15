import { FormArray, FormControl, FormGroup } from '@angular/forms';
import {
  textFieldValidator,
  minOptionsValidator,
  duplicateOptionValidator,
  questionTitleMatchesOptionValidator
} from './survey.validators';

describe('Survey Validators', () => {

  describe('textFieldValidator', () => {
    const validator = textFieldValidator(1, 200);

    it('should accept a valid string within bounds', () => {
      const control = new FormControl('Hello');
      const result = validator(control);
      expect(result).toBeNull();
    });

    it('should reject an empty string', () => {
      const control = new FormControl('');
      const result = validator(control);
      expect(result).not.toBeNull();
      expect(result!['textField']).toBeDefined();
    });

    it('should reject a whitespace-only string', () => {
      const control = new FormControl('   ');
      const result = validator(control);
      expect(result).not.toBeNull();
      expect(result!['textField']).toBeDefined();
    });

    it('should reject a string exceeding max length', () => {
      const control = new FormControl('a'.repeat(201));
      const result = validator(control);
      expect(result).not.toBeNull();
      expect(result!['textField']).toBeDefined();
    });

    it('should accept a string at exact max length', () => {
      const control = new FormControl('a'.repeat(200));
      const result = validator(control);
      expect(result).toBeNull();
    });
  });

  describe('minOptionsValidator', () => {
    const validator = minOptionsValidator(2);

    it('should accept a FormArray with >= 2 non-empty options', () => {
      const formArray = new FormArray([
        new FormControl('Option A'),
        new FormControl('Option B'),
        new FormControl('Option C')
      ]);
      const result = validator(formArray);
      expect(result).toBeNull();
    });

    it('should reject a FormArray with < 2 non-empty options', () => {
      const formArray = new FormArray([
        new FormControl('Option A'),
        new FormControl('')
      ]);
      const result = validator(formArray);
      expect(result).not.toBeNull();
      expect(result!['minOptions']).toBeDefined();
    });

    it('should ignore empty/whitespace-only entries in the count', () => {
      const formArray = new FormArray([
        new FormControl('Option A'),
        new FormControl('   '),
        new FormControl(''),
        new FormControl('Option B')
      ]);
      const result = validator(formArray);
      expect(result).toBeNull();
    });

    it('should accept exactly 2 non-empty options', () => {
      const formArray = new FormArray([
        new FormControl('Option A'),
        new FormControl('Option B')
      ]);
      const result = validator(formArray);
      expect(result).toBeNull();
    });
  });

  describe('duplicateOptionValidator', () => {
    const validator = duplicateOptionValidator();

    it('should accept unique options', () => {
      const formArray = new FormArray([
        new FormControl('Option A'),
        new FormControl('Option B'),
        new FormControl('Option C')
      ]);
      const result = validator(formArray);
      expect(result).toBeNull();
    });

    it('should reject duplicate options (case-insensitive)', () => {
      const formArray = new FormArray([
        new FormControl('Option A'),
        new FormControl('option a'),
        new FormControl('Option C')
      ]);
      const result = validator(formArray);
      expect(result).not.toBeNull();
      expect(result!['duplicateOptions']).toBeDefined();
    });

    it('should reject duplicate options (with whitespace differences)', () => {
      const formArray = new FormArray([
        new FormControl('Option A'),
        new FormControl('  Option A  '),
        new FormControl('Option C')
      ]);
      const result = validator(formArray);
      expect(result).not.toBeNull();
      expect(result!['duplicateOptions']).toBeDefined();
    });

    it('should ignore empty options (does not count them as duplicates)', () => {
      const formArray = new FormArray([
        new FormControl(''),
        new FormControl(''),
        new FormControl('Option A')
      ]);
      const result = validator(formArray);
      expect(result).toBeNull();
    });
  });

  describe('questionTitleMatchesOptionValidator', () => {
    const validator = questionTitleMatchesOptionValidator();

    it('should accept when title does not match any option', () => {
      const group = new FormGroup({
        title: new FormControl('My Question'),
        options: new FormArray([
          new FormControl('Option A'),
          new FormControl('Option B')
        ])
      });
      const result = validator(group);
      expect(result).toBeNull();
    });

    it('should reject when title matches an option (case-insensitive)', () => {
      const group = new FormGroup({
        title: new FormControl('Option A'),
        options: new FormArray([
          new FormControl('option a'),
          new FormControl('Option B')
        ])
      });
      const result = validator(group);
      expect(result).not.toBeNull();
      expect(result!['titleMatchesOption']).toBeDefined();
    });

    it('should reject when title matches an option (with whitespace trimming)', () => {
      const group = new FormGroup({
        title: new FormControl('  Option A  '),
        options: new FormArray([
          new FormControl('Option A'),
          new FormControl('Option B')
        ])
      });
      const result = validator(group);
      expect(result).not.toBeNull();
      expect(result!['titleMatchesOption']).toBeDefined();
    });

    it('should accept when title is empty (no validation applied)', () => {
      const group = new FormGroup({
        title: new FormControl(''),
        options: new FormArray([
          new FormControl('Option A'),
          new FormControl('Option B')
        ])
      });
      const result = validator(group);
      expect(result).toBeNull();
    });
  });
});
