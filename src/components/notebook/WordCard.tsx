'use client';

import { motion } from 'framer-motion';
import { X, BookOpen } from 'lucide-react';
import { SavedWord } from '@/types';
import { scaleIn } from '@/lib/animations';

interface WordCardProps {
  word: SavedWord;
  onRemove: (word: string, bookTitle: string) => void;
  onClick: (word: SavedWord) => void;
}

export default function WordCard({ word, onRemove, onClick }: WordCardProps) {
  // Get word text and translation (normalized or fallback)
  const wordText = word.word?.word || word.wordString || 'unknown';
  const translation = word.word?.translation || word.translation || 'translation not found';
  const definition = word.word?.allDefinitions?.[0]?.definition || word.firstDefinition;

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    onRemove(wordText, word.bookTitle);
  };

  const handleClick = () => {
    onClick(word);
  };

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={scaleIn}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className="bg-card rounded-xl border border-border p-4 hover:shadow-md transition-shadow relative z-10"
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0 cursor-pointer" onClick={handleClick}>
          <div className="group">
            <h4 className="font-semibold text-foreground group-hover:text-primary transition-colors truncate">
              {wordText}
            </h4>
            <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
              {translation}
            </p>
            {definition && (
              <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
                {definition}
              </p>
            )}
          </div>
          
          <div className="flex items-center gap-3 mt-3">
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <BookOpen className="w-3 h-3" />
              <span>{word.occurrenceCount}</span>
            </div>
            
            <div className="text-xs text-muted-foreground">
              {new Date(word.savedAt).toLocaleDateString('en-US', {
                day: 'numeric',
                month: 'short'
              })}
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <motion.button
            onClick={handleRemove}
            className="p-1.5 rounded-full hover:bg-red-100 dark:hover:bg-red-900/20 text-red-500 hover:text-red-600 transition-colors"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            title="Remove from notebook"
          >
            <X className="w-3 h-3" />
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}
