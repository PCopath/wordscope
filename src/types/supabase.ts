export interface User {
  id: string
  email: string
  created_at: string
  updated_at: string
}

export interface Book {
  id: string
  user_id: string
  title: string
  text: string
  pdf_url?: string | null
  pdf_storage_path?: string | null
  file_size_bytes?: number | null
  uploaded_at: string
}

export interface SavedWord {
  id: string
  user_id: string
  book_id: string
  word: string
  translation: string
  saved_at: string
  occurrence_count: number
  first_definition?: string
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
