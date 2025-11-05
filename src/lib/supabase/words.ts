import { createClient } from './client'
import { Word, WordDefinition } from '@/types'
import { SourceLanguageCode, TargetLanguageCode } from '@/lib/constants/languages'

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
  // Use maybeSingle() to avoid 406 errors when word doesn't exist
  const { data: existingWord, error: findError } = await supabase
    .from('words')
    .select('*')
    .eq('word', word)
    .eq('source_language_code', sourceLanguageCode)
    .eq('target_language_code', targetLanguageCode)
    .maybeSingle()
  
  // If word exists and no error, return it
  if (existingWord && !findError) {
    // Word exists, return it
    return transformWordFromDB(existingWord)
  }
  
  // If error is not "not found" error, log it but continue
  if (findError && findError.code !== 'PGRST116' && !findError.message?.includes('No rows found')) {
    console.error('Error checking for existing word:', findError)
    // Continue to create new word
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
    console.error('Error creating word:', createError)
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
    console.error('Error fetching word:', error)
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
  
  // Use maybeSingle() instead of single() to avoid 406 errors when word doesn't exist
  const { data, error } = await supabase
    .from('words')
    .select('*')
    .eq('word', word)
    .eq('source_language_code', sourceLanguageCode)
    .eq('target_language_code', targetLanguageCode)
    .maybeSingle()
  
  if (error) {
    // Check if it's a "not found" error (which is normal) or a real error
    if (error.code === 'PGRST116' || error.message?.includes('No rows found')) {
      // Word doesn't exist, this is normal - return null
      return null
    } else {
      // Real error
      console.error('Error fetching word:', error)
      return null
    }
  }
  
  return data ? transformWordFromDB(data) : null
}

/**
 * Transform database word to Word type
 */
function transformWordFromDB(dbWord: {
  id: string
  word: string
  source_language_code: string
  target_language_code: string
  translation: string
  all_definitions?: unknown
  ai_example_sentences?: unknown
  created_at: string
  updated_at: string
}): Word {
  return {
    id: dbWord.id,
    word: dbWord.word,
    sourceLanguageCode: dbWord.source_language_code,
    targetLanguageCode: dbWord.target_language_code,
    translation: dbWord.translation,
    allDefinitions: dbWord.all_definitions 
      ? (typeof dbWord.all_definitions === 'string' 
          ? JSON.parse(dbWord.all_definitions) as WordDefinition[]
          : dbWord.all_definitions as WordDefinition[])
      : undefined,
    aiExampleSentences: dbWord.ai_example_sentences
      ? (typeof dbWord.ai_example_sentences === 'string'
          ? JSON.parse(dbWord.ai_example_sentences) as string[]
          : dbWord.ai_example_sentences as string[])
      : undefined,
    createdAt: dbWord.created_at,
    updatedAt: dbWord.updated_at
  }
}

