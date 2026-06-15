import { TestBed } from '@angular/core/testing';
import { SurveyStore } from './survey.store';
import { Survey, QuestionType } from '../../shared/models/survey.model';
import { ApiError } from '../../shared/models/api-response.model';

describe('SurveyStore', () => {
  let store: SurveyStore;

  const mockSurvey: Survey = {
    id: '1',
    title: 'Test Survey',
    questions: [
      {
        id: 'q1',
        title: 'Question 1',
        type: QuestionType.MultipleChoice,
        options: [{ id: 'o1', text: 'Option 1' }]
      }
    ],
    createdBy: 'user1',
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z'
  };

  const mockSurvey2: Survey = {
    id: '2',
    title: 'Test Survey 2',
    questions: [],
    createdBy: 'user2',
    createdAt: '2024-01-02T00:00:00.000Z',
    updatedAt: '2024-01-02T00:00:00.000Z'
  };

  beforeEach(() => {
    TestBed.configureTestingModule({});
    store = TestBed.inject(SurveyStore);
  });

  describe('initial state', () => {
    it('should have empty surveys array', () => {
      expect(store.surveys()).toEqual([]);
    });

    it('should have null currentSurvey', () => {
      expect(store.currentSurvey()).toBeNull();
    });

    it('should have loading as false', () => {
      expect(store.loading()).toBeFalse();
    });

    it('should have null error', () => {
      expect(store.error()).toBeNull();
    });

    it('should have totalQuestions as 0', () => {
      expect(store.totalQuestions()).toBe(0);
    });

    it('should have validQuestions as 0', () => {
      expect(store.validQuestions()).toBe(0);
    });

    it('should have empty actionLog', () => {
      expect(store.actionLog()).toEqual([]);
    });
  });

  describe('setSurveys', () => {
    it('should set surveys array', () => {
      store.setSurveys([mockSurvey, mockSurvey2]);
      expect(store.surveys()).toEqual([mockSurvey, mockSurvey2]);
    });

    it('should log SET_SURVEYS action', () => {
      store.setSurveys([mockSurvey]);
      expect(store.actionLog().length).toBe(1);
      expect(store.actionLog()[0].operation).toBe('SET_SURVEYS');
    });
  });

  describe('addSurvey', () => {
    it('should add a survey to the list', () => {
      store.setSurveys([mockSurvey]);
      store.addSurvey(mockSurvey2);
      expect(store.surveys().length).toBe(2);
      expect(store.surveys()[1]).toEqual(mockSurvey2);
    });

    it('should log ADD_SURVEY action', () => {
      store.addSurvey(mockSurvey);
      const log = store.actionLog();
      expect(log[log.length - 1].operation).toBe('ADD_SURVEY');
    });
  });

  describe('updateSurvey', () => {
    it('should update an existing survey by id', () => {
      store.setSurveys([mockSurvey, mockSurvey2]);
      const updated: Survey = { ...mockSurvey, title: 'Updated Title' };
      store.updateSurvey(updated);
      expect(store.surveys()[0].title).toBe('Updated Title');
      expect(store.surveys()[1]).toEqual(mockSurvey2);
    });

    it('should log UPDATE_SURVEY action', () => {
      store.setSurveys([mockSurvey]);
      store.updateSurvey({ ...mockSurvey, title: 'New' });
      const log = store.actionLog();
      expect(log[log.length - 1].operation).toBe('UPDATE_SURVEY');
    });
  });

  describe('removeSurvey', () => {
    it('should remove a survey by id', () => {
      store.setSurveys([mockSurvey, mockSurvey2]);
      store.removeSurvey('1');
      expect(store.surveys().length).toBe(1);
      expect(store.surveys()[0].id).toBe('2');
    });

    it('should log REMOVE_SURVEY action', () => {
      store.setSurveys([mockSurvey]);
      store.removeSurvey('1');
      const log = store.actionLog();
      expect(log[log.length - 1].operation).toBe('REMOVE_SURVEY');
    });
  });

  describe('setCurrentSurvey', () => {
    it('should set currentSurvey', () => {
      store.setCurrentSurvey(mockSurvey);
      expect(store.currentSurvey()).toEqual(mockSurvey);
    });

    it('should allow setting to null', () => {
      store.setCurrentSurvey(mockSurvey);
      store.setCurrentSurvey(null);
      expect(store.currentSurvey()).toBeNull();
    });

    it('should log SET_CURRENT_SURVEY action', () => {
      store.setCurrentSurvey(mockSurvey);
      expect(store.actionLog()[0].operation).toBe('SET_CURRENT_SURVEY');
    });
  });

  describe('setLoading', () => {
    it('should set loading state', () => {
      store.setLoading(true);
      expect(store.loading()).toBeTrue();
    });

    it('should not log an action', () => {
      store.setLoading(true);
      expect(store.actionLog().length).toBe(0);
    });
  });

  describe('setError', () => {
    const mockError: ApiError = {
      status: 500,
      message: 'Server Error',
      timestamp: '2024-01-01T00:00:00.000Z',
      url: '/api/surveys',
      method: 'GET'
    };

    it('should set error state', () => {
      store.setError(mockError);
      expect(store.error()).toEqual(mockError);
    });

    it('should allow clearing error with null', () => {
      store.setError(mockError);
      store.setError(null);
      expect(store.error()).toBeNull();
    });

    it('should log SET_ERROR when error is not null', () => {
      store.setError(mockError);
      expect(store.actionLog()[0].operation).toBe('SET_ERROR');
    });

    it('should not log when error is set to null', () => {
      store.setError(null);
      expect(store.actionLog().length).toBe(0);
    });
  });

  describe('totalQuestions', () => {
    it('should return 0 when currentSurvey is null', () => {
      expect(store.totalQuestions()).toBe(0);
    });

    it('should return number of questions in currentSurvey', () => {
      store.setCurrentSurvey(mockSurvey);
      expect(store.totalQuestions()).toBe(1);
    });

    it('should return 0 for survey with no questions', () => {
      store.setCurrentSurvey(mockSurvey2);
      expect(store.totalQuestions()).toBe(0);
    });
  });

  describe('validQuestions', () => {
    it('should return 0 when currentSurvey is null', () => {
      expect(store.validQuestions()).toBe(0);
    });

    it('should count questions with valid title and at least one option', () => {
      store.setCurrentSurvey(mockSurvey);
      expect(store.validQuestions()).toBe(1);
    });

    it('should not count questions with empty title', () => {
      const survey: Survey = {
        ...mockSurvey,
        questions: [
          { id: 'q1', title: '   ', type: QuestionType.Text, options: [{ id: 'o1', text: 'opt' }] }
        ]
      };
      store.setCurrentSurvey(survey);
      expect(store.validQuestions()).toBe(0);
    });

    it('should not count questions with no options', () => {
      const survey: Survey = {
        ...mockSurvey,
        questions: [
          { id: 'q1', title: 'Valid', type: QuestionType.Text, options: [] }
        ]
      };
      store.setCurrentSurvey(survey);
      expect(store.validQuestions()).toBe(0);
    });

    it('should not count questions with title exceeding 500 chars', () => {
      const survey: Survey = {
        ...mockSurvey,
        questions: [
          { id: 'q1', title: 'a'.repeat(501), type: QuestionType.Text, options: [{ id: 'o1', text: 'opt' }] }
        ]
      };
      store.setCurrentSurvey(survey);
      expect(store.validQuestions()).toBe(0);
    });
  });

  describe('actionLog bounded at 50 entries', () => {
    it('should keep only the last 50 entries', () => {
      for (let i = 0; i < 60; i++) {
        store.addSurvey({ ...mockSurvey, id: `${i}` });
      }
      expect(store.actionLog().length).toBe(50);
    });

    it('should keep the most recent entries', () => {
      for (let i = 0; i < 55; i++) {
        store.addSurvey({ ...mockSurvey, id: `${i}` });
      }
      const log = store.actionLog();
      expect(log.length).toBe(50);
      // All entries should be ADD_SURVEY
      expect(log.every(e => e.operation === 'ADD_SURVEY')).toBeTrue();
    });
  });

  describe('actionLog entries have timestamps', () => {
    it('should include ISO 8601 timestamp', () => {
      store.setSurveys([mockSurvey]);
      const entry = store.actionLog()[0];
      expect(entry.timestamp).toBeDefined();
      // Verify it's a valid ISO string
      expect(new Date(entry.timestamp).toISOString()).toBe(entry.timestamp);
    });
  });
});
