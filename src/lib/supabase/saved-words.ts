import { createClient } from './client'
import { SavedWord, WordDefinition, SentenceWithPage } from '@/types'
import { findOrCreateWord } from './words'
import { DEFAULT_SOURCE_LANGUAGE, DEFAULT_TARGET_LANGUAGE, SourceLanguageCode, TargetLanguageCode } from '@/lib/constants/languages'

// Database row types
interface SavedWordRow {
  id: string
  user_id: string
  book_id: string
  word_id: string | null
  word: string | null
  translation: string | null
  occurrence_count: number
  first_definition: string | null
  book_title: string | null
  quiz_book_sentence: string | null
  quiz_book_sentence_page: number | null
  selected_book_sentence: string | null
  selected_book_sentence_page: number | null
  saved_at: string
}

interface WordRow {
  id: string
  word: string
  source_language_code: string
  target_language_code: string
  translation: string
  all_definitions: WordDefinition[] | string | null
  ai_example_sentences: string[] | string | null
  created_at: string
  updated_at: string
}

interface SavedWordWithJoin extends SavedWordRow {
  words: WordRow | null
}

export async function saveWordToNotebook(
  userId: string, 
  bookId: string, 
  wordData: {
    word: string
    translation: string
    occurrenceCount: number
    firstDefinition?: string
    bookTitle?: string
    // Yeni alanlar
    sourceLanguageCode?: SourceLanguageCode
    targetLanguageCode?: TargetLanguageCode
    definitions?: WordDefinition[]
    aiExampleSentences?: string[]
    bookSentences?: SentenceWithPage[]
    selectedBookSentence?: string
    selectedBookSentencePage?: number
  }
): Promise<SavedWord> {
  const supabase = createClient()
  
  const sourceLang = wordData.sourceLanguageCode || DEFAULT_SOURCE_LANGUAGE
  const targetLang = wordData.targetLanguageCode || DEFAULT_TARGET_LANGUAGE
  
  // 1. Önce global words tablosunda kelimeyi bul/oluştur
  const globalWord = await findOrCreateWord(
    wordData.word,
    sourceLang,
    targetLang,
    wordData.translation,
    wordData.definitions,
    wordData.aiExampleSentences
  )
  
  // 2. Quiz için cümle seçimi: Kullanıcı seçtiyse onu, yoksa rastgele TEK cümle
  let quizBookSentence: string | undefined
  let quizBookSentencePage: number | undefined
  
  if (wordData.selectedBookSentence) {
    // Kullanıcı cümle seçtiyse onu kullan
    quizBookSentence = wordData.selectedBookSentence
    quizBookSentencePage = wordData.selectedBookSentencePage
  } else if (wordData.bookSentences && wordData.bookSentences.length > 0) {
    // Rastgele TEK bir cümle seç (performans için)
    const randomIndex = Math.floor(Math.random() * wordData.bookSentences.length)
    const randomSentence = wordData.bookSentences[randomIndex]
    quizBookSentence = randomSentence.sentence.split('\n')[0] // Çeviri kısmını kaldır
    quizBookSentencePage = randomSentence.pageNumber
  }
  
  // 3. Check if word already exists for this user and book
  const { data: existingSavedWord } = await supabase
    .from('saved_words')
    .select('*')
    .eq('user_id', userId)
    .eq('book_id', bookId)
    .eq('word_id', globalWord.id)
    .maybeSingle()

  if (existingSavedWord) {
    // Update existing saved word
    const { data, error } = await supabase
      .from('saved_words')
      .update({
        occurrence_count: existingSavedWord.occurrence_count + wordData.occurrenceCount,
        quiz_book_sentence: quizBookSentence || existingSavedWord.quiz_book_sentence,
        quiz_book_sentence_page: quizBookSentencePage || existingSavedWord.quiz_book_sentence_page,
        selected_book_sentence: wordData.selectedBookSentence || existingSavedWord.selected_book_sentence,
        selected_book_sentence_page: wordData.selectedBookSentencePage || existingSavedWord.selected_book_sentence_page
      })
      .eq('id', existingSavedWord.id)
      .select()
      .single()

    if (error) {
      throw error
    }

    return transformSavedWordFromDB(data)
  } else {
    // Create new saved word
    const { data, error } = await supabase
      .from('saved_words')
      .insert({
        user_id: userId,
        book_id: bookId,
        word_id: globalWord.id,
        // Geriye dönük uyumluluk için eski alanlar da kaydediliyor
        word: wordData.word,
        translation: wordData.translation,
        occurrence_count: wordData.occurrenceCount,
        first_definition: wordData.firstDefinition,
        book_title: wordData.bookTitle,
        quiz_book_sentence: quizBookSentence,
        quiz_book_sentence_page: quizBookSentencePage,
        selected_book_sentence: wordData.selectedBookSentence,
        selected_book_sentence_page: wordData.selectedBookSentencePage
      })
      .select()
      .single()

    if (error) {
      throw error
    }

    return transformSavedWordFromDB(data)
  }
}

/**
 * Transform database saved_word to SavedWord type
 */
function transformSavedWordFromDB(dbWord: SavedWordRow): SavedWord {
  return {
    id: dbWord.id,
    userId: dbWord.user_id,
    bookId: dbWord.book_id,
    wordId: dbWord.word_id || undefined,
    quizBookSentence: dbWord.quiz_book_sentence || undefined,
    quizBookSentencePage: dbWord.quiz_book_sentence_page || undefined,
    selectedBookSentence: dbWord.selected_book_sentence || undefined,
    selectedBookSentencePage: dbWord.selected_book_sentence_page || undefined,
    // Geriye dönük uyumluluk için
    wordString: dbWord.word || undefined,
    translation: dbWord.translation || undefined,
    firstDefinition: dbWord.first_definition || undefined,
    bookTitle: dbWord.book_title || '',
    savedAt: dbWord.saved_at,
    occurrenceCount: dbWord.occurrence_count
  }
}

export async function getNotebookWords(userId: string): Promise<SavedWord[]> {
  const supabase = createClient()
  
  try {
    // JOIN ile words tablosunu da getir
    // Supabase'de foreign key relationship üzerinden JOIN yapmak için
    // Syntax: words!word_id (*) - foreign key column name kullanılıyor
    const { data, error } = await supabase
      .from('saved_words')
      .select(`
        *,
        words!word_id (*)
      `)
      .eq('user_id', userId)
      .order('saved_at', { ascending: false })
    
    if (error) {
      throw error
    }
    
    if (!data) {
      return []
    }
    
    // Transform data to match the expected format with Word object
    const transformedData: SavedWord[] = (data || []).map((item: SavedWordWithJoin) => {
      const savedWord = transformSavedWordFromDB(item)
      
      // Eğer word_id varsa ve words JOIN edildiyse, Word objesini ekle
      if (item.word_id && item.words) {
        // AI examples parse
        let parsedAiExamples: string[] | undefined;
        if (item.words.ai_example_sentences) {
          if (typeof item.words.ai_example_sentences === 'string') {
            try {
              parsedAiExamples = JSON.parse(item.words.ai_example_sentences);
            } catch {
              parsedAiExamples = undefined;
            }
          } else if (Array.isArray(item.words.ai_example_sentences)) {
            parsedAiExamples = item.words.ai_example_sentences;
          }
        }
        
        // Definitions parse
        let parsedDefinitions: WordDefinition[] | undefined;
        if (item.words.all_definitions) {
          if (typeof item.words.all_definitions === 'string') {
            try {
              parsedDefinitions = JSON.parse(item.words.all_definitions);
            } catch {
              parsedDefinitions = undefined;
            }
          } else if (Array.isArray(item.words.all_definitions)) {
            parsedDefinitions = item.words.all_definitions;
          }
        }
        
        savedWord.word = {
          id: item.words.id,
          word: item.words.word,
          sourceLanguageCode: item.words.source_language_code,
          targetLanguageCode: item.words.target_language_code,
          translation: item.words.translation,
          allDefinitions: parsedDefinitions,
          aiExampleSentences: parsedAiExamples,
          createdAt: item.words.created_at,
          updatedAt: item.words.updated_at
        }
      }
      
      return savedWord
    })
    
    return transformedData
  } catch (error) {
    throw error
  }
}

export async function getBookWords(userId: string, bookId: string): Promise<SavedWord[]> {
  const supabase = createClient()
  
  const { data, error } = await supabase
    .from('saved_words')
    .select(`
      *,
      words!word_id (*)
    `)
    .eq('user_id', userId)
    .eq('book_id', bookId)
    .order('saved_at', { ascending: false })

  if (error) {
    throw error
  }

  if (!data) {
    return []
  }

  // Transform data to match the expected format with Word object
  const transformedData: SavedWord[] = (data || []).map((item: SavedWordWithJoin) => {
    const savedWord = transformSavedWordFromDB(item)
    
    // Eğer word_id varsa ve words JOIN edildiyse, Word objesini ekle
    if (item.word_id && item.words) {
      savedWord.word = {
        id: item.words.id,
        word: item.words.word,
        sourceLanguageCode: item.words.source_language_code,
        targetLanguageCode: item.words.target_language_code,
        translation: item.words.translation,
        allDefinitions: item.words.all_definitions 
          ? (typeof item.words.all_definitions === 'string' 
              ? JSON.parse(item.words.all_definitions) 
              : item.words.all_definitions)
          : undefined,
        aiExampleSentences: item.words.ai_example_sentences
          ? (typeof item.words.ai_example_sentences === 'string'
              ? JSON.parse(item.words.ai_example_sentences)
              : item.words.ai_example_sentences)
          : undefined,
        createdAt: item.words.created_at,
        updatedAt: item.words.updated_at
      }
    }
    
    return savedWord
  })

  return transformedData
}

export async function removeWordFromNotebook(id: string): Promise<void> {
  const supabase = createClient()

  const { error } = await supabase
    .from('saved_words')
    .delete()
    .eq('id', id)

  if (error) {
    throw error
  }
}

export async function clearAllWordsFromNotebook(userId: string): Promise<void> {
  const supabase = createClient()

  const { error } = await supabase
    .from('saved_words')
    .delete()
    .eq('user_id', userId)

  if (error) {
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
      return false; // Return false on error instead of throwing
    }
    
    const data = await response.json()
    return data && data.length > 0
  } catch {
    return false; // Return false on error instead of throwing
  }
}
