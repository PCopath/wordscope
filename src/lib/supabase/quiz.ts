import { createClient } from './client'
import { QuizSession, QuizAnswer } from '@/types/supabase'
import { SavedWord } from '@/types'

export async function createQuizSession(
  userId: string, 
  settings: {
    questionCount: number
    questionTypes: ('translation' | 'definition' | 'usage')[]
    selectedBooks: string[]
    difficulty: 'easy' | 'medium' | 'hard'
  }
): Promise<QuizSession> {
  console.log('🔍 createQuizSession: Starting with userId:', userId, 'settings:', settings);
  
  const supabase = createClient()
  
  console.log('🔍 createQuizSession: Inserting into quiz_sessions table...');
  const { data, error } = await supabase
    .from('quiz_sessions')
    .insert({
      user_id: userId,
      settings
    })
    .select()
    .single()

  if (error) {
    console.error('❌ createQuizSession: Error creating quiz session:', error);
    throw error
  }

  console.log('✅ createQuizSession: Session created successfully:', data);
  return data
}

export async function saveQuizAnswer(
  sessionId: string,
  questionData: {
    id: string
    word: SavedWord
    type: 'translation' | 'definition' | 'usage'
    question: string
    correctAnswer: string
    options: string[]
  },
  userAnswer: string,
  isCorrect: boolean
): Promise<QuizAnswer> {
  const supabase = createClient()
  
  const { data, error } = await supabase
    .from('quiz_answers')
    .insert({
      session_id: sessionId,
      question_data: questionData,
      user_answer: userAnswer,
      is_correct: isCorrect
    })
    .select()
    .single()

  if (error) {
    console.error('Error saving quiz answer:', error)
    throw error
  }

  return data
}

export async function completeQuizSession(sessionId: string, score: number): Promise<void> {
  const supabase = createClient()
  
  const { error } = await supabase
    .from('quiz_sessions')
    .update({
      completed_at: new Date().toISOString(),
      score
    })
    .eq('id', sessionId)

  if (error) {
    console.error('Error completing quiz session:', error)
    throw error
  }
}

export async function getQuizHistory(userId: string): Promise<QuizSession[]> {
  const supabase = createClient()
  
  const { data, error } = await supabase
    .from('quiz_sessions')
    .select('*')
    .eq('user_id', userId)
    .not('completed_at', 'is', null)
    .order('completed_at', { ascending: false })

  if (error) {
    console.error('Error fetching quiz history:', error)
    throw error
  }

  return data || []
}

export async function getQuizStats(userId: string): Promise<{
  totalQuizzes: number
  averageScore: number
  bestScore: number
  totalQuestions: number
  correctAnswers: number
}> {
  const supabase = createClient()
  
  // Get completed quiz sessions
  const { data: sessions, error: sessionsError } = await supabase
    .from('quiz_sessions')
    .select('id, score, settings')
    .eq('user_id', userId)
    .not('completed_at', 'is', null)

  if (sessionsError) {
    console.error('Error fetching quiz sessions for stats:', sessionsError)
    throw sessionsError
  }

  // Get total answers
  const sessionIds = sessions?.map(s => s.id) || []
  let totalAnswers = 0
  let correctAnswers = 0

  if (sessionIds.length > 0) {
    const { data: answers, error: answersError } = await supabase
      .from('quiz_answers')
      .select('is_correct')
      .in('session_id', sessionIds)

    if (answersError) {
      console.error('Error fetching quiz answers for stats:', answersError)
      throw answersError
    }

    totalAnswers = answers?.length || 0
    correctAnswers = answers?.filter(a => a.is_correct).length || 0
  }

  const totalQuizzes = sessions?.length || 0
  const totalScore = sessions?.reduce((sum, s) => sum + s.score, 0) || 0
  const averageScore = totalQuizzes > 0 ? Math.round(totalScore / totalQuizzes) : 0
  const bestScore = sessions?.length > 0 ? Math.max(...sessions.map(s => s.score)) : 0

  return {
    totalQuizzes,
    averageScore,
    bestScore,
    totalQuestions: totalAnswers,
    correctAnswers
  }
}
