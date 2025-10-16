import { createClient } from './client'
import { SavedWord } from '@/types/supabase'

export async function saveWordToNotebook(
  userId: string, 
  bookId: string, 
  wordData: {
    word: string
    translation: string
    occurrenceCount: number
    firstDefinition?: string
  }
): Promise<SavedWord> {
  const supabase = createClient()
  
  // Check if word already exists for this user and book
  const { data: existingWord } = await supabase
    .from('saved_words')
    .select('*')
    .eq('user_id', userId)
    .eq('book_id', bookId)
    .eq('word', wordData.word)
    .single()

  if (existingWord) {
    // Update existing word
    const { data, error } = await supabase
      .from('saved_words')
      .update({
        occurrence_count: existingWord.occurrence_count + wordData.occurrenceCount,
        first_definition: wordData.firstDefinition || existingWord.first_definition
      })
      .eq('id', existingWord.id)
      .select()
      .single()

    if (error) {
      console.error('Error updating saved word:', error)
      throw error
    }

    return data
  } else {
    // Create new word
    const { data, error } = await supabase
      .from('saved_words')
      .insert({
        user_id: userId,
        book_id: bookId,
        word: wordData.word,
        translation: wordData.translation,
        occurrence_count: wordData.occurrenceCount,
        first_definition: wordData.firstDefinition
      })
      .select()
      .single()

    if (error) {
      console.error('Error saving word:', error)
      throw error
    }

    return data
  }
}

export async function getNotebookWords(userId: string): Promise<SavedWord[]> {
  const supabase = createClient()
  
  const { data, error } = await supabase
    .from('saved_words')
    .select(`
      *,
      books!inner(title)
    `)
    .eq('user_id', userId)
    .order('saved_at', { ascending: false })

  if (error) {
    console.error('Error fetching notebook words:', error)
    throw error
  }

  return data || []
}

export async function getBookWords(userId: string, bookId: string): Promise<SavedWord[]> {
  const supabase = createClient()
  
  const { data, error } = await supabase
    .from('saved_words')
    .select('*')
    .eq('user_id', userId)
    .eq('book_id', bookId)
    .order('saved_at', { ascending: false })

  if (error) {
    console.error('Error fetching book words:', error)
    throw error
  }

  return data || []
}

export async function removeWordFromNotebook(userId: string, wordId: string): Promise<void> {
  const supabase = createClient()
  
  const { error } = await supabase
    .from('saved_words')
    .delete()
    .eq('id', wordId)
    .eq('user_id', userId)

  if (error) {
    console.error('Error removing word from notebook:', error)
    throw error
  }
}

export async function isWordSaved(userId: string, word: string, bookId: string): Promise<boolean> {
  const supabase = createClient()
  
  const { data, error } = await supabase
    .from('saved_words')
    .select('id')
    .eq('user_id', userId)
    .eq('book_id', bookId)
    .eq('word', word)
    .single()

  if (error) {
    if (error.code === 'PGRST116') {
      return false // Word not found
    }
    console.error('Error checking if word is saved:', error)
    throw error
  }

  return !!data
}
