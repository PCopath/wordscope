'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Search } from 'lucide-react';
import { SearchResult, SavedWord } from '@/types';
import WordHeader from './WordHeader';
import DefinitionsList from './DefinitionsList';
import BookSentencesList from './BookSentencesList';
import ExampleSentencesList from './ExampleSentencesList';
import { fadeInUp, smoothTransition } from '@/lib/animations';
import { useLearningContext } from '@/context/LearningContext';

interface WordDetailCardProps {
  result: SearchResult | null;
  isLoading?: boolean;
  onPageChange?: (page: number) => void;
  bookTitle?: string;
  bookId?: string;
  onWordSaved?: (newWord: SavedWord) => void;
  onShowInBook?: (pageNumber: number, word: string) => void; // Callback to show in main page PDF viewer
}

export default function WordDetailCard({ result, isLoading = false, onPageChange, bookTitle, bookId, onWordSaved, onShowInBook }: WordDetailCardProps) {
  const { sourceLanguage, targetLanguage } = useLearningContext();
  
  if (isLoading) {
    return (
      <motion.div
        initial="hidden"
        animate="visible"
        variants={fadeInUp}
        transition={smoothTransition}
        className="bg-card rounded-xl md:rounded-2xl shadow-lg border border-border p-4 md:p-6"
      >
        <div className="animate-pulse space-y-4 md:space-y-6">
          {/* Header skeleton */}
          <div className="space-y-4">
            <div className="h-8 bg-muted rounded w-1/3"></div>
            <div className="h-6 bg-muted rounded w-1/2"></div>
            <div className="h-4 bg-muted rounded w-1/4"></div>
          </div>
          
          {/* Content skeleton */}
          <div className="space-y-4">
            <div className="h-4 bg-muted rounded"></div>
            <div className="h-4 bg-muted rounded w-5/6"></div>
            <div className="h-4 bg-muted rounded w-4/6"></div>
          </div>
          
          <div className="space-y-4">
            <div className="h-4 bg-muted rounded"></div>
            <div className="h-4 bg-muted rounded w-3/4"></div>
          </div>
        </div>
      </motion.div>
    );
  }

  if (!result) {
    return (
      <motion.div
        initial="hidden"
        animate="visible"
        variants={fadeInUp}
        transition={smoothTransition}
        className="bg-card rounded-xl md:rounded-2xl shadow-lg border border-border p-4 md:p-6"
      >
        <div className="text-center text-muted-foreground py-8 md:py-12">
          <div className="flex justify-center mb-4 md:mb-6">
            <Search className="w-16 h-16 md:w-24 md:h-24 text-muted-foreground" />
          </div>
          <h3 className="text-lg md:text-xl font-semibold mb-2">Search for a Word</h3>
          <p className="text-xs md:text-sm">
            Search for a word to see detailed results here.
          </p>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={fadeInUp}
      transition={smoothTransition}
      className="space-y-4 md:space-y-6"
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={`${result.word}-${result.currentPage}`}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={smoothTransition}
          className="space-y-4 md:space-y-6"
        >
          <WordHeader
            word={result.word}
            translation={result.translation}
            wordCount={result.wordCount}
            bookTitle={bookTitle || 'Unknown Book'}
            firstDefinition={result.definitions[0]?.definition}
            bookId={bookId}
            onWordSaved={onWordSaved}
            definitions={result.definitions}
            bookSentences={result.bookSentences}
            exampleSentences={result.exampleSentences}
            sourceLanguageCode={sourceLanguage}
            targetLanguageCode={targetLanguage}
          />

          <DefinitionsList definitions={result.definitions} />

          <BookSentencesList
            bookSentences={result.bookSentences}
            word={result.word}
            wordTranslation={result.translation}
            currentPage={result.currentPage}
            totalPages={result.totalPages}
            onPageChange={onPageChange}
            bookId={bookId}
            onShowInBook={onShowInBook}
          />

          <ExampleSentencesList
            exampleSentences={result.exampleSentences}
            word={result.word}
            wordTranslation={result.translation}
          />

          {result.bookSentences.length === 0 && result.exampleSentences.length === 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="bg-card rounded-xl md:rounded-2xl shadow-lg border border-border p-4 md:p-6"
            >
              <div className="text-center text-muted-foreground py-6 md:py-8">
                <div className="flex justify-center mb-3 md:mb-4">
                  <Search className="w-12 h-12 md:w-16 md:h-16 text-muted-foreground" />
                </div>
                <p className="text-sm md:text-base">No sentences found for this word.</p>
              </div>
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>
    </motion.div>
  );
}
