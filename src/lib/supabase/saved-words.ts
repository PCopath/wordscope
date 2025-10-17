import { createClient } from './client'
import { SavedWord } from '@/types'

export async function saveWordToNotebook(
  userId: string, 
  bookId: string, 
  wordData: {
    word: string
    translation: string
    occurrenceCount: number
    firstDefinition?: string
    bookTitle?: string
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
        first_definition: wordData.firstDefinition,
        book_title: wordData.bookTitle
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
  console.log('🔍 getNotebookWords: userId:', userId);
  
  try {
    // Try direct REST API call as fallback
    console.log('🔍 getNotebookWords: Trying REST API...');
    
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    
    if (!supabaseUrl || !supabaseAnonKey) {
      throw new Error('Missing Supabase environment variables')
    }
    
    const response = await fetch(
      `${supabaseUrl}/rest/v1/saved_words?user_id=eq.${userId}&order=saved_at.desc`,
      {
        headers: {
          'apikey': supabaseAnonKey,
          'Authorization': `Bearer ${supabaseAnonKey}`,
          'Content-Type': 'application/json',
        },
      }
    )
    
    console.log('🔍 getNotebookWords: REST API response status:', response.status);
    
    if (!response.ok) {
      const errorText = await response.text()
      console.error('❌ REST API error:', errorText);
      throw new Error(`REST API error: ${response.status} ${errorText}`);
    }
    
    const data = await response.json()
    console.log('🔍 getNotebookWords: REST API data length:', data?.length || 0);
    console.log('🔍 getNotebookWords: REST API data:', data);

    // Transform data to match the expected format
    const transformedData = (data || []).map((item: { id: string; user_id: string; book_id: string; word: string; translation: string; book_title: string; saved_at: string; occurrence_count: number; first_definition?: string }) => ({
      id: item.id,
      userId: item.user_id,
      bookId: item.book_id,
      word: item.word,
      translation: item.translation,
      bookTitle: item.book_title,
      savedAt: item.saved_at,
      occurrenceCount: item.occurrence_count,
      firstDefinition: item.first_definition
    }))
    
    console.log('🔍 getNotebookWords: Transformed data length:', transformedData.length);
    console.log('🔍 getNotebookWords: Transformed data:', transformedData);
    
    return transformedData
  } catch (error) {
    console.error('❌ getNotebookWords: Caught error:', error);
    throw error;
  }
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

export async function removeWordFromNotebook(userId: string, word: string, bookTitle: string): Promise<void> {
  const supabase = createClient()
  
  const { error } = await supabase
    .from('saved_words')
    .delete()
    .eq('user_id', userId)
    .eq('word', word)
    .eq('book_title', bookTitle)

  if (error) {
    console.error('Error removing word from notebook:', error)
    throw error
  }
}

export async function isWordSaved(userId: string, word: string, bookId: string): Promise<boolean> {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    
    if (!supabaseUrl || !supabaseAnonKey) {
      throw new Error('Missing Supabase environment variables')
    }
    
    const response = await fetch(
      `${supabaseUrl}/rest/v1/saved_words?select=id&user_id=eq.${userId}&book_id=eq.${bookId}&word=eq.${encodeURIComponent(word)}`,
      {
        headers: {
          'apikey': supabaseAnonKey,
          'Authorization': `Bearer ${supabaseAnonKey}`,
          'Content-Type': 'application/json',
        },
      }
    )
    
    if (!response.ok) {
      if (response.status === 404) {
        return false // Word not found
      }
      console.error('REST API error:', response.status, response.statusText);
      return false; // Return false on error instead of throwing
    }
    
    const data = await response.json()
    return data && data.length > 0
  } catch (error) {
    console.error('Error checking if word is saved:', error);
    return false; // Return false on error instead of throwing
  }
}
