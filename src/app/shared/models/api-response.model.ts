export interface SurveyResponse {
  id: string;
  surveyId: string;
  respondentId: string;
  answers: Answer[];
  submittedAt: string; // ISO 8601
}

export interface Answer {
  questionId: string;
  value: string | string[]; // string for Text, string[] for MC/Checkbox
}

export interface ApiError {
  status: number;
  message: string;
  timestamp: string;
  url: string;
  method: string;
}
