export interface Survey {
  id: string;
  title: string;
  questions: Question[];
  createdBy: string;
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
}

export interface Question {
  id: string;
  title: string;
  type: QuestionType;
  options: Option[];
}

export enum QuestionType {
  Text = 'text',
  MultipleChoice = 'multiple_choice',
  Checkbox = 'checkbox'
}

export interface Option {
  id: string;
  text: string;
}
