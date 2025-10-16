export interface SentenceWithPage {
  sentence: string;
  pageNumber: number;
}

export interface WordDefinition {
  definition: string;
  example?: string;
  partOfSpeech?: string;
  translation?: string;
  synonyms?: string[];
  antonyms?: string[];
}

export interface WordData {
  word: string;
  translation: string;
  sentences: SentenceWithPage[];
  examples: string[];
}

export interface SearchResult {
  word: string;
  translation: string;
  definitions: WordDefinition[];
  bookSentences: SentenceWithPage[];
  exampleSentences: string[];
  wordCount: number;
  currentPage: number;
  totalPages: number;
  sentencesPerPage: number;
}

export interface BookData {
  id?: string;
  userId?: string;
  title: string;
  text: string;
  uploadedAt: string;
}

export interface UploadBookProps {
  onBookUploaded: (bookData: BookData) => void;
}

export interface WordSearchProps {
  onSearch: (word: string) => void;
  isLoading?: boolean;
}

export interface WordResultsProps {
  result: SearchResult | null;
  isLoading?: boolean;
}

export interface SavedWord {
  id?: string;
  userId?: string;
  bookId?: string;
  word: string;
  translation: string;
  bookTitle: string;
  savedAt: string;
  occurrenceCount: number;
  firstDefinition?: string;
}

export interface VocabularyNotebook {
  words: SavedWord[];
  bookContext: { [bookTitle: string]: SavedWord[] };
}

export interface QuizQuestion {
  id: string;
  word: SavedWord;
  type: 'translation' | 'definition' | 'usage';
  question: string;
  correctAnswer: string;
  options: string[];
}

export interface QuizSession {
  id?: string;
  userId?: string;
  questions: QuizQuestion[];
  currentQuestionIndex: number;
  answers: { [questionId: string]: string };
  score: number;
  isCompleted: boolean;
  startedAt: string;
  completedAt?: string;
}

export interface QuizSettings {
  questionCount: number;
  questionTypes: ('translation' | 'definition' | 'usage')[];
  selectedBooks: string[];
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface QuizAnswer {
  id?: string;
  sessionId: string;
  questionData: QuizQuestion;
  userAnswer: string;
  isCorrect: boolean;
}
