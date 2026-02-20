'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, BookOpen, Volume2, LogIn } from 'lucide-react';
import { clientStorage } from '@/lib/db';
import { SavedWord, WordDefinition, SentenceWithPage } from '@/types';
import { scaleIn, smoothTransition } from '@/lib/animations';
import { useAuth } from '@/context/AuthContext';
import { useLearningContext } from '@/context/LearningContext';
import { saveWordToNotebook, isWordSaved } from '@/lib/supabase/saved-words';
import { DEFAULT_SOURCE_LANGUAGE, DEFAULT_TARGET_LANGUAGE, SourceLanguageCode, TargetLanguageCode } from '@/lib/constants/languages';
import { notebookEvents } from '@/lib/events';

interface WordHeaderProps {
  word: string;
  translation: string;
  wordCount: number;
  bookTitle: string;
  firstDefinition?: string;
  bookId?: string;
  onWordSaved?: (newWord: SavedWord) => void;
  // Yeni alanlar - SearchResult'tan
  definitions?: WordDefinition[];
  bookSentences?: SentenceWithPage[];
  exampleSentences?: string[];
  sourceLanguageCode?: SourceLanguageCode;
  targetLanguageCode?: TargetLanguageCode;
}

export default function WordHeader({ 
  word, 
  translation, 
  wordCount, 
  bookTitle,
  firstDefinition,
  bookId,
  onWordSaved,
  definitions,
  bookSentences,
  exampleSentences,
  sourceLanguageCode,
  targetLanguageCode
}: WordHeaderProps) {
  const [isSaved, setIsSaved] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { user } = useAuth();
  const { sourceLanguage } = useLearningContext();

  useEffect(() => {
    setIsClient(true);
    
    // Ensure voices are loaded (some browsers load voices asynchronously)
    if ('speechSynthesis' in window) {
      const loadVoices = () => {
        // Trigger voice loading
        speechSynthesis.getVoices();
      };
      
      loadVoices();
      
      // Some browsers fire 'voiceschanged' event when voices are loaded
      if (speechSynthesis.onvoiceschanged !== undefined) {
        speechSynthesis.onvoiceschanged = loadVoices;
      }
    }
  }, []);

  useEffect(() => {
    if (isClient) {
      const checkSavedStatus = async () => {
        if (user && bookId) {
          try {
            const saved = await isWordSaved(user.id, word, bookId);
            setIsSaved(saved);
          } catch {
          }
        } else {
          // For non-authenticated users, check localStorage
          setIsSaved(clientStorage.isWordSaved(word, bookTitle));
        }
      };
      
      checkSavedStatus();
    }
  }, [word, bookTitle, bookId, user, isClient]);

  const handleSaveToggle = async () => {
    if (!isClient || isLoading) return;

    if (!user) {
      // Redirect to login for non-authenticated users
      window.location.href = '/login';
      return;
    }

    if (!bookId) {
      alert('Book information not found. Please upload the book again.');
      return;
    }

    setIsLoading(true);

    try {
      if (isSaved) {
        // Remove from notebook
        // Note: We need the saved word ID to remove it, but we don't have it here
        // This is a limitation of the current implementation
        alert('Word deletion feature is not yet completed.');
        setIsLoading(false);
        return;
      } else {
        // Save to notebook with new normalized structure
        const savedWord = await saveWordToNotebook(user.id, bookId, {
          word,
          translation,
          occurrenceCount: wordCount,
          firstDefinition,
          bookTitle,
          // Yeni alanlar
          sourceLanguageCode: (sourceLanguageCode || DEFAULT_SOURCE_LANGUAGE) as SourceLanguageCode,
          targetLanguageCode: (targetLanguageCode || DEFAULT_TARGET_LANGUAGE) as TargetLanguageCode,
          definitions: definitions,
          aiExampleSentences: exampleSentences?.slice(0, 3), // İlk 3 AI örneği
          bookSentences: bookSentences,
          // Kullanıcı cümle seçimi şimdilik yok, gelecekte eklenebilir
          selectedBookSentence: undefined,
          selectedBookSentencePage: undefined
        });
        setIsSaved(true);
        onWordSaved?.(savedWord);
        // Dispatch with full word data so the panel can update instantly (no re-fetch needed)
        notebookEvents.dispatch({
          ...savedWord,
          word: {
            id: savedWord.wordId || '',
            word,
            translation,
            allDefinitions: definitions,
            aiExampleSentences: exampleSentences?.slice(0, 3),
            sourceLanguageCode: sourceLanguageCode || DEFAULT_SOURCE_LANGUAGE,
            targetLanguageCode: targetLanguageCode || DEFAULT_TARGET_LANGUAGE,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        });
      }
    } catch {
      alert('An error occurred while saving the word.');
    } finally {
      setIsLoading(false);
    }
  };

  const speakWord = () => {
    if ('speechSynthesis' in window) {
      // Stop any ongoing speech
      speechSynthesis.cancel();
      
      const utterance = new SpeechSynthesisUtterance(word);
      
      // Set language code according to source language
      const langMap: Record<string, string> = {
        'en': 'en-US',
        'pt': 'pt-BR',
        'es': 'es-ES',
        'fr': 'fr-FR',
        'de': 'de-DE',
        'it': 'it-IT',
        'ru': 'ru-RU',
        'tr': 'tr-TR'
      };
      
      const targetLang = langMap[sourceLanguage] || 'en-US';
      utterance.lang = targetLang;
      
      // Optimize speech settings
      utterance.rate = 0.9;
      utterance.pitch = 1.0;
      utterance.volume = 1.0;
      
      // Helper function to select the best voice
      const selectBestVoice = () => {
        const voices = speechSynthesis.getVoices();
        if (voices.length === 0) {
          // If voices aren't loaded yet, wait a bit and try again
          setTimeout(() => {
            const retryVoices = speechSynthesis.getVoices();
            if (retryVoices.length > 0) {
              setVoiceForUtterance(utterance, retryVoices, targetLang);
              speechSynthesis.speak(utterance);
            } else {
              // Fallback: speak without voice selection
              speechSynthesis.speak(utterance);
            }
          }, 100);
          return;
        }
        
        setVoiceForUtterance(utterance, voices, targetLang);
        speechSynthesis.speak(utterance);
      };
      
      // Helper function to set voice for utterance
      const setVoiceForUtterance = (utt: SpeechSynthesisUtterance, voicesList: SpeechSynthesisVoice[], lang: string) => {
        // For English, prefer high-quality voices (Google, Microsoft, or cloud-based voices)
        // Also check for en-GB, en-AU, en-CA as alternatives for en-US
        let selectedVoice: SpeechSynthesisVoice | undefined;
        
        if (lang === 'en-US') {
          // First try: en-US with high-quality providers
          selectedVoice = voicesList.find(voice => 
            (voice.lang === 'en-US' || voice.lang.startsWith('en-US')) && 
            (voice.name.includes('Google') || 
             voice.name.includes('Microsoft') || 
             voice.name.includes('Enhanced') ||
             voice.name.includes('Premium') ||
             voice.name.includes('Neural') ||
             voice.localService === false) // Cloud-based voices are usually better
          );
          
          // Second try: any en-US voice
          if (!selectedVoice) {
            selectedVoice = voicesList.find(voice => voice.lang === 'en-US');
          }
          
          // Third try: other English variants (en-GB, en-AU, en-CA)
          if (!selectedVoice) {
            selectedVoice = voicesList.find(voice => 
              voice.lang.startsWith('en-') && 
              (voice.name.includes('Google') || voice.name.includes('Microsoft') || voice.localService === false)
            );
          }
          
          // Final fallback: any English voice
          if (!selectedVoice) {
            selectedVoice = voicesList.find(voice => voice.lang.startsWith('en-'));
          }
        } else {
          // For other languages, prefer high-quality voices
          selectedVoice = voicesList.find(voice => 
            voice.lang === lang && 
            (voice.name.includes('Google') || 
             voice.name.includes('Microsoft') || 
             voice.name.includes('Enhanced') ||
             voice.name.includes('Premium') ||
             voice.localService === false)
          );
          
          // Fallback to any voice matching the language prefix
          if (!selectedVoice) {
            const langPrefix = lang.split('-')[0];
            selectedVoice = voicesList.find(voice => voice.lang.startsWith(langPrefix));
          }
          
          // Final fallback to any voice with the exact language code
          if (!selectedVoice) {
            selectedVoice = voicesList.find(voice => voice.lang === lang);
          }
        }
        
        if (selectedVoice) {
          utt.voice = selectedVoice;
        }
      };
      
      selectBestVoice();
    }
  };

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={scaleIn}
      transition={smoothTransition}
      className="bg-gradient-to-r from-primary/5 to-primary/10 dark:from-primary/10 dark:to-primary/20 rounded-2xl p-6 mb-6 border border-primary/20"
    >
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <motion.h1 
              className="text-3xl md:text-4xl font-bold text-foreground"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
            >
              {word}
            </motion.h1>
            
            <motion.button
              onClick={speakWord}
              className="p-2 rounded-full bg-primary/10 hover:bg-primary/20 text-primary transition-colors"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              title="Pronounce word"
            >
              <Volume2 className="w-5 h-5" />
            </motion.button>
          </div>

          <motion.p 
            className="text-lg text-muted-foreground mb-3"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            {translation}
          </motion.p>

          <motion.div 
            className="flex items-center gap-4 text-sm text-muted-foreground"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4" />
              <span>Appears {wordCount} times in book</span>
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
        >
          <motion.button
            onClick={handleSaveToggle}
            disabled={!isClient || isLoading}
            className={`
              flex items-center gap-2 px-4 py-3 rounded-xl font-medium
              transition-all duration-200 min-h-[44px]
              ${!user 
                ? 'bg-primary hover:bg-primary/90 text-primary-foreground' 
                : isSaved 
                  ? 'bg-red-500 hover:bg-red-600 text-white' 
                  : 'bg-card border border-border hover:border-red-300 text-foreground hover:text-red-500'
              }
              disabled:opacity-50 disabled:cursor-not-allowed
            `}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            transition={smoothTransition}
          >
            <AnimatePresence mode="wait">
              {!user ? (
                <motion.div
                  key="login"
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  exit={{ scale: 0, rotate: 180 }}
                  className="flex items-center gap-2"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Sign In</span>
                </motion.div>
              ) : isSaved ? (
                <motion.div
                  key="saved"
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  exit={{ scale: 0, rotate: 180 }}
                  className="flex items-center gap-2"
                >
                  <Heart className="w-4 h-4 fill-current" />
                  <span>Saved</span>
                </motion.div>
              ) : (
                <motion.div
                  key="save"
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  exit={{ scale: 0, rotate: 180 }}
                  className="flex items-center gap-2"
                >
                  <Heart className="w-4 h-4" />
                  <span>{isLoading ? 'Saving...' : 'Save'}</span>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.button>
        </motion.div>
      </div>
    </motion.div>
  );
}
