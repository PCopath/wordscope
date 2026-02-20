'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { SavedWord } from '@/types';
import WordHeader from '@/components/word-detail/WordHeader';
import DefinitionsList from '@/components/word-detail/DefinitionsList';
import ExampleSentencesList from '@/components/word-detail/ExampleSentencesList';
import BookSentencesList from '@/components/word-detail/BookSentencesList';

interface WordDetailModalProps {
  word: SavedWord | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function WordDetailModal({ word, isOpen, onClose }: WordDetailModalProps) {
  if (!word) return null;

  const wordText = word.word?.word || word.wordString || '';
  const translation = word.word?.translation || word.translation || '';
  const allDefinitions = word.word?.allDefinitions || [];
  const aiExampleSentences = word.word?.aiExampleSentences || [];
  const bookSentence = word.selectedBookSentence || word.quizBookSentence || '';
  const bookSentences = bookSentence ? [{ sentence: bookSentence, pageNumber: 0 }] : [];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          />

          {/* Modal */}
          <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex min-h-full items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                transition={{ type: 'spring', duration: 0.5 }}
                className="relative w-full max-w-3xl bg-card rounded-2xl shadow-2xl border-2 border-border overflow-hidden"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Header */}
                <div className="sticky top-0 z-10 bg-card/95 backdrop-blur-sm border-b border-border px-6 py-4 flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-foreground">Word Details</h2>
                  <button
                    onClick={onClose}
                    className="p-2 rounded-full hover:bg-muted transition-colors"
                    aria-label="Close modal"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Content */}
                <div className="px-6 py-6 max-h-[calc(100vh-200px)] overflow-y-auto space-y-6">
                  {/* Word Header */}
                  <WordHeader
                    word={wordText}
                    translation={translation}
                    wordCount={word.occurrenceCount}
                    bookTitle={word.bookTitle}
                    bookId={word.bookId}
                    onWordSaved={() => {}}
                  />

                  {/* Definitions */}
                  {allDefinitions.length > 0 && (
                    <div className="space-y-3">
                      <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                        <span className="w-1 h-6 bg-primary rounded-full"></span>
                        Definitions
                      </h3>
                      <DefinitionsList definitions={allDefinitions} />
                    </div>
                  )}

                  {/* Book Sentences */}
                  {bookSentences.length > 0 && bookSentences[0].sentence && (
                    <div className="space-y-3">
                      <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                        <span className="w-1 h-6 bg-green-500 rounded-full"></span>
                        From the Book
                      </h3>
                      <BookSentencesList
                        bookSentences={bookSentences}
                        word={wordText}
                        wordTranslation={translation}
                        currentPage={1}
                        totalPages={1}
                        onPageChange={() => {}}
                      />
                    </div>
                  )}

                  {/* AI Example Sentences */}
                  {aiExampleSentences.length > 0 && (
                    <div className="space-y-3">
                      <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                        <span className="w-1 h-6 bg-blue-500 rounded-full"></span>
                        AI Example Sentences
                      </h3>
                      <ExampleSentencesList exampleSentences={aiExampleSentences} word={wordText} wordTranslation={translation} />
                    </div>
                  )}

                  {/* Additional Info */}
                  <div className="pt-4 border-t border-border">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Saved from:</span>
                        <p className="font-medium text-foreground">{word.bookTitle}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Occurrences:</span>
                        <p className="font-medium text-foreground">{word.occurrenceCount}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Saved on:</span>
                        <p className="font-medium text-foreground">
                          {new Date(word.savedAt).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <div className="sticky bottom-0 bg-card/95 backdrop-blur-sm border-t border-border px-6 py-4">
                  <button
                    onClick={onClose}
                    className="w-full px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-medium"
                  >
                    Close
                  </button>
                </div>
              </motion.div>
            </div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
