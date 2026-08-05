import { generateQuiz, calculateScore, getQuizStats } from '../quiz-generator';
import { SavedWord, QuizSettings } from '@/types';

describe('Quiz Generator', () => {
  // Mock saved words for testing
  const mockWords: SavedWord[] = [
    {
      id: '1',
      userId: 'user1',
      wordId: 'word1',
      bookId: 'book1',
      bookTitle: 'Book 1',
      wordString: 'serendipity',
      translation: 'tesadüf',
      firstDefinition: 'The occurrence of events by chance',
      quizBookSentence: 'It was pure serendipity that we met.',
      occurrenceCount: 5,
      savedAt: new Date().toISOString(),
      word: {
        id: 'word1',
        word: 'serendipity',
        sourceLanguageCode: 'en',
        targetLanguageCode: 'tr',
        translation: 'tesadüf',
        allDefinitions: [
          {
            definition: 'The occurrence of events by chance',
            partOfSpeech: 'noun',
          },
        ],
        aiExampleSentences: ['Finding you was pure serendipity.'],
      },
    },
    {
      id: '2',
      userId: 'user1',
      wordId: 'word2',
      bookId: 'book1',
      bookTitle: 'Book 1',
      wordString: 'ephemeral',
      translation: 'geçici',
      firstDefinition: 'Lasting for a very short time',
      quizBookSentence: 'The beauty of flowers is ephemeral.',
      occurrenceCount: 3,
      savedAt: new Date().toISOString(),
      word: {
        id: 'word2',
        word: 'ephemeral',
        sourceLanguageCode: 'en',
        targetLanguageCode: 'tr',
        translation: 'geçici',
        allDefinitions: [
          {
            definition: 'Lasting for a very short time',
            partOfSpeech: 'adjective',
          },
        ],
        aiExampleSentences: ['Life is ephemeral, cherish every moment.'],
      },
    },
    {
      id: '3',
      userId: 'user1',
      wordId: 'word3',
      bookId: 'book2',
      bookTitle: 'Book 2',
      wordString: 'ubiquitous',
      translation: 'her yerde bulunan',
      firstDefinition: 'Present everywhere',
      quizBookSentence: 'Smartphones are ubiquitous in modern society.',
      occurrenceCount: 7,
      savedAt: new Date().toISOString(),
      word: {
        id: 'word3',
        word: 'ubiquitous',
        sourceLanguageCode: 'en',
        targetLanguageCode: 'tr',
        translation: 'her yerde bulunan',
        allDefinitions: [
          {
            definition: 'Present everywhere',
            partOfSpeech: 'adjective',
          },
        ],
        aiExampleSentences: ['Coffee shops are ubiquitous in this city.'],
      },
    },
    {
      id: '4',
      userId: 'user1',
      wordId: 'word4',
      bookId: 'book2',
      bookTitle: 'Book 2',
      wordString: 'melancholy',
      translation: 'hüzün',
      firstDefinition: 'A feeling of sadness',
      quizBookSentence: 'A deep melancholy came over him.',
      occurrenceCount: 2,
      savedAt: new Date().toISOString(),
      word: {
        id: 'word4',
        word: 'melancholy',
        sourceLanguageCode: 'en',
        targetLanguageCode: 'tr',
        translation: 'hüzün',
        allDefinitions: [
          {
            definition: 'A feeling of sadness',
            partOfSpeech: 'noun',
          },
        ],
        aiExampleSentences: ['The song evoked a sense of melancholy.'],
      },
    },
  ];

  const defaultSettings: QuizSettings = {
    questionCount: 4,
    questionTypes: ['translation', 'definition', 'usage'],
    selectedBooks: ['all'],
    difficulty: 'medium',
  };

  describe('generateQuiz', () => {
    it('should throw error when less than 4 words provided', () => {
      const fewWords = mockWords.slice(0, 3);
      expect(() => generateQuiz(fewWords, defaultSettings)).toThrow(
        'At least 4 words are required to create a quiz'
      );
    });

    it('should generate quiz with correct number of questions', () => {
      const settings = { ...defaultSettings, questionCount: 3 };
      const quiz = generateQuiz(mockWords, settings);

      expect(quiz).toHaveLength(3);
    });

    it('should generate quiz with all question types', () => {
      const quiz = generateQuiz(mockWords, defaultSettings);

      expect(quiz).toHaveLength(4);
      quiz.forEach((question) => {
        expect(['translation', 'definition', 'usage']).toContain(question.type);
      });
    });

    it('should generate only translation questions when specified', () => {
      const settings: QuizSettings = {
        ...defaultSettings,
        questionTypes: ['translation'],
      };
      const quiz = generateQuiz(mockWords, settings);

      expect(quiz).toHaveLength(4);
      quiz.forEach((question) => {
        expect(question.type).toBe('translation');
      });
    });

    it('should generate only definition questions when specified', () => {
      const settings: QuizSettings = {
        ...defaultSettings,
        questionTypes: ['definition'],
      };
      const quiz = generateQuiz(mockWords, settings);

      expect(quiz).toHaveLength(4);
      quiz.forEach((question) => {
        expect(question.type).toBe('definition');
      });
    });

    it('should generate only usage questions when specified', () => {
      const settings: QuizSettings = {
        ...defaultSettings,
        questionTypes: ['usage'],
      };
      const quiz = generateQuiz(mockWords, settings);

      expect(quiz).toHaveLength(4);
      quiz.forEach((question) => {
        expect(question.type).toBe('usage');
      });
    });

    it('should filter words by selected books', () => {
      const settings: QuizSettings = {
        ...defaultSettings,
        questionCount: 2,
        selectedBooks: ['Book 1'],
      };
      const quiz = generateQuiz(mockWords, settings);

      expect(quiz).toHaveLength(2);
      quiz.forEach((question) => {
        expect(question.word.bookTitle).toBe('Book 1');
      });
    });

    it('should fallback to all words if selected books have less than 4 words', () => {
      const settings: QuizSettings = {
        ...defaultSettings,
        questionCount: 4,
        selectedBooks: ['Book 1'], // Only has 2 words
      };
      const quiz = generateQuiz(mockWords, settings);

      expect(quiz).toHaveLength(4);
      // Should use all words as fallback
    });

    it('should generate questions with 4 options each', () => {
      const quiz = generateQuiz(mockWords, defaultSettings);

      quiz.forEach((question) => {
        expect(question.options).toHaveLength(4);
        expect(question.options).toContain(question.correctAnswer);
      });
    });

    it('should generate translation questions with correct structure', () => {
      const settings: QuizSettings = {
        ...defaultSettings,
        questionCount: 1,
        questionTypes: ['translation'],
      };
      const quiz = generateQuiz(mockWords, settings);
      const question = quiz[0];

      expect(question.type).toBe('translation');
      expect(question.question).toContain('translation');
      expect(question.correctAnswer).toBeTruthy();
      expect(question.options).toHaveLength(4);
    });

    it('should generate definition questions with correct structure', () => {
      const settings: QuizSettings = {
        ...defaultSettings,
        questionCount: 1,
        questionTypes: ['definition'],
      };
      const quiz = generateQuiz(mockWords, settings);
      const question = quiz[0];

      expect(question.type).toBe('definition');
      expect(question.question).toContain('definition');
      expect(question.correctAnswer).toBeTruthy();
      expect(question.options).toHaveLength(4);
    });

    it('should generate usage questions with blanks', () => {
      const settings: QuizSettings = {
        ...defaultSettings,
        questionCount: 1,
        questionTypes: ['usage'],
      };
      const quiz = generateQuiz(mockWords, settings);
      const question = quiz[0];

      expect(question.type).toBe('usage');
      expect(question.question).toContain('____');
      expect(question.correctAnswer).toBeTruthy();
      expect(question.options).toHaveLength(4);
    });

    it('should not exceed available words count', () => {
      const settings: QuizSettings = {
        ...defaultSettings,
        questionCount: 100, // More than available words
      };
      const quiz = generateQuiz(mockWords, settings);

      expect(quiz.length).toBeLessThanOrEqual(mockWords.length);
    });
  });

  describe('calculateScore', () => {
    it('should calculate 100% for all correct answers', () => {
      const quiz = generateQuiz(mockWords, defaultSettings);
      const answers: { [key: string]: string } = {};

      quiz.forEach((question) => {
        answers[question.id] = question.correctAnswer;
      });

      const score = calculateScore(quiz, answers);
      expect(score).toBe(100);
    });

    it('should calculate 0% for all wrong answers', () => {
      const quiz = generateQuiz(mockWords, defaultSettings);
      const answers: { [key: string]: string } = {};

      quiz.forEach((question) => {
        // Get a wrong answer
        const wrongAnswer = question.options.find((opt) => opt !== question.correctAnswer);
        answers[question.id] = wrongAnswer || 'wrong';
      });

      const score = calculateScore(quiz, answers);
      expect(score).toBe(0);
    });

    it('should calculate 50% for half correct answers', () => {
      const settings: QuizSettings = {
        ...defaultSettings,
        questionCount: 4,
      };
      const quiz = generateQuiz(mockWords, settings);
      const answers: { [key: string]: string } = {};

      // Answer first half correctly, second half incorrectly
      quiz.forEach((question, index) => {
        if (index < 2) {
          answers[question.id] = question.correctAnswer;
        } else {
          const wrongAnswer = question.options.find((opt) => opt !== question.correctAnswer);
          answers[question.id] = wrongAnswer || 'wrong';
        }
      });

      const score = calculateScore(quiz, answers);
      expect(score).toBe(50);
    });

    it('should handle empty answers object', () => {
      const quiz = generateQuiz(mockWords, defaultSettings);
      const answers: { [key: string]: string } = {};

      const score = calculateScore(quiz, answers);
      expect(score).toBe(0);
    });
  });

  describe('getQuizStats', () => {
    it('should return correct stats for all correct answers', () => {
      const quiz = generateQuiz(mockWords, defaultSettings);
      const answers: { [key: string]: string } = {};

      quiz.forEach((question) => {
        answers[question.id] = question.correctAnswer;
      });

      const stats = getQuizStats(quiz, answers);

      expect(stats.total).toBe(quiz.length);
      expect(stats.correct).toBe(quiz.length);
      expect(stats.wrong).toBe(0);
      expect(stats.score).toBe(100);
      expect(stats.correctQuestions).toHaveLength(quiz.length);
      expect(stats.wrongQuestions).toHaveLength(0);
    });

    it('should return correct stats for all wrong answers', () => {
      const quiz = generateQuiz(mockWords, defaultSettings);
      const answers: { [key: string]: string } = {};

      quiz.forEach((question) => {
        const wrongAnswer = question.options.find((opt) => opt !== question.correctAnswer);
        answers[question.id] = wrongAnswer || 'wrong';
      });

      const stats = getQuizStats(quiz, answers);

      expect(stats.total).toBe(quiz.length);
      expect(stats.correct).toBe(0);
      expect(stats.wrong).toBe(quiz.length);
      expect(stats.score).toBe(0);
      expect(stats.correctQuestions).toHaveLength(0);
      expect(stats.wrongQuestions).toHaveLength(quiz.length);
    });

    it('should return correct stats for mixed answers', () => {
      const settings: QuizSettings = {
        ...defaultSettings,
        questionCount: 4,
      };
      const quiz = generateQuiz(mockWords, settings);
      const answers: { [key: string]: string } = {};

      // Answer first 3 correctly, last 1 incorrectly
      quiz.forEach((question, index) => {
        if (index < 3) {
          answers[question.id] = question.correctAnswer;
        } else {
          const wrongAnswer = question.options.find((opt) => opt !== question.correctAnswer);
          answers[question.id] = wrongAnswer || 'wrong';
        }
      });

      const stats = getQuizStats(quiz, answers);

      expect(stats.total).toBe(4);
      expect(stats.correct).toBe(3);
      expect(stats.wrong).toBe(1);
      expect(stats.score).toBe(75);
      expect(stats.correctQuestions).toHaveLength(3);
      expect(stats.wrongQuestions).toHaveLength(1);
    });

    it('should handle empty answers', () => {
      const quiz = generateQuiz(mockWords, defaultSettings);
      const answers: { [key: string]: string } = {};

      const stats = getQuizStats(quiz, answers);

      expect(stats.total).toBe(quiz.length);
      expect(stats.correct).toBe(0);
      expect(stats.wrong).toBe(quiz.length);
      expect(stats.score).toBe(0);
    });
  });
});
