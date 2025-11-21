'use client';

import { motion } from 'framer-motion';
import { BookOpen, Hash } from 'lucide-react';
import { WordDefinition } from '@/types';
import { fadeInUp, staggerContainer, staggerItem, smoothTransition } from '@/lib/animations';
import { useLearningContext } from '@/context/LearningContext';
import { LANGUAGE_DETAILS } from '@/lib/constants/languages';

interface DefinitionsListProps {
  definitions: WordDefinition[];
}

export default function DefinitionsList({ definitions }: DefinitionsListProps) {
  const { targetLanguage } = useLearningContext();
  const targetLangName = LANGUAGE_DETAILS[targetLanguage]?.nativeName || targetLanguage.toUpperCase();
  
  if (!definitions || definitions.length === 0) {
    return (
      <motion.div
        initial="hidden"
        animate="visible"
        variants={fadeInUp}
        transition={smoothTransition}
        className="bg-card rounded-2xl shadow-lg border border-border p-6 mb-6"
      >
        <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-primary" />
          📖 Definitions
        </h3>
        <p className="text-muted-foreground text-center py-8">
          No definition found for this word.
        </p>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={fadeInUp}
      transition={smoothTransition}
      className="bg-card rounded-2xl shadow-lg border border-border p-6 mb-6"
    >
      <h3 className="text-lg font-semibold text-foreground mb-6 flex items-center gap-2">
        <BookOpen className="w-5 h-5 text-primary" />
        📖 Definitions
      </h3>

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 md:grid-cols-2 gap-3"
      >
        {definitions.map((definition, index) => (
          <motion.div
            key={index}
            variants={staggerItem}
            className="bg-card rounded-lg p-3 border border-border"
          >
            <div className="flex items-start gap-2">
              <div className="flex-shrink-0 mt-0.5">
                <div className="w-5 h-5 bg-primary/10 rounded-full flex items-center justify-center">
                  <Hash className="w-2.5 h-2.5 text-primary" />
                </div>
              </div>
              
              <div className="flex-1 space-y-1">
                <div className="flex items-center gap-2 mb-1">
                  {definition.partOfSpeech && (
                    <span className="inline-block px-1.5 py-0.5 bg-primary/10 text-primary text-xs font-medium rounded">
                      {definition.partOfSpeech}
                    </span>
                  )}
                  <span className="text-xs text-muted-foreground">#{index + 1}</span>
                </div>
                
                <p className="text-foreground text-sm leading-relaxed">
                  {definition.definition}
                </p>
                
                {definition.translation && (
                  <p className="text-muted-foreground text-xs italic">
                    <strong>{targetLangName}:</strong> {definition.translation}
                  </p>
                )}
                
                {definition.example && (
                  <div className="mt-2 p-2 bg-muted/50 dark:bg-muted/30 rounded border-l-2 border-primary/30">
                    <p className="text-xs text-foreground">
                      <span className="font-medium">Example:</span> {definition.example}
                    </p>
                  </div>
                )}
                
                {(definition.synonyms && definition.synonyms.length > 0) && (
                  <div className="mt-1 flex flex-wrap gap-1">
                    <span className="text-xs text-muted-foreground">Syn:</span>
                    {definition.synonyms.slice(0, 2).map((synonym, synIndex) => (
                      <span
                        key={synIndex}
                        className="px-1.5 py-0.5 bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 text-xs rounded"
                      >
                        {synonym}
                      </span>
                    ))}
                    {definition.synonyms.length > 2 && (
                      <span className="px-1.5 py-0.5 bg-muted text-muted-foreground text-xs rounded">
                        +{definition.synonyms.length - 2}
                      </span>
                    )}
                  </div>
                )}
                
                {(definition.antonyms && definition.antonyms.length > 0) && (
                  <div className="mt-1 flex flex-wrap gap-1">
                    <span className="text-xs text-muted-foreground">Ant:</span>
                    {definition.antonyms.slice(0, 1).map((antonym, antIndex) => (
                      <span
                        key={antIndex}
                        className="px-1.5 py-0.5 bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300 text-xs rounded"
                      >
                        {antonym}
                      </span>
                    ))}
                    {definition.antonyms.length > 1 && (
                      <span className="px-1.5 py-0.5 bg-muted text-muted-foreground text-xs rounded">
                        +{definition.antonyms.length - 1}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </motion.div>
  );
}
