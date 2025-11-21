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
  userId?: string | null; // Default kitaplar için NULL olabilir
  title: string;
  text: string;
  pdf_url?: string | null;
  pdf_storage_path?: string | null;
  file_size_bytes?: number | null;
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

// Global Word type (shared across users)
export interface Word {
  id?: string;
  word: string; // "benevolence", "benevolencia", "present"
  sourceLanguageCode: string; // "en", "es", "fr", "de", vs.
  targetLanguageCode: string; // "tr", "en", "de", "fr", vs.
  translation: string; // Hedef dile çeviri
  allDefinitions?: WordDefinition[]; // İlk 5-10 tanım (performans için sınırlı)
  aiExampleSentences?: string[]; // AI örnek cümleleri (sabit 3 adet)
  createdAt?: string;
  updatedAt?: string;
}

export interface SavedWord {
  id?: string;
  userId?: string;
  bookId?: string;
  wordId?: string; // -> words.id (YENİ)
  word?: Word; // JOIN edildiğinde (YENİ)
  
  // Geriye dönük uyumluluk için (eski kayıtlar - DEPRECATED)
  wordString?: string; // DEPRECATED - wordId kullanılacak, eski kayıtlar için fallback
  translation?: string; // DEPRECATED - word.translation kullanılacak, eski kayıtlar için fallback
  firstDefinition?: string; // DEPRECATED - word.allDefinitions[0] kullanılacak, eski kayıtlar için fallback
  
  // Yeni alanlar
  quizBookSentence?: string; // Quiz için TEK cümle
  quizBookSentencePage?: number;
  selectedBookSentence?: string; // Kullanıcının seçtiği cümle (varsa)
  selectedBookSentencePage?: number;
  
  // Mevcut alanlar korunacak
  bookTitle: string;
  savedAt: string;
  occurrenceCount: number;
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
  usageSource?: 'book' | 'ai' | 'fallback'; // Sadece usage tipi için: cümlenin kaynağı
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

// Reader types
export interface PageMatch {
  pageNumber: number;
  matchCount: number;
  positions: { start: number; end: number }[];
}

export interface HighlightedSegment {
  text: string;
  isHighlight: boolean;
  isActive: boolean; // Current search match
}

export interface ReaderState {
  currentPage: number;
  totalPages: number;
  searchTerm: string;
  matches: PageMatch[];
  currentMatchIndex: number;
  viewMode: 'pdf' | 'text';
}
