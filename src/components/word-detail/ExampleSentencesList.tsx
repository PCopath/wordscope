'use client';

import { motion } from 'framer-motion';
import { Lightbulb, Volume2 } from 'lucide-react';
import { fadeInUp, staggerContainer, staggerItem, smoothTransition } from '@/lib/animations';

interface ExampleSentencesListProps {
  exampleSentences: string[];
  word: string;
}

export default function ExampleSentencesList({ exampleSentences, word }: ExampleSentencesListProps) {
  if (!exampleSentences || exampleSentences.length === 0) {
    return (
      <motion.div
        initial="hidden"
        animate="visible"
        variants={fadeInUp}
        transition={smoothTransition}
        className="bg-white dark:bg-card rounded-2xl shadow-lg border border-border p-6 mb-6"
      >
        <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
          <Lightbulb className="w-5 h-5 text-primary" />
          💡 Örnek Cümleler
        </h3>
        <p className="text-muted-foreground text-center py-8">
          Bu kelime için örnek cümle bulunamadı.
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
          <mark key={index} className="bg-yellow-200 dark:bg-yellow-800/50 px-1 rounded">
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
      utterance.lang = 'en-US';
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
      className="bg-white dark:bg-card rounded-2xl shadow-lg border border-border p-6 mb-6"
    >
      <h3 className="text-lg font-semibold text-foreground mb-6 flex items-center gap-2">
        <Lightbulb className="w-5 h-5 text-primary" />
        💡 Örnek Cümleler
      </h3>

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="space-y-4"
      >
        {exampleSentences.map((sentence, index) => {
          // Cümle ve çeviriyi ayır
          const parts = sentence.split('\n');
          const englishSentence = parts[0];
          const turkishTranslation = parts[1];
          
          return (
            <motion.div
              key={index}
              variants={staggerItem}
              className="bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 rounded-xl p-4 border border-amber-200 dark:border-amber-800/30"
            >
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 mt-1">
                  <div className="w-6 h-6 bg-amber-100 dark:bg-amber-900/50 rounded-full flex items-center justify-center">
                    <span className="text-amber-600 dark:text-amber-400 text-xs font-bold">
                      {index + 1}
                    </span>
                  </div>
                </div>
                
                <div className="flex-1">
                  <p className="text-foreground leading-relaxed mb-2">
                    {highlightWord(englishSentence, word)}
                  </p>
                  
                  {turkishTranslation && (
                    <p className="text-foreground leading-relaxed mb-3 text-sm italic">
                      {turkishTranslation}
                    </p>
                  )}
                  
                  <motion.button
                    onClick={() => speakSentence(englishSentence)}
                    className="flex items-center gap-2 px-3 py-1.5 bg-amber-100 dark:bg-amber-900/50 hover:bg-amber-200 dark:hover:bg-amber-900/70 text-amber-700 dark:text-amber-300 text-sm rounded-lg transition-colors"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    title="Cümleyi telaffuz et"
                  >
                    <Volume2 className="w-3 h-3" />
                    <span>Telaffuz</span>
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
        className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-200 dark:border-blue-800/30"
      >
        <p className="text-sm text-blue-700 dark:text-blue-300 text-center">
          💡 Bu örnek cümleler AI tarafından oluşturulmuştur ve kelimenin farklı kullanım şekillerini göstermektedir.
        </p>
      </motion.div>
    </motion.div>
  );
}
