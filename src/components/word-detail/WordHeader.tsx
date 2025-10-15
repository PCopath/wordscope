'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, BookOpen, Volume2 } from 'lucide-react';
import { clientStorage } from '@/lib/db';
import { SavedWord } from '@/types';
import { scaleIn, smoothTransition } from '@/lib/animations';

interface WordHeaderProps {
  word: string;
  translation: string;
  wordCount: number;
  bookTitle: string;
  firstDefinition?: string;
}

export default function WordHeader({ 
  word, 
  translation, 
  wordCount, 
  bookTitle,
  firstDefinition 
}: WordHeaderProps) {
  const [isSaved, setIsSaved] = useState(false);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (isClient) {
      setIsSaved(clientStorage.isWordSaved(word, bookTitle));
    }
  }, [word, bookTitle, isClient]);

  const handleSaveToggle = () => {
    if (!isClient) return;

    if (isSaved) {
      clientStorage.removeFromNotebook(word, bookTitle);
      setIsSaved(false);
    } else {
      const savedWord: SavedWord = {
        word,
        translation,
        bookTitle,
        savedAt: new Date().toISOString(),
        occurrenceCount: wordCount,
        firstDefinition
      };
      clientStorage.saveToNotebook(savedWord);
      setIsSaved(true);
    }
  };

  const speakWord = () => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(word);
      utterance.lang = 'en-US';
      utterance.rate = 0.8;
      speechSynthesis.speak(utterance);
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
              title="Kelimeyi telaffuz et"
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
              <span>Kitapta {wordCount} kez geçiyor</span>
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
            disabled={!isClient}
            className={`
              flex items-center gap-2 px-4 py-3 rounded-xl font-medium
              transition-all duration-200 min-h-[44px]
              ${isSaved 
                ? 'bg-red-500 hover:bg-red-600 text-white' 
                : 'bg-white dark:bg-card border border-border hover:border-red-300 text-foreground hover:text-red-500'
              }
              disabled:opacity-50 disabled:cursor-not-allowed
            `}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            transition={smoothTransition}
          >
            <AnimatePresence mode="wait">
              {isSaved ? (
                <motion.div
                  key="saved"
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  exit={{ scale: 0, rotate: 180 }}
                  className="flex items-center gap-2"
                >
                  <Heart className="w-4 h-4 fill-current" />
                  <span>Kaydedildi</span>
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
                  <span>Kaydet</span>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.button>
        </motion.div>
      </div>
    </motion.div>
  );
}
