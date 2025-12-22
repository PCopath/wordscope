'use client';

import { motion } from 'framer-motion';
import { Lightbulb, Volume2 } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { useLearningContext } from '@/context/LearningContext';
import { fadeInUp, staggerContainer, staggerItem, smoothTransition } from '@/lib/animations';

interface ExampleSentencesListProps {
  exampleSentences: string[];
  word: string;
}

export default function ExampleSentencesList({ exampleSentences, word }: ExampleSentencesListProps) {
  const { theme } = useTheme();
  const { sourceLanguage } = useLearningContext();
  
  if (!exampleSentences || exampleSentences.length === 0) {
    return (
      <motion.div
        initial="hidden"
        animate="visible"
        variants={fadeInUp}
        transition={smoothTransition}
        className="bg-card rounded-2xl shadow-lg border border-border p-6 mb-6"
      >
        <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
          <Lightbulb className="w-5 h-5 text-primary" />
          Example Sentences
        </h3>
        <p className="text-muted-foreground text-center py-8">
          No example sentences found for this word.
        </p>
      </motion.div>
    );
  }

  const highlightWord = (sentence: string, word: string) => {
    const regex = new RegExp(`\\b(${word})\\b`, 'gi');
    const parts = sentence.split(regex);
    
    return parts.map((part, index) => {
      if (part.toLowerCase() === word.toLowerCase()) {
        return (
          <mark 
            key={index} 
            className="bg-red-600 text-white italic px-1.5 py-0.5 border border-black inline-block relative"
            style={{
              clipPath: 'polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 0 100%)'
            }}
          >
            {part}
          </mark>
        );
      }
      return part;
    });
  };

  const speakSentence = (sentence: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(sentence);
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
      utterance.lang = langMap[sourceLanguage] || 'en-US';
      utterance.rate = 0.8;
      speechSynthesis.speak(utterance);
    }
  };

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={fadeInUp}
      transition={smoothTransition}
      className="bg-card rounded-2xl shadow-lg border border-border p-6 mb-6"
    >
      <h3 className="text-lg font-semibold text-foreground mb-6 flex items-center gap-2">
        <Lightbulb className="w-5 h-5 text-primary" />
        Example Sentences
      </h3>

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="space-y-4"
      >
        {exampleSentences.map((sentence, index) => {
          // Separate sentence and translation (format: "source_language_sentence\ntarget_language_translation")
          const parts = sentence.split('\n');
          const sourceSentence = parts[0];
          const targetTranslation = parts[1];
          
          return (
            <motion.div
              key={index}
              variants={staggerItem}
              className={`rounded-xl p-4 border border-amber-200 dark:border-border ${
                theme === 'dark' 
                  ? 'bg-card' 
                  : 'bg-gradient-to-r from-amber-50 to-orange-50'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 mt-1">
                  <div className="w-6 h-6 bg-amber-100 dark:bg-primary/20 rounded-full flex items-center justify-center">
                    <span className="text-amber-600 dark:text-primary text-xs font-bold">
                      {index + 1}
                    </span>
                  </div>
                </div>
                
                <div className="flex-1">
                  <p className="text-foreground leading-relaxed mb-2">
                    {highlightWord(sourceSentence, word)}
                  </p>
                  
                  {targetTranslation && (
                    <p className="text-foreground leading-relaxed mb-3 text-sm italic">
                      {targetTranslation}
                    </p>
                  )}
                  
                  <motion.button
                    onClick={() => speakSentence(sourceSentence)}
                    className="flex items-center gap-2 px-3 py-1.5 bg-amber-100 dark:bg-primary/20 hover:bg-amber-200 dark:hover:bg-primary/30 text-amber-700 dark:text-primary text-sm rounded-lg transition-colors"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    title="Pronounce sentence"
                  >
                    <Volume2 className="w-3 h-3" />
                    <span>Pronounce</span>
                  </motion.button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="mt-6 p-4 bg-primary/10 dark:bg-primary/20 rounded-xl border border-primary/20 dark:border-primary/30"
      >
        <p className="text-sm text-muted-foreground text-center">
          These example sentences are generated by AI and show different ways to use the word.
        </p>
      </motion.div>
    </motion.div>
  );
}
