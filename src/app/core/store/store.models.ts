import { Survey } from '../../shared/models/survey.model';
import { User } from '../../shared/models/user.model';
import { ApiError } from '../../shared/models/api-response.model';

export interface SurveyState {
  surveys: Survey[];
  currentSurvey: Survey | null;
  loading: boolean;
  error: ApiError | null;
}

export interface AuthState {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
  loginError: string | null;
}

export interface StateLogEntry {
  operation: string;
  timestamp: string;
}
