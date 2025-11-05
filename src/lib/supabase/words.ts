import { createClient } from './client'
import { Word, WordDefinition } from '@/types'
import { SourceLanguageCode, TargetLanguageCode } from '@/lib/constants/languages'

// Database row type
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

/**
 * Find or create a word in the global words table
 * Limits definitions to first 5-10 for performance
 */
export async function findOrCreateWord(
  word: string,
  sourceLanguageCode: SourceLanguageCode,
  targetLanguageCode: TargetLanguageCode,
  translation: string,
  definitions?: WordDefinition[],
  aiExampleSentences?: string[]
): Promise<Word> {
  const supabase = createClient()
  
  // Limit definitions to first 5-10 for performance
  const limitedDefinitions = definitions ? definitions.slice(0, 10) : undefined
  
  // Limit AI examples to 3
  const limitedAiExamples = aiExampleSentences ? aiExampleSentences.slice(0, 3) : undefined
  
  // Check if word already exists
  const { data: existingWord, error: findError } = await supabase
    .from('words')
    .select('*')
    .eq('word', word)
    .eq('source_language_code', sourceLanguageCode)
    .eq('target_language_code', targetLanguageCode)
    .maybeSingle() // .single() yerine .maybeSingle() kullan - sonuç yoksa null döndürür, hata fırlatmaz
  
  if (existingWord && !findError) {
    // Word exists, return it
    return transformWordFromDB(existingWord)
  }
  
  // Word doesn't exist, create it
  // Supabase JSONB otomatik olarak JSON objelerini handle eder, stringify'e gerek yok
  const { data: newWord, error: createError } = await supabase
    .from('words')
    .insert({
      word,
      source_language_code: sourceLanguageCode,
      target_language_code: targetLanguageCode,
      translation,
      all_definitions: limitedDefinitions || null,
      ai_example_sentences: limitedAiExamples || null
    })
    .select()
    .single()
  
  if (createError) {
    throw createError
  }
  
  return transformWordFromDB(newWord)
}

/**
 * Get word by ID
 */
export async function getWordById(wordId: string): Promise<Word | null> {
  const supabase = createClient()
  
  const { data, error } = await supabase
    .from('words')
    .select('*')
    .eq('id', wordId)
    .single()
  
  if (error) {
    return null
  }
  
  return data ? transformWordFromDB(data) : null
}

/**
 * Get word by word text and language codes
 */
export async function getWordByWordAndLang(
  word: string,
  sourceLanguageCode: SourceLanguageCode,
  targetLanguageCode: TargetLanguageCode
): Promise<Word | null> {
  const supabase = createClient()
  
  const { data, error } = await supabase
    .from('words')
    .select('*')
    .eq('word', word)
    .eq('source_language_code', sourceLanguageCode)
    .eq('target_language_code', targetLanguageCode)
    .maybeSingle() // .single() yerine .maybeSingle() kullan - sonuç yoksa null döndürür, hata fırlatmaz
  
  if (error) {
    return null
  }
  
  return data ? transformWordFromDB(data) : null
}

/**
 * Transform database word to Word type
 */
function transformWordFromDB(dbWord: WordRow): Word {
  return {
    id: dbWord.id,
    word: dbWord.word,
    sourceLanguageCode: dbWord.source_language_code,
    targetLanguageCode: dbWord.target_language_code,
    translation: dbWord.translation,
    allDefinitions: dbWord.all_definitions 
      ? (typeof dbWord.all_definitions === 'string' 
          ? JSON.parse(dbWord.all_definitions) 
          : dbWord.all_definitions)
      : undefined,
    aiExampleSentences: dbWord.ai_example_sentences
      ? (typeof dbWord.ai_example_sentences === 'string'
          ? JSON.parse(dbWord.ai_example_sentences)
          : dbWord.ai_example_sentences)
      : undefined,
    createdAt: dbWord.created_at,
    updatedAt: dbWord.updated_at
  }
}

