export interface User {
  id: string
  email: string
  full_name?: string
  avatar_url?: string
  interface_language?: string
  default_source_language?: string
  default_target_language?: string
  created_at: string
  updated_at: string
}

export interface Book {
  id: string
  user_id: string | null // Default kitaplar için NULL olabilir
  title: string
  text: string
  pdf_url?: string | null
  pdf_storage_path?: string | null
  file_size_bytes?: number | null
  uploaded_at: string
}

export interface Word {
  id: string
  word: string
  source_language_code: string
  target_language_code: string
  translation: string
  all_definitions?: WordDefinition[]
  ai_example_sentences?: string[]
  created_at: string
  updated_at: string
}

export interface WordDefinition {
  definition: string
  example?: string
  part_of_speech?: string
  translation?: string
  synonyms?: string[]
  antonyms?: string[]
}

export interface SavedWord {
  id: string
  user_id: string
  book_id: string
  word_id?: string // YENİ: Reference to words table
  word?: string // DEPRECATED: Geriye dönük uyumluluk için
  translation?: string // DEPRECATED: Geriye dönük uyumluluk için
  saved_at: string
  occurrence_count: number
  first_definition?: string // DEPRECATED: Geriye dönük uyumluluk için
  quiz_book_sentence?: string // YENİ
  quiz_book_sentence_page?: number // YENİ
  selected_book_sentence?: string // YENİ
  selected_book_sentence_page?: number // YENİ
  book_title?: string
}

export interface QuizSession {
  id: string
  user_id: string
  started_at: string
  completed_at?: string
  score: number
  settings: {
    questionCount: number
    questionTypes: ('translation' | 'definition' | 'usage')[]
    selectedBooks: string[]
    difficulty: 'easy' | 'medium' | 'hard'
  }
}

export interface QuizAnswer {
  id: string
  session_id: string
  question_data: {
    id: string
    word: SavedWord
    type: 'translation' | 'definition' | 'usage'
    question: string
    correctAnswer: string
    options: string[]
  }
  user_answer: string
  is_correct: boolean
}
