'use client';

import { motion } from 'framer-motion';
import { BookOpen, Hash } from 'lucide-react';
import { WordDefinition } from '@/types';
import { fadeInUp, staggerContainer, staggerItem, smoothTransition } from '@/lib/animations';

interface DefinitionsListProps {
  definitions: WordDefinition[];
}

export default function DefinitionsList({ definitions }: DefinitionsListProps) {
  if (!definitions || definitions.length === 0) {
    return (
      <motion.div
        initial="hidden"
        animate="visible"
        variants={fadeInUp}
        transition={smoothTransition}
        className="bg-white dark:bg-card rounded-2xl shadow-lg border border-border p-6 mb-6"
      >
        <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-primary" />
          📖 Tanımlar
        </h3>
        <p className="text-muted-foreground text-center py-8">
          Bu kelime için tanım bulunamadı.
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
      className="bg-white dark:bg-card rounded-2xl shadow-lg border border-border p-6 mb-6"
    >
      <h3 className="text-lg font-semibold text-foreground mb-6 flex items-center gap-2">
        <BookOpen className="w-5 h-5 text-primary" />
        📖 Tanımlar
      </h3>

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="space-y-4"
      >
        {definitions.map((definition, index) => (
          <motion.div
            key={index}
            variants={staggerItem}
            className="bg-muted/30 dark:bg-muted/20 rounded-xl p-4 border border-border/50"
          >
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 mt-1">
                <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center">
                  <Hash className="w-3 h-3 text-primary" />
                </div>
              </div>
              
              <div className="flex-1 space-y-2">
                {definition.partOfSpeech && (
                  <span className="inline-block px-2 py-1 bg-primary/10 text-primary text-xs font-medium rounded-md">
                    {definition.partOfSpeech}
                  </span>
                )}
                
                <p className="text-foreground leading-relaxed">
                  {definition.definition}
                </p>
                
                {definition.translation && (
                  <p className="text-muted-foreground text-sm italic">
                    {definition.translation}
                  </p>
                )}
                
                {definition.example && (
                  <div className="mt-3 p-3 bg-accent/50 dark:bg-accent/20 rounded-lg border-l-4 border-primary/30">
                    <p className="text-sm text-foreground">
                      <span className="font-medium">Örnek:</span> {definition.example}
                    </p>
                  </div>
                )}
                
                {(definition.synonyms && definition.synonyms.length > 0) && (
                  <div className="mt-3">
                    <p className="text-xs font-medium text-muted-foreground mb-1">Eş anlamlılar:</p>
                    <div className="flex flex-wrap gap-1">
                      {definition.synonyms.map((synonym, synIndex) => (
                        <span
                          key={synIndex}
                          className="px-2 py-1 bg-secondary text-secondary-foreground text-xs rounded-md"
                        >
                          {synonym}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                
                {(definition.antonyms && definition.antonyms.length > 0) && (
                  <div className="mt-3">
                    <p className="text-xs font-medium text-muted-foreground mb-1">Zıt anlamlılar:</p>
                    <div className="flex flex-wrap gap-1">
                      {definition.antonyms.map((antonym, antIndex) => (
                        <span
                          key={antIndex}
                          className="px-2 py-1 bg-destructive/10 text-destructive text-xs rounded-md"
                        >
                          {antonym}
                        </span>
                      ))}
                    </div>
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
